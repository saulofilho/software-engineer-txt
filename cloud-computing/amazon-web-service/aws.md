# AWS (Amazon Web Services)

Visão geral da AWS para quem desenvolve software: o mapa dos serviços, um roteiro de estudo e um projeto serverless completo.

---

## Mapa dos serviços

### Fundamentos

- **Regiões e zonas de disponibilidade**: a região define latência, preço e onde os dados ficam (São Paulo é `sa-east-1`). Cada zona é um ou mais data centers isolados; use pelo menos duas.
- **IAM**: quem pode fazer o quê. Prefira **roles** (credencial temporária) a chaves de acesso.
- **Custos**: On-Demand, Savings Plans e Spot. Tags, Cost Explorer e **AWS Budgets** desde o primeiro dia.

### Computação

| Serviço | Use quando | Você cuida de |
| --- | --- | --- |
| [Lambda](lambda/lambda.md) | Evento curto, carga irregular | Só do código |
| ECS com Fargate | Container sem gerenciar servidor | Imagem e tamanho da tarefa |
| EKS | Já usa Kubernetes ou precisa dele | Workloads, upgrades, add-ons |
| [EC2](ec2-elastic-compute-cloud/ec2.md) | Controle do sistema, GPU, licença | Sistema operacional inteiro |
| [Elastic Beanstalk](elastic-beanstalk/elastic-beanstalk.md) | Subir um app web com pouca configuração | Configuração do ambiente |

### Armazenamento

- **[S3](s3-simple-storage-service/s3.md)**: objetos. Versionamento, classes (Standard, IA, Glacier), eventos.
- **EBS**: disco de uma EC2. `gp3` é o padrão recomendado; `io2` para bancos exigentes.
- **EFS**: sistema de arquivos NFS compartilhado. **FSx**: Windows, Lustre, NetApp, OpenZFS.

### Bancos de dados

- **[RDS](rds-relational-database-service/rds.md) e Aurora**: relacional. *Multi-AZ* é para disponibilidade; *read replica*, para leitura.
- **DynamoDB**: chave-valor e documento, latência de milissegundos. Modele pela consulta.
- **ElastiCache**: Valkey, Redis OSS e Memcached. **Athena**: SQL sobre arquivos no S3.

### Rede

- **VPC**: sub-redes públicas (rota para a internet) e privadas. NAT Gateway dá saída às privadas e **custa por hora e por GB**; para S3 e DynamoDB, um *gateway endpoint* é gratuito.
- **Security group**: por recurso, com estado, só permite. **NACL**: por sub-rede, sem estado, permite e nega.
- **Load balancers**: ALB (HTTP), NLB (TCP/UDP). **API Gateway**: autenticação, limites, integração com Lambda. **CloudFront**: CDN.

### Integração, operação e segurança

- **[SQS](sqs-simple-queue-service/sqs.md)** (fila), **[SNS](sns-simple-notification-service/sns.md)** (tópico), **EventBridge** (roteamento de eventos por regra), **Step Functions** (fluxo com estado).
- **CloudFormation**, **CDK**, [Terraform](../../iac-Infrastructure-as-code/terraform/terraform.md).
- **[CloudWatch](cloudwatch/cloudwatch.md)** (logs, métricas, alarmes) e tracing com OpenTelemetry ou X-Ray.
- **CloudTrail** (quem chamou qual API), **KMS** (chaves), **Secrets Manager**, **WAF e Shield**, **GuardDuty** (detecção).

---

## Responsabilidade compartilhada

A AWS cuida da segurança **da** nuvem (prédios, hardware, hipervisor). Você cuida da segurança **na** nuvem: permissões, dados, configuração e, na EC2, o sistema operacional. Um bucket aberto é sempre problema seu.

---

## Roteiro de estudo

