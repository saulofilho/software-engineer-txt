# Heaps

Árvore binária **completa** em que todo pai vem antes dos filhos segundo uma ordem. Serve para uma pergunta só, e a responde muito bem: *qual é o próximo mais importante?*

- **Min-heap:** o pai é menor ou igual aos filhos. O menor está na raiz.
- **Max-heap:** o pai é maior ou igual aos filhos. O maior está na raiz.

```text
       2
     /   \
    4     5
   / \   /
 10   8 15
```

Os irmãos **não** têm ordem entre si, então um heap não é uma lista ordenada.

## Guardado em um array

Por ser completa, a árvore não precisa de ponteiros. O exemplo acima é `[2, 4, 5, 10, 8, 15]`:

- Pai de i: `(i - 1) / 2`, arredondado para baixo
- Filho esquerdo: `2i + 1`
- Filho direito: `2i + 2`

| Operação | Custo |
| --- | --- |
| Ver a raiz | O(1) |
| Inserir | O(log n) |
| Remover a raiz | O(log n) |
| Construir de um array (*heapify*) | O(n) |
| Buscar um valor qualquer | O(n) |

Construir é O(n), e não O(n log n), porque metade dos nós são folhas e não se movem.

## Exemplo: min-heap

```ruby run
class MinHeap
  def initialize = @items = []

  def push(value)
    @items << value
    i = @items.size - 1
    while i.positive? && @items[i] < @items[parent = (i - 1) / 2]
      swap(i, parent)
      i = parent
    end
    self
  end

  def pop
    return if @items.empty?

    swap(0, @items.size - 1) # o último vai para a raiz e depois desce
    top = @items.pop
    sift_down(0)
    top
  end

  private

  def swap(a, b) = (@items[a], @items[b] = @items[b], @items[a])

  def sift_down(i)
    loop do
      child = [2 * i + 1, 2 * i + 2].select { |c| c < @items.size }.min_by { |c| @items[c] }
      break if child.nil? || @items[i] <= @items[child]

      swap(i, child)
      i = child
    end
  end
end

heap = [8, 2, 15, 4, 10].reduce(MinHeap.new) { |h, v| h.push(v) }
p Array.new(5) { heap.pop } # => [2, 4, 8, 10, 15]
```

Retirar tudo, um a um, devolve ordenado: é o **heapsort**.

## Exemplo: os K maiores

Contraintuitivo: para os K **maiores**, use um **min**-heap de tamanho K. A raiz é o pior dos escolhidos, o primeiro a sair. Custa O(n log k) e só guarda K itens, então funciona com fluxos enormes.

```python run
import heapq

def top_k(numbers, k):
    heap = []
    for n in numbers:
        if len(heap) < k:
            heapq.heappush(heap, n)
        elif n > heap[0]:
            heapq.heapreplace(heap, n)
    return sorted(heap, reverse=True)

print(top_k([5, 1, 9, 3, 7, 8], 3))  # => [9, 8, 7]
```

## Aplicações

- Fila de prioridade e agendamento de tarefas
- Algoritmo de Dijkstra (caminho mais curto)
- Juntar K listas ordenadas
- Mediana de um fluxo, com um max-heap e um min-heap

## Armadilhas

- `heapq` do Python é só min-heap. Para max, insira o valor negativo. (A versão 3.14 trouxe `heappush_max` e companhia.)
- Empate com tuplas: `(prioridade, objeto)` compara os objetos. Ponha um contador no meio.
- Mudar a prioridade de um item já inserido exige saber onde ele está. O comum é inserir de novo e ignorar o antigo ao retirar.

## Referências

- [Python: heapq](https://docs.python.org/3/library/heapq.html)
- [VisuAlgo: heap animado](https://visualgo.net/en/heap)
