# Event-Driven Architecture (EDA)

Componentes se comunicam avisando que **algo aconteceu**. Quem publica não sabe quem ouve.

- **Comando:** `EnviarEmail`. Um destinatário, espera-se que ele faça.
- **Evento:** `PedidoPago`. Um fato, no passado, com zero ou muitos interessados.

```text
              ┌─► estoque
Pedidos ─► [PedidoPago] ─► e-mail
              └─► analytics      (novo ouvinte: Pedidos não muda)
```

## Peças

| Onde | Ferramenta |
| --- | --- |
| Dentro do processo | `ActiveSupport::Notifications`, [Observer](../../design-patterns-ou-padroes-de-projeto/behavioral-patterns/observer/observer.md) |
| Fila de tarefas | Sidekiq, RabbitMQ, SQS |
| Distribuir para muitos | SNS, [Pub/Sub](../queue-fila-mensageria/pub-sub-publisher-subscribe/pub-sub-publisher-subscribe.md) |
| Registro que se relê | [Kafka](../queue-fila-mensageria/apache-kafka.md), Kinesis |

(Sidekiq executa *jobs*: é fila de tarefas, não barramento de eventos.)

## Tipos de evento

- **Notificação:** só o id. Quem ouve busca o resto. Leve, mas gera chamadas de volta.
- **Com estado:** leva os dados necessários. Mais autonomia, dados duplicados.
- **Event sourcing:** os eventos são a fonte da verdade.

## O problema da escrita dupla

Salvar no banco **e** publicar são duas operações. Se cair no meio, o pedido está pago e ninguém soube. A solução usual é o **transactional outbox**: grave o evento em uma tabela, na mesma transação; um processo separado publica.

```python run
import json, sqlite3

db = sqlite3.connect(":memory:")
db.executescript("""
  CREATE TABLE pedidos(id INTEGER PRIMARY KEY, status TEXT);
  CREATE TABLE outbox(id INTEGER PRIMARY KEY, evento TEXT, enviado INTEGER DEFAULT 0);
  INSERT INTO pedidos VALUES (42, 'aberto');
""")

def pagar(pedido_id):
    with db:  # uma transação: os dois, ou nenhum
        db.execute("UPDATE pedidos SET status = 'pago' WHERE id = ?", (pedido_id,))
        db.execute("INSERT INTO outbox(evento) VALUES (?)", (json.dumps({"tipo": "PedidoPago", "pedido": pedido_id}),))

def publicar(enviar):
    for id_, evento in db.execute("SELECT id, evento FROM outbox WHERE NOT enviado ORDER BY id").fetchall():
        enviar(id_, json.loads(evento))   # se cair aqui, reenvia depois
        with db:
            db.execute("UPDATE outbox SET enviado = 1 WHERE id = ?", (id_,))

# Consumidor idempotente: lembra o que já tratou.
vistos, estoque = set(), {"livro": 10}
def baixar_estoque(id_, evento):
    if id_ in vistos:
        return
    vistos.add(id_)
    estoque["livro"] -= 1

pagar(42)
publicar(baixar_estoque)
baixar_estoque(1, {"tipo": "PedidoPago", "pedido": 42})  # entrega repetida
print(estoque)  # => {'livro': 9}
```

Quase toda fila entrega **pelo menos uma vez**. Trate repetição como normal.

## Saga: transação entre serviços

Sem transação única, cada passo tem uma **compensação**: reservou o hotel, o voo falhou, cancele o hotel.

- **Coreografia:** cada serviço reage a eventos. Simples com poucos passos.
- **Orquestração:** um coordenador manda nos passos. Mais fácil de acompanhar.

## Quando usar

Vários interessados no mesmo fato, picos de carga, trabalho que não precisa de resposta imediata. **Evite** quando quem chama precisa do resultado agora.

## Armadilhas

- **Ordem:** só existe dentro de uma partição ou grupo. Use o id do agregado como chave.
- **Mensagem venenosa:** uma que sempre falha trava a fila. Mande para uma *dead-letter queue* e monitore.
- **Rastreamento:** leve um `correlation_id` em todo evento.
- **Contrato:** só acrescente campos opcionais; mudança incompatível é um evento novo.

## Referências

- [What do you mean by "Event-Driven"? (Martin Fowler)](https://martinfowler.com/articles/201701-event-driven.html)
- [Transactional outbox](https://microservices.io/patterns/data/transactional-outbox.html)
- [Saga](https://microservices.io/patterns/data/saga.html)
