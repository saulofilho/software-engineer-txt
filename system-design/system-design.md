# Guia Completo de System Design

Este guia aborda, de forma avançada e prática, os princípios, padrões e melhores práticas para projetar sistemas de software escaláveis, resilientes e manuteníveis.

---

## 1. Introdução ao System Design

* **Objetivo**: traduzir requisitos funcionais e não funcionais em arquiteturas de alto nível.
* **Requisitos Não Funcionais (NFRs)**: escalabilidade, disponibilidade, performance, segurança, manutenibilidade.
* **Abordagem**: top-down — comece pelo panorama geral, depois detalhe componentes.

---

## 2. Etapas do System Design

1. **Coleta de Requisitos**

   * Funcionais: fluxos de usuários, operações suportadas.
   * Não Funcionais: picos de tráfego, latência aceitável, SLAs, restrições geográficas.
2. **Capacidade e Dimensionamento**

   * Estimar QPS (queries por segundo), tamanho de payload, crescimento projetado.
   * Calcular latência e throughput necessários.
3. **High-Level Architecture**

   * Definir clientes, API Gateway/Load Balancer, serviço, banco de dados, cache, fila, CDN.
4. **Component Breakdown**

   * Detalhar subdivisão em microserviços ou módulos, definir contratos, protocolos (REST/gRPC).
5. **Detalhamento de Dados**

   * Modelagem de dados: SQL vs NoSQL, esquemas, normalização, denormalização, sharding.
6. **Design de Escalabilidade**

   * Horizontal vs Vertical, Particionamento, Replicação, Caching.
7. **Alta Disponibilidade e Resiliência**

   * Failover, Health Checks, Retry Patterns, Circuit Breaker.
8. **Observabilidade e Monitoramento**

   * Logs estruturados, métricas (Prometheus), tracing distribuído (Jaeger), alertas.
9. **Segurança**

   * Autenticação, Autorização, Proteção contra DDoS, TLS, regras de firewall.
10. **Deploy e Operações**

* CI/CD, Blue/Green, Canary Releases, Infraestrutura como Código (Terraform).

---

## 3. Padrões Arquiteturais Comuns

| Padrão                | Descrição                                          | Quando usar                             |
| --------------------- | -------------------------------------------------- | --------------------------------------- |
| Monolito              | Aplicação única                                    | MVP, baixo tráfego                      |
| Microservices         | Serviços pequenos e independentes                  | Escalar componentes isoladamente        |
| Serverless            | Funções FaaS sob demanda                           | Carga variável, event-driven            |
| Event-Driven          | Sistema baseado em eventos e mensagens             | Desacoplamento e extensibilidade        |
| CQRS + Event Sourcing | Separação de leitura/escrita, histórico de eventos | Complexidade na consistência, auditoria |

---

## 4. Componentes Fundamentais

### 4.1 Load Balancer

* Distribui tráfego entre instâncias.
* Algoritmos: Round Robin, Least Connections, IP Hash.

### 4.2 Banco de Dados

* **Relacional**: forte consistência, ACID.
* **NoSQL**: chave-valor, documentos, wide-column, grafo.
* **Sharding**: particionar dados horizontalmente.
* **Replicação**: líder e seguidores, ou vários líderes.

### 4.3 Cache

* **In-Memory**: Redis, Memcached.
* **CDN**: conteúdo estático georreferenciado.
* **Cache Aside** vs **Write-Through** vs **Write-Back**.

### 4.4 Filas e Mensageria

* Desacoplar produtores e consumidores.
* Garantias: no máximo uma vez, pelo menos uma vez. "Exatamente uma" na prática é pelo menos uma + consumidor idempotente.

### 4.5 API Gateway

* Unified entrypoint, roteamento, autenticação, rate limiting.

### 4.6 CDN (Content Delivery Network)

* Acelera entrega de recursos estáticos, reduz latência geográfica.

---

## 5. Escalabilidade e Performance

* **Escalabilidade Horizontal**: adicionar instâncias.
* **Particionamento de Dados**: hash, range, geográfico.
* **Consistência vs Disponibilidade**: teorema CAP.
* **Bulkhead**: isola falhas em subsistemas.
* **Backpressure**: quem consome avisa quem produz para ir mais devagar (fila limitada, `429`).

---

## 6. Alta Disponibilidade e Resiliência

* **Failover Automático**: múltiplas zonas e regiões.
* **Health Checks e Auto-Healing**: Kubernetes Liveness/Readiness.
* **Retry, Timeout, Circuit Breaker** (implementados, por exemplo, pelo Resilience4j).
* **Disaster Recovery**: backups, replicação assíncrona, RTO/RPO.

---

## 7. Observabilidade

* **Logging**: Correlation ID, JSON logs.
* **Métricas**: latência, erros, throughput (Prometheus).
* **Tracing Distribuído**: context propagation, Jaeger/Zipkin.
* **Alerting**: thresholds, anomalias (Grafana).

---

## 8. Segurança

* **Autenticação**: OAuth2, JWT, mTLS.
* **Autorização**: RBAC, ABAC.
* **Proteção**: WAF, Rate Limiting, Input Validation.
* **Criptografia**: TLS em trânsito, AES em repouso.

---

## 9. Casos de Estudo Exemplares

### 9.1 Design do Instagram

* Upload de fotos: uso de CDN, serviços de processamento de mídia.
* Feed: geração offline (batch) vs online, cache hierarchical.

### 9.2 Design do Twitter

* Timeline: montar na escrita (fan-out on write) ou na leitura (fan-out on read); veja a comparação abaixo.
* Tweets: armazenamento chave-valor particionado por ID; timelines prontas em cache na memória.

