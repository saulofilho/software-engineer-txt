# BigQuery

*Data warehouse* sem servidor do Google: SQL sobre terabytes em segundos. Para **analisar**, não para atender telas de aplicação.

## Por que é rápido, e por que custa

Guarda os dados **por coluna**. Uma consulta lê só as colunas pedidas, espalhadas por milhares de máquinas. No modelo sob demanda você paga pelos **bytes lidos**, não pelas linhas devolvidas.

| Consulta | Lê |
| --- | --- |
| `SELECT *` | todas as colunas |
| `SELECT nome` | uma coluna |
| `SELECT nome ... LIMIT 10` | **a coluna inteira**: `LIMIT` não reduz o custo |
| com filtro na coluna de partição | só aquelas partições |

```python run
def gb_lidos(linhas, colunas, usadas, dias=365, dias_filtrados=365):
    """colunas: bytes por linha de cada coluna"""
    por_linha = sum(b for nome, b in colunas.items() if usadas == "*" or nome in usadas)
    return round(linhas * por_linha * dias_filtrados / dias / 1e9, 1)

cols = {"id": 8, "data": 8, "rota": 40, "corpo": 900}
print(gb_lidos(1_000_000_000, cols, "*"))                                   # => 956.0
print(gb_lidos(1_000_000_000, cols, {"data", "rota"}))                      # => 48.0
print(gb_lidos(1_000_000_000, cols, {"data", "rota"}, dias_filtrados=7))    # => 0.9
```

De 956 GB para 0,9 GB, com a mesma tabela.

## Tabela bem montada

```sql
CREATE TABLE loja.acessos (
  momento TIMESTAMP NOT NULL,
  rota STRING,
  usuario_id INT64,
  itens ARRAY<STRUCT<sku STRING, preco NUMERIC>>   -- aninhar evita JOIN
)
PARTITION BY DATE(momento)
CLUSTER BY rota
OPTIONS (partition_expiration_days = 400, require_partition_filter = TRUE);
```

- **Partição:** corta por data. `require_partition_filter` recusa consultas sem o filtro.
- **Cluster:** ordena dentro da partição.

```sql
SELECT rota, COUNT(*) AS acessos, APPROX_COUNT_DISTINCT(usuario_id) AS usuarios
FROM loja.acessos
WHERE momento >= TIMESTAMP_SUB(CURRENT_TIMESTAMP(), INTERVAL 7 DAY)
GROUP BY rota
ORDER BY acessos DESC;
```

## Antes de rodar

```bash
bq query --use_legacy_sql=false --dry_run 'SELECT ...'                      # quantos bytes?
bq query --use_legacy_sql=false --maximum_bytes_billed=1000000000 'SELECT ...'  # trava em 1 GB
```

## Quando usar

Relatórios, logs, cruzar bases, treinar modelos com BigQuery ML. **Não use** como banco da aplicação: a latência é de segundos, e atualizar linha a linha é caro. Para isso, [PostgreSQL](../../../database/postgres/postgres.md).

## Armadilhas

- Painel que atualiza a cada minuto com `SELECT *`: a conta chega. Use *views* materializadas ou BI Engine.
- Função na coluna de partição pode impedir o corte.
- Cuidado com `JOIN` que multiplica linhas.

## Referências

- [BigQuery: documentação](https://cloud.google.com/bigquery/docs/introduction)
- [Controlar custos](https://cloud.google.com/bigquery/docs/best-practices-costs)
