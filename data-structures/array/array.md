# Array

Sequência de elementos em posições contíguas de memória, acessados por índice. Como todos ocupam o mesmo espaço, o endereço de `a[i]` é uma conta (`base + i * tamanho`), por isso o acesso é O(1).

Em Ruby, Python e JavaScript o "array" é **dinâmico**: quando enche, o runtime reserva um bloco maior e copia tudo. Uma inserção isolada pode custar O(n), mas a média ao longo de muitas é O(1) *amortizado*.

| Operação | Custo | Motivo |
| --- | --- | --- |
| Ler ou escrever `a[i]` | O(1) | cálculo do endereço |
| `push` / `pop` no fim | O(1) amortizado | não move ninguém |
| Inserir ou remover no meio | O(n) | desloca os seguintes |
| Buscar um valor | O(n) | olha um por um |
| Buscar em array ordenado | O(log n) | [busca binária](../../algorithms/binary-search/binary-search.md) |

## Quando usar

- Você acessa por posição ou percorre tudo em ordem.
- As inserções acontecem no fim.

**Prefira outra estrutura** se a pergunta principal for "existe?" ([set](../set/set.md)), "qual o valor desta chave?" ([hash](../hash/hash.md)) ou se você remove do início o tempo todo ([deque](../deque/deque.md)).

## Exemplo: janela deslizante

Maior soma de `k` elementos seguidos. Recalcular cada janela custa O(n·k); aproveitar a anterior custa O(n).

```ruby run
def max_window_sum(nums, k)
  sum = nums.first(k).sum
  best = sum
  (k...nums.size).each do |i|
    sum += nums[i] - nums[i - k] # entra um, sai outro
    best = [best, sum].max
  end
  best
end

p max_window_sum([2, 1, 5, 1, 3, 2], 3) # => 9
```

## Métodos do Ruby que mais aparecem

| Grupo | Métodos |
| --- | --- |
| Adicionar | `push` / `<<` (fim), `unshift` (início), `insert(i, x)` |
| Remover | `pop`, `shift`, `delete(x)` (todas as ocorrências), `delete_at(i)`, `compact` (tira `nil`) |
| Consultar | `first`, `last`, `at(i)`, `fetch(i, padrão)`, `dig`, `include?`, `index`, `rindex` |
| Transformar | `map`, `select`, `reject`, `reduce`, `flat_map`, `zip`, `flatten`, `uniq` |
| Ordenar | `sort`, `sort_by`, `reverse`, `min_by`, `max_by` |
| Agrupar | `group_by`, `partition`, `each_slice(n)`, `each_cons(n)`, `tally` |
| Agregar | `sum`, `min`, `max`, `count(x)`, `join(sep)` |

A versão com `!` (`map!`, `sort!`, `uniq!`) altera o próprio array. Cuidado: `uniq!` e `compact!` devolvem `nil` quando nada mudou, então não encadeie chamadas nelas.

```ruby run
notas = [7, 9, 7, 10, 4]
p notas.tally                      # => {7=>2, 9=>1, 10=>1, 4=>1}
p notas.partition { |n| n >= 7 }   # => [[7, 9, 7, 10], [4]]
p notas.each_cons(2).map { |a, b| b - a } # => [2, -2, 3, -6]
p [1, 2, 3].uniq!                  # => nil
```

`split` não é método de Array: é de String, e **devolve** um array (`"a,b".split(",")`).

## Armadilhas

- **Referência compartilhada:** `Array.new(3, [])` repete o *mesmo* array três vezes. Use o bloco.
- **`fetch` ou `[]`:** `a[99]` devolve `nil` em silêncio; `a.fetch(99)` levanta `IndexError`.
- **Alterar durante a iteração** pula elementos. Monte um novo com `reject`.

```ruby run
errado = Array.new(2, [])
errado[0] << 1
p errado # => [[1], [1]]

certo = Array.new(2) { [] }
certo[0] << 1
p certo  # => [[1], []]
```

## Exercícios

1. Encontre dois números que somam `alvo` em O(n). *Dica: [hash](../hash/hash.md).*
2. Rotacione um array `k` posições sem criar outro. *Dica: três inversões.*

## Referências

- [Ruby: Array](https://docs.ruby-lang.org/en/3.4/Array.html)
- [Python: complexidade das operações](https://wiki.python.org/moin/TimeComplexity)
