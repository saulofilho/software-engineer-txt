# Memento

Salva e restaura o estado de um objeto **sem expor o que há dentro dele**.

**Você já usa:** ponto de salvamento em jogos, `SAVEPOINT` no SQL, snapshots de VM.

## Papéis

- **Originator:** o dono do estado. Só ele cria e lê o memento.
- **Memento:** a foto, imutável.
- **Caretaker:** guarda as fotos, sem olhar o conteúdo.

## Exemplo

```ruby run
class Jogo
  def initialize = (@fase, @itens = 1, [])

  def avancar(item)
    @fase += 1
    @itens << item
    self
  end

  # A cópia é profunda: sem o dup, a foto mudaria junto com o jogo.
  def salvar = { fase: @fase, itens: @itens.dup.freeze }.freeze

  def restaurar(foto)
    @fase = foto[:fase]
    @itens = foto[:itens].dup
  end

  def to_s = "fase #{@fase}, #{@itens.join("+")}"
end

jogo = Jogo.new.avancar("espada")
saves = [jogo.salvar]
jogo.avancar("escudo")
puts jogo # => fase 3, espada+escudo
jogo.restaurar(saves.pop)
puts jogo # => fase 2, espada
```

## Quando usar

- Desfazer quando a operação inversa é difícil de escrever (filtro de imagem, por exemplo).
- Tentar algo e voltar atrás em caso de erro.

## Armadilhas

- **Cópia rasa:** objetos internos compartilhados fazem a foto mudar sozinha. É o erro número um.
- **Memória:** guardar o estado inteiro a cada tecla pesa. Limite a quantidade ou guarde só diferenças.
- Fotos salvas em disco precisam de versão: a classe vai mudar.

**Parentes:** [Command](../command/command.md) desfaz com a operação inversa (leve, mais trabalho); Memento restaura o estado (simples, mais memória).

## Referências

- [Refactoring Guru: Memento](https://refactoring.guru/design-patterns/memento)
- [PostgreSQL: SAVEPOINT](https://www.postgresql.org/docs/current/sql-savepoint.html)
