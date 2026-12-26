# RDS (Relational Database Service)

Banco relacional gerenciado: PostgreSQL, MySQL, MariaDB, Oracle, SQL Server, Db2 e **Aurora**. A AWS cuida de instalação, backup, correções e *failover*. O esquema, as consultas e os índices continuam com você.

## Multi-AZ e réplica de leitura não são a mesma coisa

| | Multi-AZ | Read replica |
| --- | --- | --- |
| Objetivo | **disponibilidade** | **escala de leitura** |
| Cópia | síncrona | assíncrona (pode atrasar) |
| Atende leituras? | não, na versão com uma reserva | sim |
| Se o principal cai | assume sozinha, em 1 a 2 minutos | precisa ser promovida |

Existe também o *Multi-AZ DB cluster*, com duas reservas que aceitam leitura.

## RDS ou Aurora?

- **RDS:** o banco de sempre, com menor custo de entrada.
- **Aurora:** armazenamento próprio da AWS, com 6 cópias em 3 zonas, até 15 réplicas com pouco atraso e failover mais rápido. O **Serverless v2** ajusta a capacidade sozinho.

## Exemplo

```bash
aws rds create-db-instance \
  --db-instance-identifier app-prod \
  --engine postgres --db-instance-class db.t4g.medium \
  --allocated-storage 50 --storage-type gp3 --storage-encrypted \
  --master-username app_admin --manage-master-user-password \
  --multi-az --backup-retention-period 14 \
  --no-publicly-accessible --deletion-protection
```

`--manage-master-user-password` guarda e troca a senha no Secrets Manager: ela nunca aparece no comando.

## Conexões

Cada conexão do PostgreSQL ocupa memória. Com muitas Lambdas ou contêineres, use o **RDS Proxy** ou o PgBouncer.

```ruby run
# As conexões cabem?
def conexoes(instancias:, processos:, threads:) = instancias * processos * threads

usadas = conexoes(instancias: 6, processos: 4, threads: 5)
limite = 100
puts "#{usadas} de #{limite}: #{usadas <= limite ? "cabe" : "precisa de pool"}"
# => 120 de 100: precisa de pool
```

## Backup

- **Automático:** volta a qualquer segundo dentro da retenção (até 35 dias). A restauração cria uma instância **nova**.
- **Snapshot manual:** fica até você apagar.
- Um backup só existe depois de **testada a restauração**.

## Armadilhas

- Banco com acesso público. Deixe em subnet privada.
- `gp2` pequeno fica sem créditos de disco; `gp3` separa desempenho de tamanho.
- Atualização de versão principal exige teste: use *Blue/Green Deployments*.
- Ler da réplica logo após escrever devolve dado velho.

## Referências

- [RDS: guia do usuário](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Welcome.html)
- [RDS Proxy](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/rds-proxy.html)
- [PostgreSQL neste repositório](../../../database/postgres/postgres.md)
