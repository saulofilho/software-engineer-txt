# Guia Completo de NoSQL

Este guia apresenta uma visão avançada de bancos de dados NoSQL, incluindo tipos, casos de uso, modelagem, exemplos de consultas e considerações de performance e escalabilidade.

---

## 1. Introdução a NoSQL

* **NoSQL**: termo genérico para sistemas de banco de dados não relacionais, projetados para escalabilidade horizontal e flexibilidade de esquema.
* Surgiu para atender demandas de Big Data, alta disponibilidade e agilidade de desenvolvimento.
* **Características comuns**:

  * Esquema flexível: ele não some, passa a viver no código que lê.
  * Escalabilidade horizontal (sharding / particionamento automático).
  * Consistência variável: muitos oferecem eventual por padrão e forte por opção.

---

## 2. Principais Categorias de NoSQL

| Tipo            | Descrição                                        | Exemplos              |
| --------------- | ------------------------------------------------ | --------------------- |
| **Key-Value**   | Armazena pares chave-valor simples               | Redis, DynamoDB       |
| **Document**    | Armazena documentos JSON/BSON flexíveis          | MongoDB, Couchbase    |
| **Wide-Column** | Armazena tabelas com colunas dinâmicas por linha | Cassandra, HBase      |
| **Graph**       | Representa dados como nós e arestas              | Neo4j, JanusGraph     |
| **Time-Series** | Otimizado para dados temporais com alta ingestão | InfluxDB, TimescaleDB |

---

## 3. Modelagem de Dados

### 3.1 Key-Value

* **Chave** única mapeada para um valor arbitrário.
* **Uso**: caches, sessões, configurações.

```bash
# Redis
SET session:123 "user_data"
GET session:123
```

### 3.2 Document

* **Documento**: JSON, BSON ou YAML.
* **Coleções**: agrupam documentos.
* Suporta índices em campos aninhados.

```js
// MongoDB
db.users.insertOne({
  _id: 1,
  name: "Alice",
  address: { city: "SP", zip: "01000-000" },
  tags: ["admin","user"]
});

// Consulta
db.users.find({"address.city": "SP"});
```

### 3.3 Wide-Column

* **Linhas** identificadas por chave de partição.
* **Colunas** agrupadas em famílias e dinâmicas.

```cql
// Cassandra
CREATE TABLE users (
  user_id uuid PRIMARY KEY,
  name text,
  email text
) WITH comment='User data';

SELECT * FROM users WHERE user_id = 123e4567-e89b-12d3-a456-426614174000;
```

### 3.4 Graph

* **Nós** representam entidades, **arestas** representam relações.
* Suporta consultas de grafos (traversals).

```cypher
// Neo4j
CREATE (a:Person {name:'Bob'}), (b:Person {name:'Carol'}), (a)-[:FRIEND]->(b);
MATCH (p:Person)-[:FRIEND]->(friend) WHERE p.name='Bob' RETURN friend.name;
```

### 3.5 Time-Series

* Índices otimizados por timestamp.
* Operações de agregação por intervalo de tempo.

```sql
-- InfluxQL
SELECT mean("value") FROM "cpu_usage" WHERE time > now() - 1h GROUP BY time(1m);
```

---

## 4. Consistência e Disponibilidade

* **Teorema CAP**: durante uma **partição de rede**, o sistema escolhe entre responder com risco de dado velho (AP) ou recusar para não errar (CP). "Escolha dois de três" engana: a partição não é opcional. Sem partição, a escolha é entre latência e consistência (PACELC).
* **Consistência Eventual**: diferentes réplicas convergem ao mesmo estado com o tempo.
* **Consistência Forte** (em alguns NoSQL): MongoDB replica primária-leitura primária; Cassandra suporta QUORUM.

---

## 5. Escalabilidade e Sharding

* **Sharding** automático (MongoDB, Cassandra): distribui dados entre nós.
* **Chave de partição**: escolhida para balancear carga e evitar hotspots.

```js
// MongoDB Shard Key
sh.shardCollection("db.collection", { user_id: "hashed" });
```

---

## 6. Indexação e Performance

* **Índices Simples e Compostos**: suportados por maioria (MongoDB, Cassandra secundários, Redis Sorted Sets).
* **TTL Indexes**: expiração automática de documentos (Redis expira chaves, MongoDB TTL Index).
* **In-Memory vs On-Disk**: Redis mantém tudo em RAM; outros usam cache LRU.

---

## 7. Transações e Multidocumento

* **Atomicidade de documento único**: garantida na maioria.
* **Transações multi-documento**: MongoDB desde a 4.0 (4.2 em clusters com shards), com custo de performance. As *lightweight transactions* do Cassandra são outra coisa: um "grave se" dentro de **uma** partição.

