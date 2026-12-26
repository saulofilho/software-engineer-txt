# APIs: desenho e boas práticas

Uma API é um **contrato**. Depois de publicada, cada detalhe pode ter alguém dependendo dele, até os acidentais.

![Dicas de design de API](_assets/8-tips-api-design.jpg)

## Estilos

| Estilo | Bom para | Atenção |
| --- | --- | --- |
| **REST** | API pública, CRUD, cache HTTP | várias chamadas para uma tela |
| **GraphQL** | clientes variados, muitos relacionamentos | N+1, cache, limite de profundidade |
| **gRPC** | entre serviços, muito volume | navegador precisa de proxy |
| **WebSocket** | tempo real nos dois sentidos | conexão com estado |
| **SSE** | tempo real só do servidor | simples, sobre HTTP |
| **Webhook** | avisar outro sistema | repetição, assinatura |

## REST na prática

```text
GET    /pedidos?status=pago&limit=20     listar
POST   /pedidos                          criar        → 201 + Location
GET    /pedidos/42                       ler
PATCH  /pedidos/42                       mudar parte
DELETE /pedidos/42                       apagar       → 204
POST   /pedidos/42/cancelamento          ação que não é CRUD
```

| Método | Seguro (só lê) | Idempotente (repetir dá no mesmo) |
| --- | --- | --- |
| GET | sim | sim |
| PUT, DELETE | não | sim |
| POST, PATCH | não | não garantido |

## Códigos

| Código | Quando |
| --- | --- |
| 400 | requisição malformada |
| 401 / 403 | não sei quem é / sei, e não pode |
| 404 | não existe (ou não quero revelar que existe) |
| 409 | conflito com o estado atual |
| 422 | bem formada, mas inválida |
| 429 | requisições demais; mande `Retry-After` |
| 500 / 503 | falha minha / indisponível agora |

Nunca devolva 200 com `{"erro": ...}`. Para o corpo, use o padrão **Problem Details**:

```json
{
  "type": "https://api.example.com/erros/saldo-insuficiente",
  "title": "Saldo insuficiente",
  "status": 422,
  "detail": "O saldo é 30, e o pedido custa 50.",
  "instance": "/pedidos/42"
}
```

## Exemplo: chave de idempotência

O cliente envia o pagamento, a rede cai, e ele não sabe se deu certo. Ao repetir com a **mesma chave**, recebe a mesma resposta, sem cobrar de novo.

```python run
class Pagamentos:
    def __init__(self): self.respostas, self.cobrado = {}, 0

    def criar(self, chave, valor):
        if chave in self.respostas:
            valor_antigo, resposta = self.respostas[chave]
            return resposta if valor_antigo == valor else (422, "chave usada com outro corpo")
        self.cobrado += valor
        self.respostas[chave] = (valor, (201, f"pago {valor}"))
        return self.respostas[chave][1]

api = Pagamentos()
print(api.criar("k1", 50))  # => (201, 'pago 50')
print(api.criar("k1", 50))  # => (201, 'pago 50')
print(api.criar("k1", 99))  # => (422, 'chave usada com outro corpo')
print(api.cobrado)          # => 50
```

## Exemplo: paginação por cursor

`OFFSET 100000` faz o banco ler e jogar fora 100 mil linhas, e pula itens se algo for inserido no meio. Com cursor, continua-se **de onde parou**.

```python run
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE posts(id INTEGER PRIMARY KEY)")
db.executemany("INSERT INTO posts VALUES (?)", [(i,) for i in range(1, 8)])

def pagina(depois=0, limite=3):
    ids = [r[0] for r in db.execute("SELECT id FROM posts WHERE id > ? ORDER BY id LIMIT ?", (depois, limite + 1))]
    return {"itens": ids[:limite], "proximo": ids[limite - 1] if len(ids) > limite else None}

print(pagina())          # => {'itens': [1, 2, 3], 'proximo': 3}
print(pagina(depois=6))  # => {'itens': [7], 'proximo': None}
```

## Versão

- Acrescentar campo opcional não quebra. Remover, renomear ou mudar o sentido quebra.
- `/v1/` na URL é o mais simples de entender.
- Avise com os cabeçalhos `Deprecation` e `Sunset`.

## Segurança

![Segurança de API](_assets/12-tips-api-security.gif)

- **Autorização por objeto:** `/pedidos/43` é **deste** usuário? É a falha nº 1 da OWASP para APIs.
- Limite de taxa, de tamanho e de profundidade.
- Liste os campos aceitos e devolvidos: veja [DTO](../apis-architectures/data-transfer-object/data-transfer-object.md).
- [OAuth 2](../auth/oauth2/oauth2.md) para terceiros. Segredo nunca na URL.
- **CORS não protege a API**: só diz ao navegador quais sites podem ler a resposta.

## Webhooks

Assine o corpo (HMAC) com data, responda 2xx rápido e processe em fila, aceite repetição e guarde o id do evento.

## Referências

- [RFC 9110: semântica HTTP](https://www.rfc-editor.org/rfc/rfc9110)
- [RFC 9457: Problem Details](https://www.rfc-editor.org/rfc/rfc9457)
- [OWASP API Security Top 10](https://owasp.org/API-Security/editions/2023/en/0x11-t10/)
- [OpenAPI](https://spec.openapis.org/oas/latest.html)
- [Google: guia de design de API](https://cloud.google.com/apis/design)
