# Unit of Work

Registra o que mudou durante uma operação de negócio e grava **tudo junto, ou nada**. Não é do livro GoF: vem de *Patterns of Enterprise Application Architecture*, de Martin Fowler.

**Você já usa:** `Session` do SQLAlchemy, `DbContext` do Entity Framework, `EntityManager` do JPA. O ActiveRecord **não** tem uma: cada `save` grava na hora, e quem agrupa é `transaction`.

## Problema

Cadastrar um usuário grava três tabelas. A terceira falha e sobram duas pela metade.

## Exemplo

```python run
class UnitOfWork:
    def __init__(self, db):
        self.db, self.new, self.dirty, self.deleted = db, {}, {}, set()

    def register_new(self, key, value): self.new[key] = value
    def register_dirty(self, key, value): self.dirty[key] = value
    def register_deleted(self, key): self.deleted.add(key)

    def __enter__(self): return self

    def __exit__(self, exc_type, *_):
        if exc_type is None:
            self.commit()
        return False                   # não esconde o erro

    def commit(self):
        draft = dict(self.db)          # trabalha em uma cópia
        for key, value in self.new.items():
            if key in draft:
                raise KeyError(f"{key} já existe")
            draft[key] = value
        draft.update(self.dirty)
        for key in self.deleted:
            del draft[key]
        self.db.clear()
        self.db.update(draft)          # só chega aqui se tudo deu certo

db = {"user:1": "Ana"}
with UnitOfWork(db) as uow:
    uow.register_new("user:2", "Bia")
    uow.register_dirty("user:1", "Ana Paula")
print(db)  # => {'user:1': 'Ana Paula', 'user:2': 'Bia'}

try:
    with UnitOfWork(db) as uow:
        uow.register_dirty("user:1", "???")
        uow.register_new("user:2", "duplicado")
except KeyError:
    print(db["user:1"])  # => Ana Paula
```

Em um banco real, o "rascunho" é a transação: `BEGIN`, `COMMIT`, `ROLLBACK`.

## No Rails

```ruby
ActiveRecord::Base.transaction do
  user = User.create!(user_params)
  user.create_profile!(profile_params)
  AuditLog.create!(action: "UserCreated", record: user)
end
```

Use os métodos com `!`. O `create` sem `!` devolve o objeto inválido, não levanta erro, e a transação confirma o resto.

## Benefícios

- Atomicidade e um ponto único de gravação.
- Menos idas ao banco: as escritas saem agrupadas.
- A regra de negócio fica livre de `save` espalhado. Combina com [Repository](../../../architectural-patterns/repository-pattern/repository-pattern.md).

## Armadilhas

- **Transação longa** segura bloqueios. Não chame API externa dentro dela.
- Ela cobre **um banco**. Entre serviços, use Saga ou *outbox*: veja [arquitetura orientada a eventos](../../../architectural-patterns/event-driven-architecture/event-driven-architecture.md).
- Embrulhar o `DbContext` em outra Unit of Work costuma ser camada repetida.

## Referências

- [Unit of Work (Martin Fowler)](https://martinfowler.com/eaaCatalog/unitOfWork.html)
- [SQLAlchemy: Session](https://docs.sqlalchemy.org/en/20/orm/session_basics.html)
- [Rails: transações](https://api.rubyonrails.org/classes/ActiveRecord/Transactions/ClassMethods.html)
