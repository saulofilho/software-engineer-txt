# Memoization

Guardar o resultado de uma função para cada entrada e devolvê-lo direto da próxima vez. Troca memória por tempo. É um cache, só que dentro da função.

Só funciona em função **pura**: mesma entrada, mesma saída, sem efeito colateral.

## Exemplo

```ruby run
def fibonacci(n, memo = {})
  return n if n <= 1

  memo[n] ||= fibonacci(n - 1, memo) + fibonacci(n - 2, memo)
end

p fibonacci(10) # => 55
p fibonacci(90) # => 2880067194370816120
```

Sem memória, `fibonacci(90)` levaria anos: o custo cai de exponencial para O(n).

## Em Ruby

```ruby run
# Um hash com bloco memoriza sozinho.
fib = Hash.new { |h, n| h[n] = n < 2 ? n : h[n - 1] + h[n - 2] }
p fib[50] # => 12586269025

class Relatorio
  attr_reader :consultas

  def initialize = @consultas = 0

  # `||=` recalcula se o resultado for nil ou false.
  def ruim = @ruim ||= buscar

  # Forma segura para qualquer resultado.
  def bom
    return @bom if defined?(@bom)

    @bom = buscar
  end

  private

  def buscar
    @consultas += 1
    nil
  end
end

r = Relatorio.new
3.times { r.ruim }
p r.consultas # => 3
3.times { r.bom }
p r.consultas # => 4
```

## Em Python

```python run
from functools import lru_cache

@lru_cache(maxsize=1000)
def grid_paths(rows, cols):
    if rows == 1 or cols == 1:
        return 1
    return grid_paths(rows - 1, cols) + grid_paths(rows, cols - 1)

print(grid_paths(18, 18))               # => 2333606220
print(grid_paths.cache_info().misses)   # => 323
```

São 323 cálculos (18 × 18, menos a célula final, que nunca é pedida) no lugar de bilhões.

## Memoização ou programação dinâmica?

| | Memoização (*top-down*) | Tabela (*bottom-up*) |
| --- | --- | --- |
| Forma | recursiva + cache | laço que preenche do menor ao maior |
| Calcula | só o necessário | todos os subproblemas |
| Risco | estourar a pilha | acertar a ordem de preenchimento |

## Armadilhas

- **Memória sem fim:** um cache que nunca descarta vaza. Use limite (LRU).
- **Dado velho:** memoizar algo que lê banco ou relógio congela a primeira resposta.
- **Esquecer um parâmetro na chave** devolve o resultado de outra entrada.
- `@lru_cache` em **método** mantém o `self` vivo na memória.

## Referências

- [Python: functools.lru_cache](https://docs.python.org/3/library/functools.html#functools.lru_cache)
- [Recursão](../recursion.md)