| Fase | Estude | Faça |
| --- | --- | --- |
| 1. Base | [IAM](https://docs.aws.amazon.com/IAM/latest/UserGuide/introduction.html), [regiões](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/using-regions-availability-zones.html), [VPC](https://docs.aws.amazon.com/vpc/latest/userguide/what-is-amazon-vpc.html) | MFA na conta raiz, alerta de orçamento, uma VPC com sub-rede pública e privada |
| 2. Computação e arquivos | [EC2](https://docs.aws.amazon.com/ec2/), [S3](https://docs.aws.amazon.com/s3/), [Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html) | Site estático no S3 com CloudFront |
| 3. Dados | [RDS](https://docs.aws.amazon.com/rds/), [DynamoDB](https://docs.aws.amazon.com/dynamodb/) | Forçar um failover Multi-AZ e medir a queda |
| 4. Eventos | [API Gateway](https://docs.aws.amazon.com/apigateway/latest/developerguide/welcome.html), [EventBridge](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html), [Step Functions](https://docs.aws.amazon.com/step-functions/latest/dg/welcome.html) | O projeto abaixo |
| 5. Entrega | [CDK](https://docs.aws.amazon.com/cdk/v2/guide/home.html), [CloudFormation](https://docs.aws.amazon.com/cloudformation/) | Deploy pelo GitHub Actions com OIDC, sem chave guardada |
| 6. Operação | [CloudWatch](https://docs.aws.amazon.com/cloudwatch/), [CloudTrail](https://docs.aws.amazon.com/cloudtrail/) | Um alarme que chega ao seu e-mail |
| 7. Arquitetura | [Well-Architected](https://docs.aws.amazon.com/wellarchitected/latest/framework/welcome.html) | Avaliar o seu projeto nos seis pilares |

Os seis pilares: excelência operacional, segurança, confiabilidade, eficiência de performance, otimização de custos e sustentabilidade.

---

## Projeto: API de pedidos serverless

```text
Cliente -> API Gateway -> Lambda "criar pedido" -> DynamoDB
                                                      |
                                              DynamoDB Streams
                                                      |
                                               Lambda "publicar"
                                                      |
                                                 EventBridge
                                                 /         \
                                      Lambda "e-mail"   Lambda "fatura"
                                           (cada uma com DLQ)
```

**Por que não publicar o evento direto da primeira Lambda?** Porque gravar no banco e publicar são duas operações: se a segunda falha, o pedido existe e ninguém fica sabendo. Com o *stream*, só a gravação importa; o evento nasce dela.

### Estrutura

```text
cdk-order-api/
├── bin/app.ts
├── lib/order-stack.ts
└── lambda/
    ├── criarPedido.mjs
    ├── publicar.mjs
    ├── enviarEmail.mjs
    └── gerarFatura.mjs
```

### Infraestrutura (CDK em TypeScript)

```ts
// lib/order-stack.ts
import * as cdk from 'aws-cdk-lib';
import * as apigw from 'aws-cdk-lib/aws-apigateway';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as events from 'aws-cdk-lib/aws-events';
import * as targets from 'aws-cdk-lib/aws-events-targets';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { DynamoEventSource } from 'aws-cdk-lib/aws-lambda-event-sources';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import { Construct } from 'constructs';

export class OrderStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const table = new dynamodb.Table(this, 'Orders', {
      partitionKey: { name: 'orderId', type: dynamodb.AttributeType.STRING },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      stream: dynamodb.StreamViewType.NEW_IMAGE,
      removalPolicy: cdk.RemovalPolicy.RETAIN, // apagar a stack não apaga os pedidos
    });
    const bus = new events.EventBus(this, 'OrderBus');
    const dlq = new sqs.Queue(this, 'Dlq', { retentionPeriod: cdk.Duration.days(14) });

    const fn = (nome: string, environment: Record<string, string> = {}) =>
      new lambda.Function(this, nome, {
        runtime: lambda.Runtime.NODEJS_22_X,
        architecture: lambda.Architecture.ARM_64,
        code: lambda.Code.fromAsset('lambda'),
        handler: `${nome}.handler`,
        timeout: cdk.Duration.seconds(10),
        environment,
      });

    const criar = fn('criarPedido', { TABLE_NAME: table.tableName });
    table.grantWriteData(criar); // só escrita: menor privilégio

    const publicar = fn('publicar', { EVENT_BUS_NAME: bus.eventBusName });
    bus.grantPutEventsTo(publicar);
    publicar.addEventSource(new DynamoEventSource(table, {
      startingPosition: lambda.StartingPosition.TRIM_HORIZON,
      retryAttempts: 5,
      reportBatchItemFailures: true,
    }));

    new events.Rule(this, 'OnOrderPlaced', {
      eventBus: bus,
      eventPattern: { source: ['app.orders'], detailType: ['OrderPlaced'] },
      targets: ['enviarEmail', 'gerarFatura'].map(
        (nome) => new targets.LambdaFunction(fn(nome), { deadLetterQueue: dlq, retryAttempts: 3 }),
      ),
    });

    const api = new apigw.RestApi(this, 'OrderApi', {
      deployOptions: { throttlingRateLimit: 50, throttlingBurstLimit: 100 },
    });
    api.root.addResource('orders').addMethod('POST', new apigw.LambdaIntegration(criar));
  }
}
```

> O exemplo não tem autenticação. Antes de abrir para o mundo, ponha um autorizador (Cognito, JWT ou IAM) no método.

### Lambda: criar pedido

```js
// lambda/criarPedido.mjs: o AWS SDK v3 já vem no runtime do Node
import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { DynamoDBDocumentClient, PutCommand } from '@aws-sdk/lib-dynamodb';

const db = DynamoDBDocumentClient.from(new DynamoDBClient()); // fora do handler: reaproveitado

const resposta = (statusCode, body) => ({
  statusCode,
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export const handler = async (event) => {
  let corpo;
  try {
    corpo = JSON.parse(event.body ?? '');
  } catch {
    return resposta(400, { erro: 'JSON inválido' });
  }
  if (!corpo?.userId || !Array.isArray(corpo.items) || corpo.items.length === 0) {
    return resposta(422, { erro: 'userId e items são obrigatórios' });
  }

  // O cliente manda a chave; repetir a chamada não cria dois pedidos
  const chave = event.headers?.['Idempotency-Key'] ?? event.headers?.['idempotency-key'];
  const orderId = chave ?? crypto.randomUUID();
  try {
    await db.send(new PutCommand({
      TableName: process.env.TABLE_NAME,
      Item: {
        orderId,
        userId: corpo.userId,
        items: corpo.items,
        status: 'PENDING',
        createdAt: new Date().toISOString(),
      },
      ConditionExpression: 'attribute_not_exists(orderId)',
    }));
  } catch (e) {
    if (e.name !== 'ConditionalCheckFailedException') throw e;
    return resposta(200, { orderId, repetido: true });
  }
  return resposta(201, { orderId });
};
```

### Lambda: do stream para o EventBridge

```js
// lambda/publicar.mjs
import { EventBridgeClient, PutEventsCommand } from '@aws-sdk/client-eventbridge';

const eb = new EventBridgeClient();

export const handler = async ({ Records }) => {
  for (const r of Records.filter((r) => r.eventName === 'INSERT')) {
    const saida = await eb.send(new PutEventsCommand({
      Entries: [{
        Source: 'app.orders',
        DetailType: 'OrderPlaced',
        EventBusName: process.env.EVENT_BUS_NAME,
        Detail: JSON.stringify({ orderId: r.dynamodb.Keys.orderId.S }),
      }],
    }));
    // putEvents responde 200 mesmo quando uma entrada falha: é preciso conferir
    if (saida.FailedEntryCount > 0) {
      return { batchItemFailures: [{ itemIdentifier: r.dynamodb.SequenceNumber }] };
    }
  }
  return { batchItemFailures: [] };
};
```

### A mesma ideia em Python

```python
import json
import os
import uuid
from datetime import datetime, timezone

import boto3

table = boto3.resource("dynamodb").Table(os.environ["TABLE_NAME"])


def handler(event, context):
    data = json.loads(event["body"])
    order_id = str(uuid.uuid4())
    table.put_item(
        Item={
            "orderId": order_id,
            "userId": data["userId"],
            "items": data["items"],
            "status": "PENDING",
            "createdAt": datetime.now(timezone.utc).isoformat(),
        },
        ConditionExpression="attribute_not_exists(orderId)",
    )
    return {"statusCode": 201, "body": json.dumps({"orderId": order_id})}
```

### Deploy, teste e limpeza

```bash
aws sts get-caller-identity      # confira em que conta você está
npm install
npx cdk bootstrap                # uma vez por conta e região
npx cdk diff
npx cdk deploy

curl -X POST "$URL/orders" \
  -H 'content-type: application/json' -H "Idempotency-Key: $(uuidgen)" \
  -d '{"userId": "user-123", "items": [{"sku": "prod-01", "qty": 2}]}'

aws logs tail /aws/lambda/<nome-da-funcao> --follow
npx cdk destroy                  # a tabela fica (RETAIN); apague-a à mão
```

---

## Exemplo executável: escolher região e zona pelo número

```python run
def anual(disponibilidade):
    return round((1 - disponibilidade) * 365 * 24 * 60, 1)  # minutos por ano

uma_zona = 0.995
duas = 1 - (1 - uma_zona) ** 2
print(anual(uma_zona))  # => 2628.0
print(anual(duas))      # => 13.1
```

A conta supõe falhas independentes entre as zonas, o que é otimista: um deploy ruim derruba as duas.

---

## Armadilhas

- **Usar a conta raiz no dia a dia.** Ative MFA nela, guarde e use o IAM Identity Center.
- **Chave de acesso no Git**: robôs acham em minutos. Use roles e OIDC.
- **Surpresas na fatura**: NAT Gateway, tráfego entre zonas e regiões, logs sem prazo de retenção, IPv4 público, volumes EBS órfãos.
- **Loop de Lambda**: função que grava no mesmo bucket que a dispara. Separe entrada e saída.
- **Tudo numa conta só**: separe produção e desenvolvimento com AWS Organizations.

## Referências

- [Documentação da AWS](https://docs.aws.amazon.com/pt_br/)
- [AWS Well-Architected](https://aws.amazon.com/pt/architecture/well-architected/)
- [Serverless Land: padrões](https://serverlessland.com/patterns)
- [AWS Pricing Calculator](https://calculator.aws/)
- [AWS SDK para JavaScript v3](https://docs.aws.amazon.com/AWSJavaScriptSDK/v3/latest/)
