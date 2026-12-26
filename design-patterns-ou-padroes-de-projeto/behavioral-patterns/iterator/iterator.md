# Iterator

Percorre uma coleção **sem expor como ela é guardada**. Quem usa só pede o próximo.

**Você já usa:** `each` e `Enumerable` (Ruby), `for ... in` e geradores (Python), `for...of` (JavaScript), `IEnumerable` (C#).

## Problema

Quem quer listar os itens precisa saber se por dentro há um array, uma árvore ou uma API paginada.

## Exemplo: defina `each`, ganhe o resto

```ruby run
class Playlist
  include Enumerable

  def initialize(*faixas) = @faixas = faixas

  def each(&bloco)
    return to_enum(:each) unless bloco # sem bloco, devolve um Enumerator

    @faixas.each(&bloco)
    self
  end
end

lista = Playlist.new("Aquarela", "Construção", "Domingo no Parque")
p lista.map(&:size)            # => [8, 10, 17]
p lista.include?("Construção") # => true

it = lista.each
p it.next # => "Aquarela"
p it.next # => "Construção"
```

## Exemplo: paginação que parece uma lista só

O gerador busca a página seguinte **apenas se** alguém pedir mais itens.

```python run
paginas = {1: ["a", "b"], 2: ["c", "d"], 3: []}
buscas = []

def buscar(pagina):
    buscas.append(pagina)
    return paginas[pagina]

def todos():
    pagina = 1
    while itens := buscar(pagina):
        yield from itens
        pagina += 1

primeiro_c = next(x for x in todos() if x == "c")
print(primeiro_c, buscas)  # => c [1, 2]
```

A página 3 nunca foi buscada.

## Armadilhas

- Alterar a coleção durante a iteração pula itens ou levanta erro.
- Gerador do Python se consome **uma vez**.
- `lazy` (Ruby) evita criar arrays intermediários, mas é mais lento para coleções pequenas.

**Parentes:** [Composite](../../structural-patterns/composite/composite.md) costuma ser percorrido por um iterator; [Visitor](../visitor/visitor.md) executa operações diferentes no caminho.

## Referências

- [Refactoring Guru: Iterator](https://refactoring.guru/design-patterns/iterator)
- [Ruby: Enumerable](https://docs.ruby-lang.org/en/3.4/Enumerable.html)
