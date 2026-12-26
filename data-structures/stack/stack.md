# Stack (Pilha)

O último a entrar é o primeiro a sair (**LIFO**), como uma pilha de pratos. Só o topo é acessível, e é essa restrição que a torna útil: o topo é sempre "a coisa mais recente ainda aberta".

| Operação | Ruby | Custo |
| --- | --- | --- |
| Empilhar | `push` | O(1) amortizado |
| Desempilhar | `pop` | O(1) |
| Ver o topo | `last` | O(1) |

## Quando usar

- **Algo que abre e precisa fechar:** parênteses, tags HTML, blocos.
- **Desfazer:** a última ação é a primeira a ser desfeita.
- **Trocar recursão por laço:** a chamada de funções *é* uma pilha (call stack).
- **Busca em profundidade** em grafos e árvores.

Se a ordem justa for a de chegada, use uma [fila](../queue/queue.md).

## Exemplo: parênteses balanceados

```ruby run
PAIRS = { ")" => "(", "]" => "[", "}" => "{" }.freeze

def balanced?(text)
  stack = []
  text.each_char do |c|
    if PAIRS.value?(c)
      stack.push(c)
    elsif PAIRS.key?(c)
      return false unless stack.pop == PAIRS[c]
    end
  end
  stack.empty? # sobrou algo aberto?
end

p balanced?("{[()]}") # => true
p balanced?("([)]")   # => false
p balanced?("((")     # => false
```

O último caso é o que mais se esquece: sem o `stack.empty?`, `((` passaria.

## Exemplo: pilha monotônica

"Quantos dias até uma temperatura maior?" A pilha guarda os dias ainda sem resposta. Cada índice entra e sai uma vez, então o total é O(n), mesmo com um laço dentro do outro.

```ruby run
def days_until_warmer(temps)
  answer = Array.new(temps.size, 0)
  waiting = []
  temps.each_with_index do |t, i|
    while waiting.any? && temps[waiting.last] < t
      day = waiting.pop
      answer[day] = i - day
    end
    waiting.push(i)
  end
  answer
end

p days_until_warmer([22, 21, 23, 20, 25]) # => [2, 1, 2, 1, 0]
```

## Armadilhas

- `pop` em pilha vazia devolve `nil` em Ruby, mas levanta erro em Python e Java.
- **Stack overflow** é a call stack que encheu: recursão funda demais ou sem caso base.

## Referências

- [Python: listas como pilhas](https://docs.python.org/3/tutorial/datastructures.html#using-lists-as-stacks)
- [Visualização de pilhas e listas (VisuAlgo)](https://visualgo.net/en/list)
