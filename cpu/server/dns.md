# 🌐 DNS (Domain Name System)

O **DNS (Domain Name System)** é o sistema responsável por traduzir nomes de domínios legíveis por humanos (como `exemplo.com`) em endereços IP compreensíveis por máquinas (como `192.0.2.1`).

---

## 🔁 Como Funciona o DNS

1. **Usuário digita um domínio** no navegador (ex: `www.exemplo.com`).
2. **Consulta ao DNS** é feita para descobrir o IP correspondente.
3. **Servidores DNS** resolvem a consulta:
   - **DNS Recursivo**: Recebe a solicitação e procura a resposta.
   - **DNS Root**: Informa quais são os servidores do TLD.
   - **Servidor TLD**: Indica o servidor autoritativo do domínio de topo (como `.com`).
   - **Servidor Autoritativo**: Retorna o IP final.
4. **IP é retornado** ao navegador, que conecta ao servidor do site.

---

## 📦 Tipos de Registros DNS

| Tipo   | Descrição                                  | Exemplo                          |
|--------|--------------------------------------------|----------------------------------|
| `A`    | Aponta um domínio para um IP (IPv4)        | `exemplo.com → 192.0.2.1`        |
| `AAAA` | Aponta para um IP IPv6                     | `exemplo.com → 2001:db8::1`      |
| `CNAME`| Aponta um domínio para outro domínio       | `www.exemplo.com → exemplo.com`  |
| `MX`   | Servidores de e-mail, com prioridade       | `10 mail.exemplo.com`            |
| `TXT`  | Texto livre (SPF, verificação de domínio)  | `v=spf1 include:_spf.google.com` |
| `NS`   | Indica quais servidores respondem pelo DNS | `ns1.exemplo.com`                |
| `SRV`  | Host e porta de um serviço                 | `_sip._tcp → 10 5 5060 sip.exemplo.com` |
| `CAA`  | Quais autoridades podem emitir certificado | `0 issue "letsencrypt.org"`      |
| `PTR`  | DNS reverso (IP → domínio)                 | `1.2.0.192.in-addr.arpa → exemplo.com` |

---

## ⏱️ Tempo de Vida (TTL)

Cada registro DNS tem um **TTL (Time To Live)** que determina por quanto tempo ele pode ser armazenado em cache. Valores comuns: 300 segundos (5 minutos), 3600 segundos (1 hora).

---

## 🧠 Tipos de Servidores DNS

- **Recursivo**: Resolve a consulta completa para o cliente.
- **Autoritativo**: Contém os registros finais e responde pelas zonas do domínio.
- **Root**: Primeira etapa de uma resolução DNS, aponta para TLDs.

---

## 🧰 Ferramentas e Comandos DNS

- `dig exemplo.com` – Consulta DNS detalhada.
- `nslookup exemplo.com` – Consulta simples.
- `host exemplo.com` – Retorna registros DNS.
- Ferramentas online: DNS Checker, Google Dig Tool.

---

## ☁️ Provedores de DNS Populares

- **Públicos**:
  - Google DNS: `8.8.8.8`, `8.8.4.4`
  - Cloudflare: `1.1.1.1`
  - OpenDNS: `208.67.222.222`

- **Gerenciadores de zona DNS**:
  - AWS Route 53
  - Cloudflare DNS
  - GoDaddy, Namecheap
  - DigitalOcean DNS

---

> O DNS é essencial para o funcionamento da internet moderna. Sem ele, você teria que memorizar endereços IP para acessar sites!

---

## Exemplo executável: resolução com cache e TTL

```python run
ZONAS = {
    'raiz': {'com': 'tld-com'},
    'tld-com': {'exemplo.com': 'ns-exemplo'},
    'ns-exemplo': {'www.exemplo.com': ('CNAME', 'exemplo.com', 300),
                   'exemplo.com': ('A', '192.0.2.1', 60)},
}

class Recursivo:
    def __init__(self):
        self.cache, self.consultas = {}, 0

    def perguntar(self, servidor, nome):
        self.consultas += 1
        return ZONAS[servidor][nome]

    def resolver(self, nome, agora):
        if nome in self.cache and self.cache[nome][1] > agora:
            tipo_valor = self.cache[nome][0]
        else:
            tld = self.perguntar('raiz', 'com')
            autoritativo = self.perguntar(tld, 'exemplo.com')
            tipo, valor, ttl = self.perguntar(autoritativo, nome)
            tipo_valor = (tipo, valor)
            self.cache[nome] = (tipo_valor, agora + ttl)
        tipo, valor = tipo_valor
        return self.resolver(valor, agora) if tipo == 'CNAME' else valor

dns = Recursivo()
print(dns.resolver('www.exemplo.com', agora=0), dns.consultas)   # => 192.0.2.1 6
print(dns.resolver('www.exemplo.com', agora=30), dns.consultas)  # => 192.0.2.1 6
print(dns.resolver('www.exemplo.com', agora=90), dns.consultas)  # => 192.0.2.1 9
```

Aos 90 segundos o `A` (TTL 60) venceu, mas o `CNAME` (TTL 300) não: só metade do caminho é refeita. Um resolvedor real também guarda a resposta da raiz e do TLD.

## Investigar um problema

```bash
dig +short exemplo.com            # só a resposta
dig exemplo.com MX                # outro tipo de registro
dig +trace exemplo.com            # o caminho todo, a partir da raiz
dig @1.1.1.1 exemplo.com          # pergunta a um resolvedor específico
dig -x 192.0.2.1                  # reverso
```

`dig` pula o `/etc/hosts` e o cache do sistema. Se o `dig` acerta e a aplicação erra, olhe para eles.

## Trocar de servidor sem queda

1. Dias antes, baixe o TTL do registro para 60 a 300 segundos.
2. Espere passar o TTL **antigo**.
3. Troque o IP e mantenha o servidor antigo no ar.
4. Quando o tráfego antigo zerar, desligue-o e suba o TTL.

"Propagação" é isso: caches vencendo, cada um no seu tempo. Nada é empurrado.

## Armadilhas

- **`CNAME` na raiz do domínio** (`exemplo.com`): não é permitido junto com `NS` e `SOA`. Use o `ALIAS`/`ANAME` do provedor.
- **Subdomínio apontando para serviço cancelado**: outra pessoa registra o nome no provedor e serve conteúdo no seu domínio (*subdomain takeover*). Apague o registro antes do serviço.
- **Resposta negativa também fica em cache**: consultar antes de criar o registro atrasa a aparição dele.
- **E-mail**: sem SPF, DKIM e DMARC, os grandes provedores rejeitam ou marcam como spam.

## Referências

- [RFC 1034: conceitos de DNS](https://www.rfc-editor.org/rfc/rfc1034)
- [Cloudflare: o que é DNS](https://www.cloudflare.com/pt-br/learning/dns/what-is-dns/)
- [IANA: servidores raiz](https://www.iana.org/domains/root/servers)
- [Registro.br](https://registro.br/)
- Veja também: [TCP](../tcp/tcp.md), [NGINX](../nginx/nginx.md)
