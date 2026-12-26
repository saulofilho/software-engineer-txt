# Complexidade de Tempo: tabela de consulta

Resumo dos custos mais pedidos. Para entender de onde vêm, leia [Big O](big-o-notation/big-o.md).

## Busca

| Algoritmo | Melhor | Médio | Pior | Exige |
| --- | --- | --- | --- | --- |
| [Linear](linear-search/linear-search.md) | O(1) | O(n) | O(n) | nada |
| [Binária](binary-search/binary-search.md) | O(1) | O(log n) | O(log n) | lista ordenada |
| [Hash](../data-structures/hash/hash.md) | O(1) | O(1) | O(n) | memória extra |

## Ordenação

| Algoritmo | Melhor | Médio | Pior | Memória | Estável |
| --- | --- | --- | --- | --- | --- |
| Bubble Sort | O(n) | O(n²) | O(n²) | O(1) | sim |
| Insertion Sort | O(n) | O(n²) | O(n²) | O(1) | sim |
| Selection Sort | O(n²) | O(n²) | O(n²) | O(1) | não |
| Merge Sort | O(n log n) | O(n log n) | O(n log n) | O(n) | sim |
| Quick Sort | O(n log n) | O(n log n) | O(n²) | O(log n) | não |
| Heap Sort | O(n log n) | O(n log n) | O(n log n) | O(1) | não |
| Counting Sort | O(n + k) | O(n + k) | O(n + k) | O(n + k) | sim |
| Timsort | O(n) | O(n log n) | O(n log n) | O(n) | sim |

- Bubble Sort só chega a O(n) com a versão que para quando não houve troca.
- **Estável** quer dizer que itens empatados mantêm a ordem original. Importa ao ordenar por nome e depois por cidade.
- Timsort é o do Python e do Java (para objetos). O `sort` do Ruby é um quicksort e **não** promete estabilidade.

## Grafos (V vértices, E arestas)

| Algoritmo | Tempo | Resolve |
| --- | --- | --- |
| BFS / DFS | O(V + E) | percorrer; menor caminho sem peso (BFS) |
| Dijkstra com heap | O((V + E) log V) | menor caminho, pesos não negativos |
| Bellman-Ford | O(V · E) | aceita pesos negativos |
| Floyd-Warshall | O(V³) | todos os pares |

## Qual custo cabe no tempo?

Regra prática para cerca de um segundo, em linguagem compilada (divida por 10 a 100 em Ruby ou Python):

| n até | Custo aceitável |
| --- | --- |
| 10 | O(n!) |
| 20 | O(2ⁿ) |
| 500 | O(n³) |
| 5.000 | O(n²) |
| 1.000.000 | O(n log n) |
| 100.000.000 | O(n) |

## Exemplo: contar em vez de cronometrar

Relógio varia; número de comparações, não.

```ruby run
def comparacoes_linear(n) = n

def comparacoes_binaria(n)
  passos = 0
  while n.positive?
    n /= 2
    passos += 1
  end
  passos
end

[100, 1_000_000].each do |n|
  puts "#{comparacoes_linear(n)} x #{comparacoes_binaria(n)}"
end
# => 100 x 7
# => 1000000 x 20
```

## Referências

- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [VisuAlgo: ordenação animada](https://visualgo.net/en/sorting)
