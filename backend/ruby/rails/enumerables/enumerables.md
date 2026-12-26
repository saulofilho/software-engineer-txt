# Enumerable e iteradores em Ruby

`Enumerable` dá mais de 60 métodos a qualquer classe que defina `each`. Dominar uns quinze deles elimina a maioria dos laços manuais.

## Qual usar

| Quero | Método |
| --- | --- |
| Transformar cada item | `map` |
| Filtrar | `select` / `reject` |
| Filtrar **e** transformar | `filter_map` |
| Um só | `find` |
| Reduzir a um valor | `sum`, `reduce` |
| Agrupar | `group_by`, `partition`, `tally` |
| Virar hash | `to_h { }`, `index_by` (Rails) |
| Montar um objeto aos poucos | `each_with_object` |
| Em lotes / vizinhos | `each_slice(n)` / `each_cons(n)` |
| Cortar quando algo muda | `chunk_while`, `slice_when` |
| Todos? algum? nenhum? | `all?`, `any?`, `none?` |

## Exemplo

```ruby run
Venda = Struct.new(:vendedor, :valor)
vendas = [Venda.new("ana", 100), Venda.new("bia", 50), Venda.new("ana", 30)]

p vendas.group_by(&:vendedor).transform_values { |v| v.sum(&:valor) } # => {"ana"=>130, "bia"=>50}
p vendas.map(&:vendedor).tally                                       # => {"ana"=>2, "bia"=>1}
p vendas.filter_map { |v| v.valor if v.valor > 40 }                  # => [100, 50]
p [1, 2, 3, 7, 8, 12].slice_when { |a, b| b != a + 1 }.to_a          # => [[1, 2, 3], [7, 8], [12]]
```

## Iterador externo

`each` empurra os itens (interno). Um `Enumerator` deixa você **puxar** quando quiser (externo), e aceita sequências infinitas.

```ruby run
fib = Enumerator.new do |saida|
  a, b = 0, 1
  loop do
    saida << a
    a, b = b, a + b
  end
end

p fib.take(8)                                  # => [0, 1, 1, 2, 3, 5, 8, 13]
p fib.lazy.select(&:even?).first(4)            # => [0, 2, 8, 34]
```

Sem `lazy`, o `select` nunca terminaria: tentaria percorrer a sequência toda antes do `first`.

## No Rails: memória ou banco?

```ruby
User.all.select { |u| u.active? }   # traz a tabela inteira para a memória
User.where(active: true)            # o banco filtra
User.find_each { |u| ... }          # lotes de 1000, memória constante
user.posts.size                     # usa o que já carregou; count sempre consulta
```

## Armadilhas

- `reduce` com hash: o bloco precisa **devolver** o acumulador. `each_with_object` evita o esquecimento.
- `each` devolve a coleção original, não o resultado do bloco.
- `map` só por efeito colateral desperdiça um array: use `each`.

## Arquivos

[enumerables.rb](enumerables.rb) · [iterators.rb](../iterators/iterators.rb)

## Referências

- [Ruby: Enumerable](https://docs.ruby-lang.org/en/3.4/Enumerable.html)
- [Ruby: Enumerator::Lazy](https://docs.ruby-lang.org/en/3.4/Enumerator/Lazy.html)
- [O padrão Iterator](../../../../design-patterns-ou-padroes-de-projeto/behavioral-patterns/iterator/iterator.md)
