# Elastic Beanstalk

Você entrega o código, e ele monta EC2, Auto Scaling, load balancer e monitoramento. É o PaaS clássico da AWS. O serviço em si é gratuito: paga-se pelos recursos criados, que continuam **visíveis e ajustáveis** na sua conta.

Aceita Java, .NET, Node.js, PHP, Python, Ruby, Go e Docker.

## Conceitos

- **Application:** o projeto.
- **Environment:** uma instalação (produção, homologação). Tipo *web* ou *worker* (lê de uma fila SQS).
- **Application version:** um pacote de código, guardado no S3.

## Exemplo

```bash
eb init loja --platform ruby --region us-east-1
eb create loja-prod --elb-type application
eb setenv RAILS_ENV=production
eb deploy
eb logs
```

```yaml
# .ebextensions/01-app.config
option_settings:
  aws:autoscaling:asg:
    MinSize: 2
    MaxSize: 6
  aws:elasticbeanstalk:command:
    DeploymentPolicy: RollingWithAdditionalBatch
  aws:elasticbeanstalk:environment:process:default:
    HealthCheckPath: /up
```

## Políticas de deploy

| Política | Fora do ar? | Capacidade | Volta atrás |
| --- | --- | --- | --- |
| All at once | sim | zero durante a troca | novo deploy |
| Rolling | não | reduzida | novo deploy |
| Rolling with additional batch | não | total | novo deploy |
| Immutable | não | total (dobra por um tempo) | rápido: descarta as novas |
| Traffic splitting | não | total | rápido; envia parte do tráfego (canário) |

Para **blue/green**, crie outro ambiente e use `eb swap`. Mais em [Deploy](../../../deploy/deploy.md).

## Quando usar

Um time pequeno com uma aplicação web tradicional, que quer AWS sem montar tudo.

**Compare com:** App Runner e ECS Express Mode (contêiner), ECS com Fargate (mais controle), Heroku, Render ou Fly.io (mais simples), Kamal (servidor próprio).

## Armadilhas

- **Banco criado dentro do ambiente** é apagado junto com ele. Crie o [RDS](../rds-relational-database-service/rds.md) separado.
- Mudar recursos à mão no console: o Beanstalk desfaz ou se perde.
- Arquivo salvo no disco some na próxima troca de instância. Use [S3](../s3-simple-storage-service/s3.md).
- Migrations rodam em todas as instâncias: marque como `leader_only`.

## Referências

- [Elastic Beanstalk: guia](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/Welcome.html)
- [Políticas de implantação](https://docs.aws.amazon.com/elasticbeanstalk/latest/dg/using-features.rolling-version-deploy.html)
