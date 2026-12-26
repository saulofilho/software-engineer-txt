# Google Cloud Pub/Sub

Mensageria global e gerenciada. Quem publica manda para um **tópico**; cada **assinatura** recebe sua própria cópia de tudo.

```text
                 ┌─► assinatura A ─► worker A1, A2  (dividem entre si)
publica ► tópico ┤
                 └─► assinatura B ─► worker B       (recebe tudo também)
```

Junta em um serviço o que na AWS é [SNS](../../amazon-web-service/sns-simple-notification-service/sns.md) + [SQS](../../amazon-web-service/sqs-simple-queue-service/sqs.md). O conceito geral está em [Pub/Sub](../../../architectural-patterns/queue-fila-mensageria/pub-sub-publisher-subscribe/pub-sub-publisher-subscribe.md).

## Tipos de assinatura

| Tipo | Como chega | Para |
| --- | --- | --- |
| Pull | o worker busca | muito volume, controle do ritmo |
| Push | requisição HTTP para você | Cloud Run, funções |
| BigQuery / Cloud Storage | grava direto | guardar eventos sem código |

## Exemplo

```bash
gcloud pubsub topics create pedidos
gcloud pubsub topics create pedidos-dlq
gcloud pubsub subscriptions create estoque --topic=pedidos \
  --ack-deadline=60 --enable-exactly-once-delivery \
  --dead-letter-topic=pedidos-dlq --max-delivery-attempts=5
```

```python
from google.cloud import pubsub_v1

publisher = pubsub_v1.PublisherClient()
topic = publisher.topic_path("loja-dev", "pedidos")
publisher.publish(topic, b'{"id": 42}', tipo="pago").result()

def ao_receber(msg):
    try:
        processar(msg.data)
        msg.ack()        # terminou
    except Exception:
        msg.nack()       # tente de novo

subscriber = pubsub_v1.SubscriberClient()
sub = subscriber.subscription_path("loja-dev", "estoque")
subscriber.subscribe(sub, ao_receber,
                     flow_control=pubsub_v1.types.FlowControl(max_messages=50)).result()
```

O `max_messages` limita quantas ficam em andamento: sem ele, o cliente puxa mais do que consegue tratar.

## Consumidor idempotente

```python run
class Estoque:
    def __init__(self): self.qtd, self.vistos = 10, set()

    def tratar(self, message_id, qtd):
        if message_id in self.vistos:
            return "repetida"
        self.vistos.add(message_id)
        self.qtd -= qtd
        return "ok"

e = Estoque()
print([e.tratar("m1", 2), e.tratar("m2", 1), e.tratar("m1", 2)])  # => ['ok', 'ok', 'repetida']
print(e.qtd)  # => 7
```

Em produção, `vistos` fica no banco, gravado na mesma transação da mudança.

## Números

- Mensagem de até 10 MB; até 1.000 por publicação.
- Retenção padrão de 7 dias na assinatura (até 31).
- *Exactly-once* vale só para assinaturas **pull**, em uma região.

## Armadilhas

- **Publicar antes de criar a assinatura:** a mensagem se perde. Assinatura só recebe o que vem depois dela.
- **Ordem** só com *ordering key*, e uma mensagem presa segura as seguintes da mesma chave.
- Assinatura sem consumidor por 31 dias é **apagada** por padrão.
- Para testar local, use o emulador: `gcloud beta emulators pubsub start`.

## Referências

- [Pub/Sub: documentação](https://cloud.google.com/pubsub/docs/overview)
- [Cotas e limites](https://cloud.google.com/pubsub/quotas)
