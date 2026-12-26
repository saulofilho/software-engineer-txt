# Sharding em Banco de Dados

## 🧩 O que é Sharding?

**Sharding** é uma técnica de **particionamento horizontal** usada para distribuir os dados de um banco de dados em múltiplos servidores ou instâncias. Cada fragmento dos dados é chamado de **shard**, e contém uma parte dos registros da tabela original.

### Exemplo:

Uma tabela de usuários com 100 milhões de registros pode ser dividida em shards:

- **Shard 1**: usuários com IDs de 1 a 25 milhões  
- **Shard 2**: usuários com IDs de 25.000.001 a 50 milhões  
- **Shard 3**: usuários com IDs de 50.000.001 a 75 milhões  
- **Shard 4**: usuários com IDs de 75.000.001 a 100 milhões  

---

## 🛠 Tipos de Sharding

### 1. Sharding por Range (Intervalo)
Divide os dados com base em faixas de valores.

- Exemplo: ID de 1 a 1000 vai para o Shard A, 1001 a 2000 para o Shard B.

📌 **Prós:** fácil de entender.  
⚠️ **Contras:** pode causar desequilíbrio de carga.

---

### 2. Sharding por Hash
Utiliza uma função hash para distribuir os dados uniformemente.

- Exemplo: `hash(user_id) % número_de_shards`

📌 **Prós:** boa distribuição dos dados.  
⚠️ **Contras:** dificulta buscas por intervalo.

---

### 3. Sharding Geográfico
Baseia-se na localização dos dados.

- Exemplo: usuários da Europa em um shard, da América em outro.

📌 **Prós:** útil para sistemas globais.  
⚠️ **Contras:** mais complexo para usuários que mudam de localização.

---

## ✅ Vantagens do Sharding

- **Escalabilidade horizontal:** a capacidade de escrita cresce com o número de servidores.
- **Melhoria de performance:** menos dados por shard = consultas mais rápidas.
- **Isolamento de falha:** a queda de um shard afeta só os dados dele. Disponibilidade mesmo exige réplicas de cada shard; sem elas, mais servidores significam mais chance de algum cair.

---

## ❌ Desvantagens do Sharding

- **Complexidade de implementação**
- **Transações entre shards são difíceis**
- **Reparticionamento de dados é custoso**

---

## 🔧 Ferramentas e Bancos com Suporte a Sharding

- **MongoDB**: possui suporte nativo a sharding.
- **Apache Cassandra**: sharding faz parte da arquitetura base.
- **MySQL**: pode ser usado com middleware como Vitess (o ProxySQL ajuda no roteamento).
- **PostgreSQL**: suporta sharding com Citus ou implementações manuais.

---

## 📌 Conclusão

Sharding é uma técnica poderosa para escalar bancos de dados de forma horizontal, mas deve ser usada com cuidado devido à sua complexidade e desafios associados à manutenção e consistência dos dados.

---

## Exemplo executável: por que não usar só `hash % N`

Ao passar de 4 para 5 shards, o resto da divisão muda para quase todo mundo. O *hashing* consistente move só a fatia do servidor novo:

```python run
import bisect, hashlib

def h(texto):
    return int(hashlib.md5(texto.encode()).hexdigest(), 16)

class Anel:
    def __init__(self, nos, virtuais=200):
        self.pontos = sorted((h(f'{no}#{i}'), no) for no in nos for i in range(virtuais))
        self.chaves = [p for p, _ in self.pontos]

    def no(self, chave):
        i = bisect.bisect(self.chaves, h(chave)) % len(self.pontos)
        return self.pontos[i][1]

chaves = [f'user:{i}' for i in range(10_000)]

mudou_mod = sum(h(c) % 4 != h(c) % 5 for c in chaves) / len(chaves)
antes, depois = Anel(['s1', 's2', 's3', 's4']), Anel(['s1', 's2', 's3', 's4', 's5'])
mudou_anel = sum(antes.no(c) != depois.no(c) for c in chaves) / len(chaves)

print(0.78 < mudou_mod < 0.82)    # => True
print(0.12 < mudou_anel < 0.28)   # => True
print({depois.no(c) for c in chaves if antes.no(c) != depois.no(c)})  # => {'s5'}
```

Com o resto da divisão, uns 80% das chaves mudam de lugar; no anel, perto de 20% (1/5), e todas vão para o servidor novo. Outra saída comum é fixar muitos **shards lógicos** (por exemplo, 1024) e só redistribuí-los entre máquinas.

## Antes de fazer sharding

Tente nesta ordem, da mais barata para a mais cara: índice e consulta melhores → cache → máquina maior → réplicas de leitura → particionamento na mesma máquina → arquivar dados antigos → sharding.

## Como escolher a chave

- Aparece em quase toda consulta (senão a consulta vai a todos os shards).
- Tem muitos valores distintos e carga parecida entre eles.
- Não muda. Mudar a chave significa mover a linha.
- Em SaaS, `tenant_id` costuma ser boa; prepare um plano para o cliente gigante.

## Armadilhas

- **ID autoincremento** repete entre shards: use UUIDv7, Snowflake ou faixas reservadas.
- **Unicidade global** (e-mail único) deixa de ser garantida pelo banco.
- **`JOIN` entre shards**: duplique tabelas pequenas de referência em todos eles.
- **Range por data**: todas as escritas de hoje vão para o mesmo shard.

## Referências

- [MongoDB: Sharding](https://www.mongodb.com/docs/manual/sharding/)
- [Vitess: documentação](https://vitess.io/docs/)
- [Citus: escolher a coluna de distribuição](https://docs.citusdata.com/en/stable/sharding/data_modeling.html)
- [PostgreSQL: Table Partitioning](https://www.postgresql.org/docs/current/ddl-partitioning.html)
- Veja também: [NoSQL](nosql/nosql.md), [PostgreSQL](postgres/postgres.md)
