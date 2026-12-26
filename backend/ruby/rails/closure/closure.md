# Closures em Ruby: blocos, procs e lambdas

Uma **closure** é um trecho de código que carrega consigo as variáveis de onde nasceu, mesmo depois que aquele lugar terminou. Em Ruby há três formas.

```ruby run
def contador
  total = 0
  -> { total += 1 } # guarda a variável, não uma cópia do valor
end

a = contador
b = contador
a.call
a.call
p a.call # => 3
p b.call # => 1
```

`total` continua viva, uma para cada contador.

## Bloco

Código passado a um método com `{ }` ou `do ... end`. Não é um objeto; o método o executa com `yield`.

```ruby run
def medir(nome)
  return "sem bloco" unless block_given?

  resultado = yield
  puts "#{nome}: #{resultado}"
  resultado
end

medir("soma") { 2 + 3 } # => soma: 5
puts medir("vazio")     # => sem bloco
```

`{ }` gruda mais forte que `do ... end`: em `puts [1, 2].map do |x| ... end`, o bloco vai para o `puts`.

## Proc e lambda

Blocos guardados em objeto. `&` converte um no outro.

| | Proc | Lambda |
| --- | --- | --- |
| Criar | `proc { }`, `Proc.new { }` | `->(x) { }`, `lambda { }` |
| Argumentos a mais ou a menos | ignora, completa com `nil` | `ArgumentError` |
| `return` | sai do **método** que a criou | sai só da lambda |

```ruby run
def com_proc
  proc { return "saiu do método" }.call
  "nunca chega aqui"
end

def com_lambda
  -> { return "saiu da lambda" }.call
  "continuou"
end

puts com_proc   # => saiu do método
puts com_lambda # => continuou
p proc { |a, b| [a, b] }.call(1) # => [1, nil]
begin
  ->(a, b) { [a, b] }.call(1)
rescue ArgumentError => e
  puts e.message # => wrong number of arguments (given 1, expected 2)
end
```

Na dúvida, use **lambda**: ela se comporta como um método.

## Usos comuns

```ruby run
p %w[ana bia].map(&:upcase)           # => ["ANA", "BIA"]
p [1, 2, 3].map(&10.method(:+))       # => [11, 12, 13]

dobrar = ->(x) { x * 2 }
somar1 = ->(x) { x + 1 }
p (dobrar >> somar1).call(5)          # => 11
p (dobrar << somar1).call(5)          # => 12

multiplicar = ->(a, b) { a * b }.curry
p [1, 2, 3].map(&multiplicar[10])     # => [10, 20, 30]
```

No Rails: `scope :recentes, -> { where(created_at: 1.week.ago..) }`. A lambda é obrigatória porque a data precisa ser calculada a **cada chamada**, não uma vez na carga da classe.

## Armadilhas

- `return` dentro de um proc guardado: se o método que o criou já terminou, dá `LocalJumpError`.
- Uma closure guardada segura na memória tudo que enxerga.
- Variável do bloco com nome igual a uma de fora: `|x|` cria uma nova, mas `x = 1` no corpo altera a de fora.

## Arquivos desta pasta

[blocks.rb](../blocks/blocks.rb) · [procs.rb](../procs/procs.rb) · [lambdas.rb](../lambdas/lambdas.rb)

## Referências

- [Ruby: Proc](https://docs.ruby-lang.org/en/3.4/Proc.html)
- [Ruby: chamada de métodos e blocos](https://docs.ruby-lang.org/en/3.4/syntax/calling_methods_rdoc.html)
