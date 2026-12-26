# Binary Tree (Árvore Binária)

[Árvore](../../data-structures/tree/tree.md) em que cada nó tem no máximo dois filhos. Sozinha não garante velocidade; o ganho vem de uma regra extra. A mais conhecida é a **árvore de busca binária (BST)**: tudo à esquerda é menor que o nó, tudo à direita é maior.

| Operação na BST | Balanceada | Degenerada |
| --- | --- | --- |
| Buscar, inserir, remover | O(log n) | O(n) |
| Listar em ordem | O(n) | O(n) |

## Formatos

- **Cheia:** todo nó tem 0 ou 2 filhos.
- **Completa:** níveis cheios, exceto o último, preenchido da esquerda. É a do [heap](../heaps.md).
- **Perfeita:** todas as folhas no mesmo nível, com 2^(h+1) − 1 nós.
- **Balanceada:** em cada nó, as alturas dos lados diferem pouco.

## Exemplo: BST

```ruby run
class BST
  Node = Struct.new(:value, :left, :right)

  def insert(value)
    @root = insert_at(@root, value)
    self
  end

  def to_a(node = @root) = node ? to_a(node.left) + [node.value] + to_a(node.right) : []

  def height(node = @root) = node ? 1 + [height(node.left), height(node.right)].max : 0

  private

  def insert_at(node, value)
    return Node.new(value) if node.nil?

    if value < node.value then node.left = insert_at(node.left, value)
    elsif value > node.value then node.right = insert_at(node.right, value)
    end
    node
  end
end

misturada = [5, 2, 8, 1, 3].reduce(BST.new) { |t, v| t.insert(v) }
ordenada  = [1, 2, 3, 5, 8].reduce(BST.new) { |t, v| t.insert(v) }

p misturada.to_a    # => [1, 2, 3, 5, 8]
p misturada.height  # => 3
p ordenada.height   # => 5
```

Os mesmos cinco valores, em outra ordem, deram altura 5: a árvore virou uma lista. É o problema que AVL e rubro-negra resolvem com rotações.

## Exemplo: a árvore é uma BST válida?

O erro clássico é comparar só com os filhos diretos. Cada nó precisa respeitar os limites de **todos** os ancestrais.

```python run
def is_bst(node, low=float("-inf"), high=float("inf")):
    if node is None:
        return True
    value, left, right = node
    return low < value < high and is_bst(left, low, value) and is_bst(right, value, high)

boa  = (5, (2, None, None), (8, (6, None, None), None))
ruim = (5, (2, None, None), (8, (4, None, None), None))  # 4 está à direita de 5
print(is_bst(boa))   # => True
print(is_bst(ruim))  # => False
```

## Remoção

1. **Folha:** apague.
2. **Um filho:** o filho ocupa o lugar.
3. **Dois filhos:** troque pelo menor valor da subárvore direita (sucessor) e remova-o de lá.

## Na prática

Raramente se escreve uma. Use `TreeMap` (Java), `std::map` (C++), `SortedDictionary` (C#). Ruby e Python não trazem uma na biblioteca padrão; costuma bastar um array ordenado com [busca binária](../binary-search/binary-search.md).

## Referências

- [VisuAlgo: BST e AVL animadas](https://visualgo.net/en/bst)
- [Java: TreeMap](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/TreeMap.html)
