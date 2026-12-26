# Tree (Árvore)

Estrutura hierárquica: um nó **raiz**, e cada nó com zero ou mais **filhos**, sem ciclos. Aparece em sistemas de arquivos, DOM, menus, comentários aninhados e índices de banco.

## Vocabulário

- **Folha:** nó sem filhos.
- **Profundidade:** distância da raiz até o nó.
- **Altura:** distância do nó até a folha mais distante.
- **Balanceada:** altura proporcional a log n. É o que garante operações rápidas.

## Tipos

| Tipo | Regra | Uso |
| --- | --- | --- |
| [Binária](../../algorithms/binary-tree/binary-tree.md) | até 2 filhos | base das outras |
| Busca binária (BST) | esquerda < nó < direita | conjunto ordenado |
| AVL / rubro-negra | BST que se rebalanceia | `TreeMap` do Java, `std::map` do C++ |
| B-tree / B+tree | muitos filhos por nó | índices de [PostgreSQL](../../database/postgres/postgres.md) e MySQL |
| [Heap](../../algorithms/heaps.md) | pai ≤ filhos (min) | fila de prioridade |
| Trie | um caractere por aresta | autocompletar, rotas |

Bancos usam B-tree porque cada nó ocupa uma página de disco com centenas de chaves: com 3 ou 4 leituras se chega a um registro entre milhões.

## Percursos

```text
        F
      /   \
     B     G
    / \     \
   A   D     I
```

| Percurso | Ordem | Serve para |
| --- | --- | --- |
| Pré-ordem | F B A D G I | copiar, serializar |
| Em ordem | A B D F G I | listar uma BST ordenada |
| Pós-ordem | A D B I G F | apagar, somar tamanhos de pastas |
| Em largura | F B G A D I | nível a nível |

## Exemplo: árvore de pastas

Tamanho de pasta é pós-ordem: primeiro os filhos, depois o pai.

```ruby run
Node = Struct.new(:name, :size, :children) do
  def total = size + children.sum(&:total)

  def paths(prefix = "")
    full = "#{prefix}/#{name}"
    [full] + children.flat_map { |c| c.paths(full) }
  end
end

img  = Node.new("img", 300, [])
css  = Node.new("css", 20, [])
site = Node.new("site", 5, [img, css])

p site.total  # => 325
p site.paths  # => ["/site", "/site/img", "/site/css"]
```

## Árvore em banco relacional

| Modelo | Ler subárvore | Mover nó |
| --- | --- | --- |
| `parent_id` (lista de adjacência) | `WITH RECURSIVE` | muda 1 linha |
| Caminho (`1/4/9`) | `LIKE '1/4/%'` | reescreve os descendentes |
| Tabela de fechamento | um `JOIN` | muda muitas linhas |

Comece por `parent_id`: é o mais simples e os bancos atuais têm consulta recursiva.

## Armadilhas

- BST sem rebalanceamento, recebendo dados já ordenados, vira lista encadeada: O(n).
- Recursão em árvore muito funda estoura a [pilha](../stack/stack.md). Use uma pilha explícita.
- N+1: buscar filhos nó a nó no banco.

## Referências

- [VisuAlgo: árvore de busca binária](https://visualgo.net/en/bst)
- [PostgreSQL: consultas recursivas](https://www.postgresql.org/docs/current/queries-with.html)
- [Use The Index, Luke: anatomia de um índice](https://use-the-index-luke.com/sql/anatomy)
