# AWS Lambda

Executa uma função em resposta a um **evento**, sem servidor para administrar. Paga-se por requisição e por tempo × memória. Sem uso, não há custo de execução.

## Limites

| Limite | Valor |
| --- | --- |
| Tempo máximo | 30 min (era 15; a documentação atual traz também casos de 90 min com Managed Instances) |
| Memória | 128 MB a 10.240 MB; a CPU cresce junto (1.769 MB ≈ 1 vCPU) |
| Payload síncrono | 6 MB na entrada e na saída |
| Payload assíncrono | 1 MB |
| Variáveis de ambiente | 4 KB no total |

*Valores consultados em dezembro de 2026. Confira na página de limites, abaixo.*

## Cold start

A primeira chamada cria o ambiente e carrega o código; as seguintes o reaproveitam. O que está **fora** do handler roda uma vez por ambiente.

```python
import json
import boto3

table = boto3.resource("dynamodb").Table("pedidos")   # reaproveitado entre chamadas

def handler(event, context):
    falhas = []
    for record in event["Records"]:                   # lote vindo do SQS
        try:
            pedido = json.loads(record["body"])
            table.put_item(
                Item=pedido,
                ConditionExpression="attribute_not_exists(id)",   # idempotência
            )
        except table.meta.client.exceptions.ConditionalCheckFailedException:
            pass                                      # já processado antes
        except Exception:
            falhas.append({"itemIdentifier": record["messageId"]})
    return {"batchItemFailures": falhas}
```

O retorno devolve à fila **só** as mensagens que falharam. É preciso ligar `ReportBatchItemFailures` no gatilho; sem isso, um erro repete o lote inteiro.

Para reduzir o cold start: pacote pequeno, memória maior, ARM, **SnapStart** (Java, Python, .NET) ou *provisioned concurrency*.

## Formas de chamar

| Forma | Exemplo | Se falha |
| --- | --- | --- |
| Síncrona | API Gateway, function URL | quem chamou recebe o erro |
| Assíncrona | S3, SNS, EventBridge | tenta mais 2 vezes, depois vai para o destino de falha |
| Leitura de fila ou stream | SQS, Kinesis | a mensagem volta |

## Quando usar

- Reagir a eventos (arquivo no [S3](../s3-simple-storage-service/s3.md)), tarefas agendadas, APIs com tráfego irregular.

**Evite** para tráfego alto e constante (contêiner sai mais barato), conexões longas ou latência muito baixa garantida.

## Armadilhas

- **Conexões de banco:** mil execuções simultâneas são mil conexões. Use RDS Proxy.
- **Concorrência da conta** é compartilhada (padrão de 1.000): uma função pode sufocar as outras. Reserve.
- `/tmp` e variáveis globais **sobrevivem** entre chamadas: não guarde dado de usuário ali.
- Custo de log no [CloudWatch](../cloudwatch/cloudwatch.md) pode passar o da função.

## Referências

- [Lambda: limites](https://docs.aws.amazon.com/lambda/latest/dg/gettingstarted-limits.html)
- [Lambda: boas práticas](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)
- [Lote parcial com SQS](https://docs.aws.amazon.com/lambda/latest/dg/services-sqs-errorhandling.html)
