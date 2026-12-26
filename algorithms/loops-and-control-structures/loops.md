# Loops e Estruturas de Controle

Decidem **o que** roda e **quantas vezes**. São três ideias: sequência, seleção (`if`, `case`) e repetição (`while`, `for`, iteradores).

## Repetição em Ruby

| Forma | Use quando |
| --- | --- |
| `each`, `map`, `select` | há uma coleção (o normal em Ruby) |
| `n.times`, `1.upto(n)`, `step` | há uma contagem |
| `while` / `until` | a condição de parada não é a coleção |
| `loop do` | só se sabe a hora de parar no meio |

`for` existe, mas quase não se usa: a variável dele vaza para fora do laço.

```ruby run
# while: até a condição deixar de valer
n, passos = 6, 0
while n != 1
  n = n.even? ? n / 2 : 3 * n + 1
  passos += 1
end
p passos # => 8

# loop + break com valor
achado = loop.with_index { |_, i| break i if i * i > 50 }
p achado # => 8

p 0.step(10, 5).to_a # => [0, 5, 10]
```

## Controlar o laço

- `break` sai do laço (e pode devolver um valor).
- `next` pula para a próxima volta. É o `continue` de outras linguagens.
- `return` sai do **método** inteiro.

```ruby run
pares = []
(1..10).each do |i|
  next if i.odd?
  break if i > 6

  pares << i
end
p pares # => [2, 4, 6]
```

## Seleção

`case` compara com `===`, por isso aceita faixas, classes e regex. `case/in` casa a **forma** dos dados.

```ruby run
def faixa(idade)
  case idade
  when 0..12  then "criança"
  when 13..17 then "adolescente"
  else "adulto"
  end
end
puts faixa(15) # => adolescente

resposta = { status: "ok", user: { nome: "Ana", papeis: ["admin"] } }
case resposta
in { status: "ok", user: { nome:, papeis: [*, "admin", *] } }
  puts "#{nome} é admin" # => Ana é admin
end
```

Prefira **cláusulas de guarda** a `if` aninhado:

```ruby
def processar(pedido)
  return :vazio if pedido.itens.empty?
  return :sem_estoque unless pedido.disponivel?

  pedido.cobrar
end
```

## Custo

Laço dentro de laço costuma ser O(n²), mas nem sempre: se o índice de dentro só avança (dois ponteiros, [pilha monotônica](../../data-structures/stack/stack.md)), o total é O(n). Conte quantas vezes o corpo roda no **total**. Veja [Big O](../big-o-notation/big-o.md).

## Armadilhas

- **Um a mais ou a menos:** `0..n` inclui o n; `0...n` não.
- **Laço infinito:** nada no corpo muda a condição.
- **Consulta ao banco dentro do laço:** é o N+1. Busque tudo antes.
- Em Ruby só `nil` e `false` são falsos: `0` e `""` são verdadeiros.

## Referências

- [Ruby: expressões de controle](https://docs.ruby-lang.org/en/3.4/syntax/control_expressions_rdoc.html)
- [Ruby: pattern matching](https://docs.ruby-lang.org/en/3.4/syntax/pattern_matching_rdoc.html)
