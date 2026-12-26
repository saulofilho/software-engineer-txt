# Queue (Fila)

O primeiro a entrar é o primeiro a sair (**FIFO**), como uma fila de banco. Entra por um lado, sai pelo outro.

| Operação | Ruby | Python | Custo |
| --- | --- | --- | --- |
| Entrar | `push` | `deque.append` | O(1) |
| Sair | `shift` | `deque.popleft` | O(1) |
| Ver o próximo | `first` | `d[0]` | O(1) |

## Quando usar

- Atender na ordem de chegada: impressão, tarefas, requisições.
- **Busca em largura (BFS)**: menor caminho em grafo sem pesos.
- Ligar quem produz a quem consome em ritmos diferentes. Entre processos, isso vira [mensageria](../../queues/queues.md).

## Exemplo: menor caminho com BFS

A fila garante que tudo a distância 1 é visto antes de qualquer coisa a distância 2. Por isso a primeira chegada ao destino já é a mais curta.

```python run
from collections import deque

def shortest_path(graph, start, goal):
    queue = deque([[start]])
    seen = {start}
    while queue:
        path = queue.popleft()
        if path[-1] == goal:
            return path
        for nxt in graph.get(path[-1], []):
            if nxt not in seen:
                seen.add(nxt)      # marca ao enfileirar, não ao desenfileirar
                queue.append(path + [nxt])
    return None

metro = {"Sé": ["Luz", "Brás"], "Luz": ["Barra Funda"], "Brás": ["Tatuapé"], "Barra Funda": ["Lapa"]}
print(shortest_path(metro, "Sé", "Lapa"))  # => ['Sé', 'Luz', 'Barra Funda', 'Lapa']
```

## Fila entre threads

`Queue` do Ruby é segura entre threads e **bloqueia** o consumidor quando está vazia. `SizedQueue` também bloqueia o produtor quando está cheia: é *backpressure*, que impede a memória de crescer sem limite.

```ruby run
queue = SizedQueue.new(2)
producer = Thread.new do
  5.times { |i| queue << i }
  queue.close # avisa que acabou
end

total = 0
while (item = queue.pop) # nil quando fechada e vazia
  total += item
end
producer.join
p total # => 10
```

## Variações

- **[Deque](../deque/deque.md):** entra e sai pelas duas pontas.
- **Fila de prioridade:** sai o mais importante, não o mais antigo. Feita com [heap](../../algorithms/heaps.md).
- **Fila circular (ring buffer):** tamanho fixo; ao encher, sobrescreve o mais velho. Usada em áudio e logs.

## Armadilhas

- `list.pop(0)` em Python é O(n), porque desloca todos. Use `collections.deque`.
- Fila sem limite esconde o problema: o consumidor lento só aparece quando a memória acaba.

## Referências

- [Ruby: Thread::Queue](https://docs.ruby-lang.org/en/3.4/Thread/Queue.html)
- [Python: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque)
