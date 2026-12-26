# Flyweight

Economiza memória **compartilhando** a parte igual entre muitos objetos.

**Você já usa:** símbolos do Ruby (`:nome` existe uma vez só), *string interning*, inteiros pequenos em cache no CPython.

## Dois tipos de estado

- **Intrínseco:** igual para muitos e imutável. Compartilhado.
- **Extrínseco:** próprio de cada um. Fica fora, passado quando preciso.

Um milhão de árvores em um jogo: a textura e o modelo (intrínseco) existem uma vez por espécie; a posição (extrínseco) existe por árvore.

## Exemplo

```ruby run
Especie = Struct.new(:nome, :textura)

class Especies
  def initialize = @cache = {}
  def obter(nome) = @cache[nome] ||= Especie.new(nome, "textura-#{nome}" * 100).freeze
  def quantas = @cache.size
end

Arvore = Struct.new(:x, :y, :especie)

especies = Especies.new
floresta = Array.new(10_000) { |i| Arvore.new(i, i, especies.obter(%w[ipê pinho][i % 2])) }

p floresta.size                                         # => 10000
p especies.quantas                                      # => 2
p floresta[0].especie.equal?(floresta[2].especie)       # => true
```

## Quando usar

- Muitos objetos (dezenas de milhares ou mais) com dados repetidos.
- A memória é um problema **medido**.

## Armadilhas

- O estado compartilhado precisa ser **imutável**: mudar uma árvore mudaria todas. Daí o `freeze`.
- O cache segura os objetos para sempre. Considere referências fracas (`WeakMap`, `ObjectSpace::WeakMap`).
- Troca memória por código mais difícil e uma busca extra.

Em Ruby, `# frozen_string_literal: true` é um flyweight de textos: literais iguais viram o mesmo objeto.

**Parentes:** [Singleton](../../creational-patterns/singleton/singleton.md) é uma instância por classe; Flyweight, uma por valor. O [Registry](../registry/registry.md) costuma guardar os compartilhados.

## Referências

- [Refactoring Guru: Flyweight](https://refactoring.guru/design-patterns/flyweight)