---

## 10. Boas Práticas e Pitfalls

* **YAGNI e KISS**: evite complexidade prematura.
* **Observabilidade desde o início**.
* **Testes de carga e caos engineering** (Chaos Monkey).
* **Documentação**: diagramas C4, API specs (OpenAPI).
* **Revisões de arquitetura**: Architecture Review Boards.

---

## 11. Conclusão

System Design é uma habilidade essencial para engenheiros de software sêniores. Pratique projetando sistemas variados, valide trade-offs e refine soluções com base em métricas reais.

---

## Estudo guiado: encurtador de URL

**1. Requisitos.** Criar link curto e redirecionar. 100 milhões de links novos por mês, 100 leituras por escrita, guardar por 5 anos.

**2. Conta de guardanapo:**

```python run
links_mes = 100_000_000
escritas_s = links_mes / (30 * 86_400)
leituras_s = escritas_s * 100
total = links_mes * 12 * 5
print(round(escritas_s))               # => 39
print(round(leituras_s))               # => 3858
print(total * 500 / 1e12, 'TB')        # => 3.0 TB
print(62 ** 6 > total, 62 ** 7 // total)  # => True 586
```

São ~40 escritas e ~4 mil leituras por segundo na média (considere 3 a 5 vezes no pico) e 3 TB com 500 bytes por link. Não é escala de sharding: um banco com réplicas e cache dá conta. Sete caracteres em base 62 sobram.

**3. API**

```http
POST /links        {"url": "https://..."}  -> 201 {"codigo": "aZ3k9Qx"}
GET  /{codigo}                             -> 302 Location: https://...
```

`301` fica em cache no navegador e alivia o servidor, mas você deixa de contar os cliques. `302` mantém a contagem.

**4. Gerar o código**

```python run
import string
ALFABETO = string.digits + string.ascii_letters

def base62(n):
    saida = ''
    while True:
        n, resto = divmod(n, 62)
        saida = ALFABETO[resto] + saida
        if n == 0:
            return saida

print(base62(125))            # => 21
print(base62(6_000_000_000))  # => 6y3o5y
```

| Estratégia | A favor | Contra |
| --- | --- | --- |
| Contador em base 62 | Sem colisão, simples | Sequencial: dá para adivinhar os vizinhos |
| Hash truncado da URL | Mesma URL, mesmo código | Precisa tratar colisão |
| Aleatório | Imprevisível | Conferir unicidade ao gravar |

**5. Leitura:** CDN → cache (Redis) → réplica. Poucos links concentram a maior parte dos acessos, então o cache acerta muito.

**6. O que pode dar errado:** link muito popular (cache local em cada servidor), abuso para phishing (lista de bloqueio, limite por usuário), cache frio depois de reinício.

## Timeline: montar na escrita ou na leitura?

| | Na escrita | Na leitura |
| --- | --- | --- |
| Publicar | Caro: grava em cada seguidor | Barato |
| Abrir a timeline | Barato: já está pronta | Caro: junta todos que você segue |
| Problema | Conta com milhões de seguidores | Quem segue milhares |

O híbrido resolve: na escrita para a maioria e, para as contas gigantes, junta na leitura.

## Exemplo executável: rate limiter (token bucket)

```python run
class Balde:
    def __init__(self, capacidade, por_segundo):
        self.cap, self.taxa = capacidade, por_segundo
        self.fichas, self.ultimo = capacidade, 0.0

    def permite(self, agora):
        self.fichas = min(self.cap, self.fichas + (agora - self.ultimo) * self.taxa)
        self.ultimo = agora
        if self.fichas >= 1:
            self.fichas -= 1
            return True
        return False

b = Balde(capacidade=3, por_segundo=1)
print([b.permite(0) for _ in range(4)])  # => [True, True, True, False]
print(b.permite(1), b.permite(1))        # => True False
```

Aceita rajadas até a capacidade e mantém a média. Com vários servidores, o contador vai para o Redis.

## Disponibilidade em números

```python run
minutos_ano = 365 * 24 * 60
for sla in (0.99, 0.999, 0.9999):
    print(f'{sla:.2%}: {minutos_ano * (1 - sla):.0f} min/ano')
# => 99.00%: 5256 min/ano
# => 99.90%: 526 min/ano
# => 99.99%: 53 min/ano

print(f'{0.999 ** 5:.2%}')            # => 99.50%
print(f'{1 - (1 - 0.99) ** 2:.2%}')   # => 99.99%
```

Cinco serviços de 99,9% **em série** dão 99,5%. Dois de 99% **em paralelo** dão 99,99%, se as falhas forem independentes, e quase nunca são totalmente.

## Roteiro para entrevista (45 minutos)

1. **5 min:** requisitos e o que fica **de fora**.
2. **5 min:** números: tráfego, dados, proporção leitura/escrita.
3. **10 min:** API e modelo de dados.
4. **15 min:** desenho geral e o caminho de uma requisição.
5. **10 min:** aprofundar no gargalo e nas falhas. Diga em voz alta o que cada escolha custa.

## Referências

- [The System Design Primer](https://github.com/donnemartin/system-design-primer)
- [Google SRE Book](https://sre.google/sre-book/table-of-contents/)
- [AWS Builders' Library](https://aws.amazon.com/builders-library/)
- [Designing Data-Intensive Applications](https://dataintensive.net/)
- Veja também: [Cache](../cache/cache.md), [Load balancer](../iac-Infrastructure-as-code/load-balancer/load-balancer.md), [Sharding](../database/sharding.md), [Escalabilidade](../architectural-patterns/scalability.md)
