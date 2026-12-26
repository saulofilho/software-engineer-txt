# CloudWatch

Monitoramento da AWS: **métricas**, **logs**, **alarmes** e painéis. Quase todo serviço publica nele sozinho.

| Parte | Responde |
| --- | --- |
| **Metrics** | quanto? (CPU, erros, latência) |
| **Logs** | o que aconteceu? |
| **Alarms** | preciso agir? |
| **Dashboards** | como está agora? |
| **X-Ray / Application Signals** | onde o tempo foi gasto? |

## O que ele não vê sozinho

No [EC2](../ec2-elastic-compute-cloud/ec2.md), **memória e uso de disco** não vêm por padrão, porque ficam dentro do sistema operacional. Instale o CloudWatch Agent.

## Exemplo: alarme

```bash
aws cloudwatch put-metric-alarm \
  --alarm-name api-erros-5xx \
  --namespace AWS/ApplicationELB --metric-name HTTPCode_Target_5XX_Count \
  --dimensions Name=LoadBalancer,Value=app/api/50dc6c495c0c9188 \
  --statistic Sum --period 60 \
  --evaluation-periods 5 --datapoints-to-alarm 3 \
  --threshold 10 --comparison-operator GreaterThanThreshold \
  --treat-missing-data notBreaching \
  --alarm-actions arn:aws:sns:us-east-1:123456789012:plantao
```

"3 de 5 minutos" evita acordar alguém por um pico isolado.

## Exemplo: métrica dentro do log

No **Embedded Metric Format**, uma linha de log vira métrica, sem chamada extra de API.

```python run
import json

def metrica(nome, valor, unidade="Milliseconds", **dimensoes):
    return json.dumps({
        "_aws": {"Timestamp": 0, "CloudWatchMetrics": [{
            "Namespace": "Loja",
            "Dimensions": [sorted(dimensoes)],
            "Metrics": [{"Name": nome, "Unit": unidade}],
        }]},
        nome: valor, **dimensoes,
    })

linha = json.loads(metrica("checkout_ms", 182, rota="/checkout"))
print(linha["checkout_ms"], linha["_aws"]["CloudWatchMetrics"][0]["Dimensions"])  # => 182 [['rota']]
```

(Em produção, `Timestamp` é o tempo atual em milissegundos.)

## Logs Insights

```text
fields @timestamp, rota, duracao_ms
| filter nivel = "error"
| stats count() as erros, pct(duracao_ms, 95) as p95 by rota
| sort erros desc
```

Funciona melhor com log em **JSON**: os campos são descobertos sozinhos.

## O que alarmar

Comece pelos **quatro sinais de ouro** do SRE: latência, tráfego, erros e saturação. Alarme sobre o que o **usuário sente**; CPU alta com tudo respondendo bem não é incidente.

## Armadilhas

- **Retenção infinita** é o padrão dos logs. Defina prazo (30 dias, por exemplo): costuma ser o maior custo.
- **Dimensão com muitos valores** (id do usuário) cria uma métrica paga para cada um.
- Olhar a **média** esconde os lentos. Use p95 e p99.
- Alarme que ninguém atende treina todos a ignorar alarmes.

## Referências

- [CloudWatch: guia do usuário](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/WhatIsCloudWatch.html)
- [Embedded Metric Format](https://docs.aws.amazon.com/AmazonCloudWatch/latest/monitoring/CloudWatch_Embedded_Metric_Format.html)
- [Monitoring Distributed Systems (Google SRE)](https://sre.google/sre-book/monitoring-distributed-systems/)
