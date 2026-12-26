# Binary Search (Busca Binária)

Encontra um valor em uma sequência **ordenada** descartando metade dos candidatos a cada passo. Um milhão de itens se resolve em cerca de 20 comparações; um bilhão, em 30.

| | Tempo | Memória |
| --- | --- | --- |
| Melhor caso | O(1) | O(1) |
| Médio e pior | O(log n) | O(1) iterativa, O(log n) recursiva |

## Passo a passo

Procurando `7` em `[1, 3, 5, 7, 9, 11]`:

| esquerda | direita | meio | valor | decisão |
| --- | --- | --- | --- | --- |
| 0 | 5 | 2 | 5 | 7 é maior: vai para a direita |
| 3 | 5 | 4 | 9 | 7 é menor: vai para a esquerda |
| 3 | 3 | 3 | 7 | achou |

## Exemplo

```ruby run
def busca_binaria(arr, alvo)
  esquerda, direita = 0, arr.length - 1
  while esquerda <= direita
    meio = (esquerda + direita) / 2
    return meio if arr[meio] == alvo

    arr[meio] < alvo ? esquerda = meio + 1 : direita = meio - 1
  end
  nil
end

p busca_binaria([1, 3, 5, 7, 9, 11], 7) # => 3
p busca_binaria([1, 3, 5], 4)           # => nil
```

## A versão mais útil: primeiro que satisfaz

Quase todo uso real é "qual o **primeiro** item em que a condição vira verdadeira?". Basta que as respostas sejam falso, falso, ..., verdadeiro, verdadeiro.

```ruby run
precos = [10, 20, 20, 20, 35]
p precos.bsearch_index { |x| x >= 20 } # => 1
p precos.bsearch_index { |x| x > 20 }  # => 4
```

A diferença entre os dois índices (4 − 1 = 3) é quantas vezes o 20 aparece.

## Busca binária na resposta

A lista nem precisa existir. Se você consegue testar "a capacidade X basta?", e a resposta muda de não para sim uma única vez, faça a busca nos valores possíveis.

```ruby run
# Menor capacidade do navio para entregar tudo, em ordem, em até `dias`.
def capacidade_minima(pesos, dias)
  (pesos.max..pesos.sum).bsearch do |cap|
    usados, carga = 1, 0
    pesos.each do |peso|
      usados, carga = usados + 1, 0 if carga + peso > cap
      carga += peso
    end
    usados <= dias
  end
end

p capacidade_minima([1, 2, 3, 4, 5, 6, 7, 8, 9, 10], 5) # => 15
```

O `git bisect` usa a mesma ideia para achar o commit que quebrou algo.

## Armadilhas

- **Lista fora de ordem:** o resultado é errado, sem aviso.
- **Laço infinito:** atualizar com `esquerda = meio` em vez de `meio + 1`.
- **Overflow:** em Java, C ou C#, `(esq + dir) / 2` pode estourar o inteiro. Use `esq + (dir - esq) / 2`. Ruby e Python não têm esse problema.
- **Ordenar só para buscar uma vez** custa O(n log n). A [busca linear](../linear-search/linear-search.md) sai mais barata.

## Referências

- [Ruby: Array#bsearch](https://docs.ruby-lang.org/en/3.4/Array.html#method-i-bsearch)
- [Python: bisect](https://docs.python.org/3/library/bisect.html)
- [O bug de overflow em buscas binárias (Google Research)](https://research.google/blog/extra-extra-read-all-about-it-nearly-all-binary-searches-and-mergesorts-are-broken/)
