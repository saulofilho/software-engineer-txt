# 🛡️ WAF (Web Application Firewall)

Um **WAF** protege aplicações web ao filtrar e monitorar o tráfego HTTP/HTTPS entre usuários e aplicações.

## 🔐 Protege Contra:
- Injeção SQL (SQL Injection)
- Cross-Site Scripting (XSS)
- Cross-Site Request Forgery (CSRF), só em parte: a defesa real é o token anti-CSRF e o cookie `SameSite`
- Inclusão de arquivos remotos (RFI)
- Exploração de falhas do protocolo HTTP
- Ataques de dia zero (em alguns casos)

## ⚙️ Como Funciona:
1. **Inspeção de Requisições**: Analisa cabeçalhos, corpo e parâmetros de cada requisição.
2. **Comparação com Regras**: Usa regras baseadas em assinaturas ou comportamentos.
3. **Ação**: Pode permitir, bloquear ou desafiar a requisição (ex: CAPTCHA).
4. **Registro e Alertas**: Gera logs e alertas para análise e resposta.

## 🧠 Tipos de WAF
- **Baseado em Rede**: Appliance físico, alta performance.
- **Baseado em Host**: Instalado no servidor da aplicação.
- **Baseado em Nuvem (SaaS)**: Fácil de escalar e gerenciado por terceiros.

## 🔄 Diferenças: WAF vs Firewall Tradicional

| Característica       | WAF                         | Firewall Tradicional        |
|----------------------|-----------------------------|------------------------------|
| Camada de atuação    | Aplicação (HTTP/HTTPS)      | Rede (IP/TCP/UDP)            |
| Entende HTTP/S?      | Sim                         | Não                          |
| Protege contra XSS/SQLi? | Sim                     | Não                          |

## 🧰 Soluções Populares
- **Cloud**:
  - Cloudflare WAF
  - AWS WAF
  - Azure Web Application Firewall
  - Imperva Cloud WAF

- **Self-hosted**:
  - ModSecurity (Apache, NGINX, IIS)
  - Coraza (motor em Go, compatível com regras do ModSecurity)

---

> Um WAF é essencial para proteger APIs e aplicações web modernas contra ameaças comuns e vulnerabilidades conhecidas.

---

## Exemplo: um rate limit no AWS WAF (Terraform)

```hcl
resource "aws_wafv2_web_acl" "api" {
  name  = "api"
  scope = "REGIONAL" # use CLOUDFRONT (em us-east-1) para uma distribuição CloudFront

  default_action {
    allow {}
  }

  rule {
    name     = "limite-por-ip"
    priority = 1
    action {
      block {}
    }
    statement {
      rate_based_statement {
        limit              = 1000 # requisições por IP na janela (padrão: 5 minutos)
        aggregate_key_type = "IP"
      }
    }
    visibility_config {
      cloudwatch_metrics_enabled = true
      metric_name                = "limite-por-ip"
      sampled_requests_enabled   = true
    }
  }

  visibility_config {
    cloudwatch_metrics_enabled = true
    metric_name                = "api"
    sampled_requests_enabled   = true
  }
}
```

## Exemplo executável: por que assinatura não basta

```python run
import re
from urllib.parse import unquote

regra = re.compile(r"union\s+select", re.IGNORECASE)

def waf(requisicao, normaliza):
    texto = unquote(requisicao) if normaliza else requisicao
    return 'bloqueia' if regra.search(texto) else 'passa'

ataque = '/item?id=1%20UNION%20SELECT%20senha'
print(waf(ataque, normaliza=False))   # => passa
print(waf(ataque, normaliza=True))    # => bloqueia
print(waf('/busca?q=union select committee', normaliza=True))  # => bloqueia
```

A primeira linha é um falso negativo (a regra olhou o texto codificado). A última é um falso positivo (uma busca legítima). Ajustar um WAF é viver entre os dois.

## Como implantar sem derrubar o site

1. Ligue as regras em modo **contagem/log**, sem bloquear.
2. Observe uma ou duas semanas de tráfego real e crie exceções estreitas (rota + parâmetro).
3. Bloqueie aos poucos, começando pelas regras com zero falso positivo.
4. Restrinja a origem para aceitar tráfego **só** vindo do WAF; senão basta descobrir o IP e contorná-lo.

## Armadilhas

- **Tratar o WAF como correção**: ele compra tempo; a falha continua no código.
- **Esquecer o que ele não enxerga**: falhas de lógica e de autorização (ver o pedido de outra pessoa) parecem requisições normais.
- **Limite de inspeção do corpo**: WAFs analisam só os primeiros KB. Saiba o seu limite e o que acontece acima dele.

## Referências

- [OWASP Core Rule Set](https://coreruleset.org/docs/)
- [AWS WAF: guia do desenvolvedor](https://docs.aws.amazon.com/waf/latest/developerguide/waf-chapter.html)
- [Cloudflare WAF](https://developers.cloudflare.com/waf/)
- Veja também: [Cybersecurity](../../cyber-security/cyber-security.md), [Load balancer](../load-balancer/load-balancer.md)
