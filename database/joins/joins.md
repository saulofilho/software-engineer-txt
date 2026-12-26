# Joins em SQL e no ActiveRecord

Um **join** combina linhas de duas tabelas a partir de uma condição. O tipo do join decide o que acontece com as linhas que **não** encontram par.

| Join | Retorna |
| --- | --- |
| `INNER JOIN` | Só os pares encontrados |
| `LEFT JOIN` | Toda a tabela da esquerda; sem par, colunas da direita vêm `NULL` |
| `RIGHT JOIN` | Toda a tabela da direita; o mesmo que inverter as tabelas num `LEFT JOIN` |
| `FULL JOIN` | Todas as linhas dos dois lados |
| `CROSS JOIN` | Todas as combinações (produto cartesiano) |
| Self join | Não é um tipo: é a tabela unida a ela mesma com dois apelidos |

## Todos os tipos, com os mesmos dados

O exemplo roda em SQLite, que vem com o Python. O SQL é o mesmo no PostgreSQL.

```python run
import sqlite3
db = sqlite3.connect(':memory:')
db.executescript("""
CREATE TABLE users  (id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, total INTEGER);
INSERT INTO users  VALUES (1, 'Ana'), (2, 'Bruno'), (3, 'Carla');
INSERT INTO orders VALUES (10, 1, 50), (11, 1, 70), (12, 2, 30), (13, 99, 5);
""")

def rodar(join):
    sql = f"SELECT u.name, o.id FROM users u {join} ORDER BY o.id, u.name"
    print(db.execute(sql).fetchall())

rodar('INNER JOIN orders o ON o.user_id = u.id')
# => [('Ana', 10), ('Ana', 11), ('Bruno', 12)]
rodar('LEFT JOIN orders o ON o.user_id = u.id')
# => [('Carla', None), ('Ana', 10), ('Ana', 11), ('Bruno', 12)]
rodar('RIGHT JOIN orders o ON o.user_id = u.id')
# => [('Ana', 10), ('Ana', 11), ('Bruno', 12), (None, 13)]
rodar('FULL JOIN orders o ON o.user_id = u.id')
# => [('Carla', None), ('Ana', 10), ('Ana', 11), ('Bruno', 12), (None, 13)]

print(db.execute('SELECT COUNT(*) FROM users CROSS JOIN orders').fetchone()[0])
# => 12
```

Repare: Carla não tem pedido; o pedido 13 aponta para um usuário que não existe. Uma chave estrangeira impediria o segundo caso. No PostgreSQL, `ORDER BY` crescente põe os `NULL` no fim; no SQLite, no começo.

## Self join: funcionário e gerente

```sql
SELECT e.name AS funcionario, g.name AS gerente
FROM employees e
LEFT JOIN employees g ON g.id = e.manager_id;
```

O `LEFT` mantém quem não tem gerente.

## Três erros que todo mundo comete

```python run
import sqlite3
db = sqlite3.connect(':memory:')
db.executescript("""
CREATE TABLE users    (id INTEGER, name TEXT);
CREATE TABLE orders   (id INTEGER, user_id INTEGER, total INTEGER, status TEXT);
CREATE TABLE payments (id INTEGER, user_id INTEGER);
INSERT INTO users    VALUES (1, 'Ana'), (2, 'Bruno');
INSERT INTO orders   VALUES (10, 1, 50, 'pago'), (11, 1, 70, 'pago');
INSERT INTO payments VALUES (1, 1), (2, 1), (3, 1);
""")
q = lambda sql: db.execute(sql).fetchall()

# 1. Filtrar a tabela da direita no WHERE transforma o LEFT em INNER
print(q("""SELECT DISTINCT u.name FROM users u
           LEFT JOIN orders o ON o.user_id = u.id
           WHERE o.status = 'pago' ORDER BY 1"""))
# => [('Ana',)]
print(q("""SELECT DISTINCT u.name FROM users u
           LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'pago' ORDER BY 1"""))
# => [('Ana',), ('Bruno',)]

# 2. Dois joins 1:N multiplicam linhas: o total certo é 120
print(q("""SELECT SUM(o.total) FROM users u
           JOIN orders o ON o.user_id = u.id
           JOIN payments p ON p.user_id = u.id"""))
# => [(360,)]

# 3. COUNT(*) conta a linha vazia do LEFT JOIN; COUNT(coluna) não
print(q("""SELECT u.name, COUNT(*), COUNT(o.id) FROM users u
           LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.name ORDER BY 1"""))
# => [('Ana', 2, 2), ('Bruno', 1, 0)]
```

Para o caso 2, agregue cada tabela antes de juntar (numa CTE ou subconsulta).

## "Quem não tem" (anti-join)

```sql
SELECT u.*
FROM users u
WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.user_id = u.id);
```

Prefira `NOT EXISTS` a `NOT IN`: se a subconsulta do `NOT IN` devolver um único `NULL`, o resultado inteiro fica vazio.

## No Rails com ActiveRecord

| SQL | ActiveRecord |
| --- | --- |
| `INNER JOIN` | `User.joins(:orders)` |
| `LEFT JOIN` | `User.left_outer_joins(:orders)` |
| Anti-join | `User.where.missing(:orders)` |
| Tem ao menos um | `User.where.associated(:orders).distinct` |
| `CROSS`, `RIGHT`, `FULL` | SQL no `joins`: `User.joins("CROSS JOIN orders")` |

```ruby
class Employee < ApplicationRecord
  belongs_to :manager, class_name: "Employee", optional: true
  has_many :subordinates, class_name: "Employee", foreign_key: :manager_id
end

# Self join: escreva o apelido você mesmo, para não depender do que o Rails gera
Employee
  .joins("LEFT JOIN employees managers ON managers.id = employees.manager_id")
  .select("employees.*, managers.name AS manager_name")
```

`joins` repete o usuário uma vez por pedido: use `distinct` se quiser cada usuário uma vez.

### `joins`, `includes`, `preload` ou `eager_load`?

| Método | O que faz | Use para |
| --- | --- | --- |
| `joins` | Junta para filtrar; **não** carrega a associação | `where(orders: { status: "pago" })` |
| `preload` | Carrega a associação em outra consulta | Evitar N+1 |
| `eager_load` | Um `LEFT JOIN` que carrega tudo | Filtrar **e** usar a associação |
| `includes` | Escolhe entre os dois acima | Caso comum |

```ruby
# N+1: uma consulta por usuário
User.all.each { |u| puts u.orders.size }

# Duas consultas no total
User.includes(:orders).each { |u| puts u.orders.size }
```

## Performance

- Indexe a coluna da chave estrangeira. O PostgreSQL indexa a chave primária sozinho, mas **não** a estrangeira.
- O banco escolhe entre *nested loop*, *hash join* e *merge join*. Veja qual com `EXPLAIN (ANALYZE, BUFFERS)`.
- Tipos diferentes dos dois lados (`text` com `integer`) podem exigir conversão e impedir o uso do índice.

## Referências

- [PostgreSQL: Joined Tables](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN)
- [Rails Guides: Joining Tables](https://guides.rubyonrails.org/active_record_querying.html#joining-tables)
- [Use The Index, Luke: joins](https://use-the-index-luke.com/sql/join)
- Veja também: [SQL](../sql/sql.md), [PostgreSQL](../postgres/postgres.md)
