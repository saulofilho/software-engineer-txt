# Recursão

Uma função que chama a si mesma para resolver uma versão **menor** do mesmo problema. Precisa de duas partes:

1. **Caso base:** a resposta imediata, que faz parar.
2. **Passo recursivo:** reduz o problema em direção ao caso base.

## Como executa

Cada chamada espera a próxima terminar, empilhada na [call stack](../data-structures/stack/stack.md):

```text
fatorial(3)
  3 * fatorial(2)
        2 * fatorial(1)
              1 * fatorial(0) → 1     (caso base)
              ← 1
        ← 2
  ← 6
```

```ruby run
def fatorial(n)
  raise ArgumentError, "n negativo" if n.negative?
  return 1 if n.zero?

  n * fatorial(n - 1)
end

p fatorial(5) # => 120
```

Sem a primeira linha, `fatorial(-1)` nunca chega ao zero e termina em `SystemStackError`.

## Fibonacci: quando a recursão sai cara

```ruby run
@chamadas = 0
def fib(n)
  @chamadas += 1
  n <= 1 ? n : fib(n - 1) + fib(n - 2)
end

p fib(20)   # => 6765
p @chamadas # => 21891
```

São 21.891 chamadas para somar 20 termos, porque os mesmos valores são recalculados. A [memoização](memoization/memoization.md) resolve.

## Quando usar

- A **estrutura** é recursiva: árvores, pastas, JSON aninhado.
- Dividir e conquistar: merge sort, quick sort.
- Backtracking: sudoku, permutações, labirintos.

**Prefira um laço** quando ele é igualmente claro, ou quando a profundidade depende do tamanho da entrada.

```ruby run
# Estrutura aninhada de profundidade desconhecida: recursão é o caminho natural.
def achatar(x) = x.is_a?(Array) ? x.flat_map { |y| achatar(y) } : [x]

p achatar([1, [2, [3, [4]]]]) # => [1, 2, 3, 4]
```

## Limites

- Python corta em cerca de 1.000 níveis (`sys.getrecursionlimit()`). Ruby depende do tamanho da pilha; costuma passar de 10 mil.
- *Tail call optimization* transforma recursão de cauda em laço, mas Python e Java não fazem, e em Ruby vem desligada. Não conte com ela.

## Referências

- [Python: getrecursionlimit](https://docs.python.org/3/library/sys.html#sys.getrecursionlimit)
- [VisuAlgo: árvore de recursão](https://visualgo.net/en/recursion)
