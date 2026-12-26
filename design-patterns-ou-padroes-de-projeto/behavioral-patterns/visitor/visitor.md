# Visitor

Separa a **operação** da **estrutura de objetos**. Para uma operação nova, você escreve um visitante, sem tocar nas classes visitadas.

**Você já usa:** RuboCop, ESLint e Babel: todos visitam a árvore sintática do código.

## O dilema

| | Adicionar tipo | Adicionar operação |
| --- | --- | --- |
| [Polimorfismo](../../../object-oriented-programming/polymorphism/polymorphism.md) | fácil: uma classe | difícil: mexe em todas |
| Visitor | difícil: mexe em todos os visitantes | fácil: um visitante |

Use Visitor quando os **tipos são estáveis** e as operações crescem.

## Exemplo: expressões

```ruby run
Num  = Struct.new(:valor) { def accept(v) = v.visit_num(self) }
Soma = Struct.new(:esq, :dir) { def accept(v) = v.visit_soma(self) }
Mult = Struct.new(:esq, :dir) { def accept(v) = v.visit_mult(self) }

class Calcular
  def visit_num(n) = n.valor
  def visit_soma(s) = s.esq.accept(self) + s.dir.accept(self)
  def visit_mult(m) = m.esq.accept(self) * m.dir.accept(self)
end

class Imprimir
  def visit_num(n) = n.valor.to_s
  def visit_soma(s) = "(#{s.esq.accept(self)} + #{s.dir.accept(self)})"
  def visit_mult(m) = "#{m.esq.accept(self)} * #{m.dir.accept(self)}"
end

expr = Mult.new(Num.new(2), Soma.new(Num.new(3), Num.new(4)))
puts expr.accept(Imprimir.new) # => 2 * (3 + 4)
puts expr.accept(Calcular.new) # => 14
```

O `accept` existe para o objeto dizer seu próprio tipo. Chama-se **double dispatch**: o método escolhido depende do nó *e* do visitante.

## Alternativa: pattern matching

Em linguagens que têm, costuma ser mais curto e dispensa o `accept`:

```ruby run
Num  = Struct.new(:valor)
Soma = Struct.new(:esq, :dir)

def calcular(no)
  case no
  in Num[valor] then valor
  in Soma[esq, dir] then calcular(esq) + calcular(dir)
  end
end

p calcular(Soma.new(Num.new(3), Num.new(4))) # => 7
```

## Armadilhas

- Um tipo novo quebra todos os visitantes (o que às vezes é bom: o compilador lista o que falta).
- O visitante pode precisar de dados internos, forçando a expô-los.

**Parentes:** visita bem um [Composite](../../structural-patterns/composite/composite.md).

## Referências

- [Refactoring Guru: Visitor](https://refactoring.guru/design-patterns/visitor)
- [Babel Plugin Handbook](https://github.com/jamiebuilds/babel-handbook/blob/master/translations/en/plugin-handbook.md)
