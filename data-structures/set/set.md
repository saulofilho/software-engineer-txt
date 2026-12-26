# Set (Conjunto)

Coleção **sem repetição** e sem posição. Responde "isto já apareceu?" em O(1) médio, porque por dentro é uma [hash table](../hash/hash.md) que só guarda chaves.

| Operação | Ruby | Python | Custo médio |
| --- | --- | --- | --- |
| Pertence? | `include?` | `in` | O(1) |
| Adicionar | `add` / `<<` | `add` | O(1) |
| União | `a \| b` | `a \| b` | O(n + m) |
| Interseção | `a & b` | `a & b` | O(min(n, m)) |
| Diferença | `a - b` | `a - b` | O(n) |

## Quando usar

- Remover duplicados e lembrar o que já foi visitado.
- Comparar grupos: permissões que faltam, tags em comum, ids novos.

**Fique com [array](../array/array.md)** se a ordem ou as repetições importam, ou se a coleção é minúscula.

## Exemplo: permissões

```ruby run
require "set"

exigidas = Set["ler", "editar", "publicar"]
usuario  = Set["ler", "editar", "comentar"]

p exigidas.subset?(usuario)        # => false
p (exigidas - usuario).to_a        # => ["publicar"]
p (exigidas & usuario).to_a        # => ["ler", "editar"]
```

`Set#add?` devolve `nil` se o item já estava lá, o que resolve "achar o primeiro repetido" em uma linha:

```ruby run
require "set"

vistos = Set.new
p [3, 1, 4, 1, 5].find { |n| !vistos.add?(n) } # => 1
```

## Exemplo: por que trocar o array

```python run
import timeit

n = 20_000
lista, conjunto = list(range(n)), set(range(n))
t_lista = timeit.timeit(lambda: n - 1 in lista, number=200)
t_set = timeit.timeit(lambda: n - 1 in conjunto, number=200)
print(t_lista > t_set * 10)  # => True
```

O `include?` dentro de um laço é um O(n²) comum e fácil de esconder. Converter para set antes do laço resolve.

## Armadilhas

- Os elementos seguem a regra das chaves de hash: precisam de igualdade e hash coerentes, e não devem mudar depois de inseridos.
- Em Python, `{}` é um **dict** vazio. O set vazio é `set()`.
- Para volumes enormes, com erro tolerável, um **Bloom filter** usa muito menos memória. Veja [algoritmos para system design](../../algorithms/algorithms.md).

## Referências

- [Ruby: Set](https://docs.ruby-lang.org/en/3.4/Set.html)
- [Python: tipos set](https://docs.python.org/3/library/stdtypes.html#set-types-set-frozenset)
