# Deque

*Double-ended queue*: fila em que se entra e sai pelas **duas pontas** em O(1). Serve como [pilha](../stack/stack.md) e como [fila](../queue/queue.md) ao mesmo tempo. Lê-se "deck".

| Operação | Ruby (Array) | Python (`deque`) | Java (`ArrayDeque`) |
| --- | --- | --- | --- |
| Entrar no fim | `push` | `append` | `addLast` |
| Entrar no início | `unshift` | `appendleft` | `addFirst` |
| Sair do fim | `pop` | `pop` | `pollLast` |
| Sair do início | `shift` | `popleft` | `pollFirst` |

O preço: acessar o meio de um `deque` do Python é O(n). Se você indexa muito, fique com a lista.

## Quando usar

- Janela deslizante que precisa do máximo ou mínimo.
- Histórico com tamanho máximo.
- *Work stealing*: cada worker tira do seu fim; um worker ocioso rouba do início da fila alheia.

## Exemplo: máximo de cada janela

A deque guarda índices em ordem decrescente de valor. O primeiro é sempre o máximo. Um valor menor que o recém-chegado nunca mais será máximo, então sai. Total: O(n).

```python run
from collections import deque

def window_max(nums, k):
    out, dq = [], deque()
    for i, n in enumerate(nums):
        while dq and nums[dq[-1]] <= n:
            dq.pop()               # nunca mais será o máximo
        dq.append(i)
        if dq[0] <= i - k:
            dq.popleft()           # saiu da janela
        if i >= k - 1:
            out.append(nums[dq[0]])
    return out

print(window_max([1, 3, -1, -3, 5, 3, 6, 7], 3))  # => [3, 3, 5, 5, 6, 7]
```

## Exemplo: últimos N eventos

```python run
from collections import deque

historico = deque(maxlen=3)
for pagina in ["home", "busca", "produto", "carrinho"]:
    historico.append(pagina)   # ao encher, descarta do outro lado
print(list(historico))  # => ['busca', 'produto', 'carrinho']
```

## Referências

- [Python: collections.deque](https://docs.python.org/3/library/collections.html#collections.deque)
- [Java: ArrayDeque](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/ArrayDeque.html)