```js
// MongoDB: withTransaction faz commit, abort e novas tentativas
const session = client.startSession();
try {
  await session.withTransaction(async () => {
    await contas.updateOne({ _id: 'a' }, { $inc: { saldo: -10 } }, { session });
    await contas.updateOne({ _id: 'b' }, { $inc: { saldo: 10 } }, { session });
  });
} finally {
  await session.endSession();
}
```

> Sem `await`, as operações correm fora de ordem e o erro nem chega ao `catch`.

---

## 8. Casos de Uso e Trade-offs

| Tipo        | Uso Ideal                                        | Trade-offs                             |
| ----------- | ------------------------------------------------ | -------------------------------------- |
| Key-Value   | Cache, session, configuração                     | Sem consulta complexa                  |
| Document    | APIs RESTful, CMS, e-commerce                    | Operações de escrita maiores           |
| Wide-Column | Telemetria, IoT, logs                            | Modelagem de consultas antes do design |
| Graph       | Redes sociais, recomendações, detecção de fraude | Custo de armazenamento (meta dados)    |
| Time-Series | Monitoramento, métricas, IoT                     | Retenção e downsampling                |

---

## 9. Ferramentas Populares

* **Key-Value**: Redis, DynamoDB, Riak KV.
* **Document**: MongoDB, CouchDB, Couchbase.
* **Wide-Column**: Cassandra, HBase, ScyllaDB.
* **Graph**: Neo4j, JanusGraph, Amazon Neptune.
* **Time-Series**: InfluxDB, TimescaleDB, Prometheus.

---

## 10. Boas Práticas

1. **Escolher o tipo certo** de NoSQL conforme requisitos de consulta e consistência.
2. **Modelar dados pensando na consulta**: duplication aceitável para performance.
3. **Planejar shard key** para balanceamento de carga.
4. **Monitorar métricas de latência e uso** (-built-in dashboards, Prometheus).
5. **Gerenciar TTL e arquivamento** para retenção de dados.

---

## 11. Conclusão

Bancos de dados NoSQL oferecem flexibilidade, performance e escalabilidade para cenários de Big Data e microserviços. Compreender os tipos, trade-offs e práticas de modelagem é essencial para arquitetar sistemas robustos e eficientes.

---

## Exemplo executável: quórum de leitura e escrita

Com `N` réplicas, se `R + W > N`, o conjunto lido sempre cruza o conjunto escrito, e a leitura encontra a versão nova:

```python run
from itertools import combinations

def sempre_ve_a_ultima(n, w, r):
    replicas = range(n)
    return all(set(escritas) & set(lidas)
               for escritas in combinations(replicas, w)
               for lidas in combinations(replicas, r))

print(sempre_ve_a_ultima(3, w=2, r=2))  # => True
print(sempre_ve_a_ultima(3, w=1, r=1))  # => False
print(sempre_ve_a_ultima(3, w=3, r=1))  # => True
```

## Modelar pela consulta, não pela entidade

No relacional você normaliza e depois consulta como quiser. Em chave-valor e wide-column é o contrário: liste as consultas primeiro.

| Consulta | Chave no DynamoDB (partição / ordenação) |
| --- | --- |
| Perfil do cliente | `CLIENTE#42` / `PERFIL` |
| Pedidos do cliente, do mais novo ao mais antigo | `CLIENTE#42` / `PEDIDO#2026-12-01#981` |
| Pedidos com status "pendente" | Índice secundário por `status` + data |

## Armadilhas

- **Escolher NoSQL "porque escala"** com 10 GB de dados. Um PostgreSQL com índice certo atende muito bem, e tem `JSONB` para a parte flexível.
- **Documento que cresce sem fim** (comentários dentro do post): o MongoDB limita o documento a 16 MB, e cada mudança regrava muito.
- **Partição quente**: chave como `data-de-hoje` manda todas as escritas para um nó.
- **`ALLOW FILTERING`** no Cassandra ou `Scan` no DynamoDB em rota de produção: lê tudo.
- **Redis como banco principal** sem configurar persistência e política de despejo.

## Referências

- [MongoDB: Data Modeling](https://www.mongodb.com/docs/manual/data-modeling/)
- [Amazon DynamoDB: boas práticas](https://docs.aws.amazon.com/amazondynamodb/latest/developerguide/best-practices.html)
- [Cassandra: Data Modeling](https://cassandra.apache.org/doc/latest/cassandra/developing/data-modeling/index.html)
- [Dynamo: Amazon's Highly Available Key-value Store (2007)](https://www.allthingsdistributed.com/files/amazon-dynamo-sosp2007.pdf)
- Veja também: [Sharding](../sharding.md), [Redis](../redis/redis.md), [SQL](../sql/sql.md)
