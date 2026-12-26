# SNS (Simple Notification Service)

**Pub/sub** gerenciado: publica-se uma vez em um **tópico**, e todos os assinantes recebem (*push*). Assinantes: SQS, Lambda, HTTP, e-mail, SMS, push para celular, Firehose.

## SNS, SQS ou EventBridge?

| | SNS | [SQS](../sqs-simple-queue-service/sqs.md) | EventBridge |
| --- | --- | --- | --- |
| Modelo | um para muitos | um para um | roteamento por regra |
| Guarda a mensagem? | não | sim, até 14 dias | arquivo opcional |
| Filtro | por assinatura | não | pelo conteúdo, mais rico |
| Bom para | *fan-out* rápido, alertas | trabalho em segundo plano | eventos entre sistemas, SaaS, agenda |

## Fan-out: SNS + SQS

O desenho mais usado. O SNS copia; cada fila guarda e deixa seu consumidor trabalhar no próprio ritmo.

```text
                    ┌─► SQS estoque ─► worker
pedido ─► SNS ──────┼─► SQS e-mail  ─► Lambda
                    └─► SQS fraude  ─► worker (só valor > 1000)
```

```bash
TOPIC=$(aws sns create-topic --name pedidos --query TopicArn --output text)

aws sns subscribe --topic-arn "$TOPIC" --protocol sqs \
  --notification-endpoint arn:aws:sqs:us-east-1:123456789012:fraude \
  --attributes '{"RawMessageDelivery":"true","FilterPolicy":"{\"valor\":[{\"numeric\":[\">\",1000]}]}"}'

aws sns publish --topic-arn "$TOPIC" --message '{"pedido":42}' \
  --message-attributes '{"valor":{"DataType":"Number","StringValue":"1500"}}'
```

A fila também precisa de uma **policy** que autorize o tópico a escrever nela. É a causa mais comum de "publiquei e não chegou".

## Exemplo: o filtro, por dentro

```python run
def passa(filtro, atributos):
    ops = {">": lambda a, b: a > b, "=": lambda a, b: a == b}
    for chave, regras in filtro.items():
        valor = atributos.get(chave)
        ok = any(
            ops[r["numeric"][0]](valor, r["numeric"][1]) if isinstance(r, dict) else valor == r
            for r in regras
        ) if valor is not None else False
        if not ok:
            return False          # chaves diferentes: E. Valores da mesma chave: OU.
    return True

filtro = {"valor": [{"numeric": [">", 1000]}], "pais": ["BR", "PT"]}
print(passa(filtro, {"valor": 1500, "pais": "BR"}))  # => True
print(passa(filtro, {"valor": 1500, "pais": "US"}))  # => False
```

## Números

- Mensagem de 256 KiB por padrão, ajustável até 1 MiB no tópico.
- Tópico FIFO mantém ordem e deduplica; entrega em filas SQS.

## Armadilhas

- **Assinante HTTP fora do ar:** o SNS tenta por um tempo e descarta. Configure DLQ **na assinatura**.
- E-mail do SNS é para alertar a equipe. Para clientes, use o SES.
- SMS tem limite de gasto baixo por padrão e regras por país.
- Endpoint HTTP público: **valide a assinatura** da mensagem.

## Referências

- [SNS: guia do desenvolvedor](https://docs.aws.amazon.com/sns/latest/dg/welcome.html)
- [Filtros de assinatura](https://docs.aws.amazon.com/sns/latest/dg/sns-subscription-filter-policies.html)
