# Linear Search (Busca Linear)

Percorre os elementos um por um até encontrar o desejado ou chegar ao fim. É a única opção quando os dados **não estão ordenados** e não há índice.

| Caso | Custo |
| --- | --- |
| Melhor (primeiro item) | O(1) |
| Médio | O(n), cerca de n/2 comparações |
| Pior (último ou ausente) | O(n) |
| Memória | O(1) |

## Exemplo

```ruby run
def busca_linear(lista, alvo)
  lista.each_with_index { |item, i| return i if item == alvo }
  nil
end

p busca_linear([4, 8, 15, 16], 15) # => 2
p busca_linear([4, 8, 15, 16], 23) # => nil
```

Em Ruby, prefira o que já existe: `index`, `find` (primeiro que atende), `include?`, `any?`. Todos param assim que encontram; `select` percorre tudo.

## Quando ela é a escolha certa

- Lista pequena: com poucas dezenas de itens, costuma empatar ou ganhar das alternativas, porque lê memória contígua.
- Uma única busca: ordenar antes custaria mais.
- Condição livre: "primeiro pedido acima de R$ 100 e atrasado".

## Quando deixa de servir

Buscas repetidas na mesma lista. Buscar m itens em n custa O(n·m); montar um [hash](../../data-structures/hash/hash.md) antes baixa para O(n + m).

```ruby run
usuarios = [{ id: 7, nome: "Ana" }, { id: 9, nome: "Bia" }]

# O(n) a cada busca
p usuarios.find { |u| u[:id] == 9 }[:nome] # => "Bia"

# O(n) uma vez, O(1) nas próximas
por_id = usuarios.to_h { |u| [u[:id], u] }
p por_id[9][:nome] # => "Bia"
```

No banco é a mesma história: *sequential scan* é busca linear, e o índice é a [árvore](../../data-structures/tree/tree.md) que a evita.

## Referências

- [Ruby: Enumerable#find](https://docs.ruby-lang.org/en/3.4/Enumerable.html#method-i-find)
- [VisuAlgo: busca em arrays](https://visualgo.net/en/array)
