# EC2 (Elastic Compute Cloud)

Servidores virtuais (**instâncias**) da AWS. Você escolhe CPU, memória, disco e sistema, e tem controle total da máquina, junto com a obrigação de cuidar dela.

## Conceitos

| Termo | O que é |
| --- | --- |
| **AMI** | imagem da qual a instância nasce |
| **Tipo** | `m7g.large`: família (m), geração (7), processador (g = Graviton/ARM), tamanho |
| **EBS** | disco em rede; sobrevive à instância, se você quiser |
| **Instance store** | disco físico local: rápido, e apagado ao parar |
| **Security group** | firewall com estado; só tem regras de permissão |
| **User data** | script que roda na primeira partida |
| **Instance profile** | a role do IAM que dá permissões à máquina, sem chave gravada |

Famílias: `t` (uso variável), `m` (geral), `c` (CPU), `r` (memória), `g`/`p` (GPU).

## Formas de pagar

| Modelo | Desconto | Para |
| --- | --- | --- |
| On-Demand | nenhum | começar, picos |
| Savings Plans / Reserved | até ~70%, por 1 ou 3 anos | carga constante |
| Spot | até ~90% | trabalho que tolera ser interrompido com aviso de 2 minutos |

## Exemplo

```bash
aws ec2 run-instances \
  --image-id resolve:ssm:/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-arm64 \
  --instance-type t4g.micro \
  --iam-instance-profile Name=app-web \
  --security-group-ids sg-0123456789abcdef0 \
  --metadata-options HttpTokens=required \
  --user-data file://setup.sh \
  --tag-specifications 'ResourceType=instance,Tags=[{Key=Name,Value=web}]'
```

`HttpTokens=required` obriga o IMDSv2, que impede uma falha de SSRF na aplicação de roubar as credenciais da máquina.

Para entrar, prefira o **Session Manager** ao SSH: sem porta 22 aberta e com registro de acesso.

```bash
aws ssm start-session --target i-0123456789abcdef0
```

## Quando usar

- Software que precisa do sistema operacional, de GPU ou de licença por máquina.
- Carga constante e grande, em que o preço por hora ganha.

**Antes, considere:** [Lambda](../lambda/lambda.md) (eventos), ECS com Fargate (contêineres sem servidor), [RDS](../rds-relational-database-service/rds.md) (banco).

## Em produção

- **Auto Scaling Group** em 2 ou mais zonas, atrás de um [load balancer](../../../iac-Infrastructure-as-code/load-balancer/load-balancer.md).
- Trate a máquina como **descartável**: configuração na AMI ou no user data, nunca à mão.

## Armadilhas

- Security group com `0.0.0.0/0` na porta 22 ou na do banco.
- **Parar** não zera a conta: o disco EBS e o IP elástico continuam cobrando.
- Família `t` usa **créditos de CPU**: em uso contínuo, fica lenta ou cobra a mais.

## Referências

- [EC2: guia do usuário](https://docs.aws.amazon.com/AWSEC2/latest/UserGuide/concepts.html)
- [Tipos de instância](https://aws.amazon.com/ec2/instance-types/)
