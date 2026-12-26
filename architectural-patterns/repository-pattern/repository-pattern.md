# Repository Pattern

Isola o **acesso a dados** da regra de negócio. Para quem usa, o repositório parece uma coleção em memória: "me dê os pedidos em aberto", sem SQL à vista.

| Sem repositório | Com repositório |
| --- | --- |
| Consulta espalhada em services e controllers | consulta com nome, em um lugar |
| Teste da regra exige banco | teste usa uma versão em memória |
| Mudar o banco mexe na regra | muda só a implementação |

## Exemplo

```python run
import sqlite3
from dataclasses import dataclass
from typing import Protocol

@dataclass(frozen=True)
class Pedido:
    id: int
    total: int
    pago: bool = False

class Pedidos(Protocol):
    def salvar(self, pedido: Pedido) -> None: ...
    def em_aberto(self) -> list[Pedido]: ...

class PedidosEmMemoria:
    def __init__(self): self._dados = {}
    def salvar(self, pedido): self._dados[pedido.id] = pedido
    def em_aberto(self): return [p for p in self._dados.values() if not p.pago]

class PedidosSqlite:
    def __init__(self, conn):
        self._conn = conn
        conn.execute("CREATE TABLE pedidos(id INTEGER PRIMARY KEY, total INT, pago INT)")

    def salvar(self, p):
        self._conn.execute("INSERT OR REPLACE INTO pedidos VALUES (?, ?, ?)", (p.id, p.total, p.pago))

    def em_aberto(self):
        linhas = self._conn.execute("SELECT id, total, pago FROM pedidos WHERE NOT pago ORDER BY id")
        return [Pedido(i, t, bool(pg)) for i, t, pg in linhas]

# Regra de negócio: não sabe onde os dados moram.
def total_a_receber(pedidos: Pedidos) -> int:
    return sum(p.total for p in pedidos.em_aberto())

for repo in (PedidosEmMemoria(), PedidosSqlite(sqlite3.connect(":memory:"))):
    repo.salvar(Pedido(1, 100))
    repo.salvar(Pedido(2, 50, pago=True))
    repo.salvar(Pedido(3, 30))
    print(total_a_receber(repo))
# => 130
# => 130
```

O mesmo laço serve de **teste de contrato**: as duas implementações precisam passar pelos mesmos casos.

## Repository ou DAO?

- **DAO** pensa em tabelas: `insert`, `update`, `findById`.
- **Repository** pensa no domínio: `em_aberto`, `do_cliente`. Um por agregado, não um por tabela ([DDD](../domain-driven-design/domain-driven-design.md)).

## No Rails

O ActiveRecord já junta objeto e banco (padrão *Active Record*). Um repositório por cima costuma duplicar trabalho. Alternativas mais leves: **scopes** com nome (`Order.open`) e **query objects**. Se quiser a separação de verdade, ROM e Sequel foram feitos para isso.

Também é o caso do Entity Framework: `DbSet` já é um repositório.

## Armadilhas

- **Repositório genérico** (`Repository<T>` com `getAll`) só repassa o ORM.
- **Devolver consulta aberta** (`IQueryable`, `Relation`) deixa o banco vazar.
- **N+1 escondido:** o método devolve pedidos, e cada item dispara outra consulta.
- "Para trocar de banco um dia" é o pior motivo. Os bons são clareza e teste.

## Referências

- [Repository (Martin Fowler)](https://martinfowler.com/eaaCatalog/repository.html)
- [Microsoft: camada de persistência](https://learn.microsoft.com/dotnet/architecture/microservices/microservice-ddd-cqrs-patterns/infrastructure-persistence-layer-design)
