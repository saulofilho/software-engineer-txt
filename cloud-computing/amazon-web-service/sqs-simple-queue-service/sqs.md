# SQS (Simple Queue Service)

Fila gerenciada. Um lado envia, o outro **busca** (*pull*) quando puder. Se o consumidor cair, as mensagens esperam.

## Standard ou FIFO?

| | Standard | FIFO |
| --- | --- | --- |
| Ordem | aproximada | garantida por `MessageGroupId` |
| Entrega | pelo menos uma vez | deduplica envios em uma janela de 5 minutos |
| Vazão | praticamente ilimitada | limitada, maior no modo *high throughput* |
| Nome | livre | termina em `.fifo` |

Fique com Standard e **consumidor idempotente**, a menos que a ordem seja requisito.

## Ciclo da mensagem

```text
enviar ─► [visível] ─► receber ─► [invisível por N s] ─► apagar
                         ▲               │ não apagou a tempo
                         └───────────────┘
              depois de maxReceiveCount tentativas ─► DLQ
```

Receber **não** apaga. O **visibility timeout** (padrão de 30 s) esconde a mensagem enquanto você trabalha. Se for menor que o processamento, outro worker recebe a mesma mensagem.

## Exemplo

```python
import json, boto3
sqs = boto3.client("sqs")
URL = "https://sqs.us-east-1.amazonaws.com/123456789012/pedidos"

sqs.send_message(QueueUrl=URL, MessageBody=json.dumps({"pedido": 42}))

while True:
    resposta = sqs.receive_message(QueueUrl=URL, MaxNumberOfMessages=10, WaitTimeSeconds=20)
    for msg in resposta.get("Messages", []):
        processar(json.loads(msg["Body"]))            # precisa ser idempotente
        sqs.delete_message(QueueUrl=URL, ReceiptHandle=msg["ReceiptHandle"])
```

`WaitTimeSeconds=20` é o **long polling**: menos chamadas vazias, menor custo.

## Simulação: por que o timeout importa

```python run
def entregas(processamento, visibilidade, maximo=3):
    """Quantas vezes a mesma mensagem é entregue até alguém terminar."""
    vezes = 1
    while processamento > visibilidade and vezes < maximo:
        vezes += 1                      # reapareceu antes de ser apagada
    return vezes

print(entregas(processamento=10, visibilidade=30))  # => 1
print(entregas(processamento=60, visibilidade=30))  # => 3
```

Com Lambda, a AWS recomenda um timeout da fila de pelo menos **6 vezes** o da função.

## Números

- Mensagem de até **1 MiB** (era 256 KB). Maior que isso, guarde no S3 e envie a referência.
- Retenção: 4 dias por padrão, máximo de 14.
- Atraso de entrega: até 15 minutos.

## Armadilhas

- **Fila sem DLQ:** uma mensagem defeituosa volta até expirar.
- **DLQ sem alarme** é um buraco silencioso.
- Alerte pela **idade da mais antiga** (`ApproximateAgeOfOldestMessage`), que diz mais que o tamanho.
- Precisa que vários sistemas recebam? Ponha um [SNS](../sns-simple-notification-service/sns.md) na frente.

## Referências

- [SQS: guia do desenvolvedor](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html)
- [Limites de mensagem](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/quotas-messages.html)
- [Filas e mensageria](../../../queues/queues.md)
