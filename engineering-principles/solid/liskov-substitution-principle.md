# Liskov Substitution Principle (LSP)

Se um código funciona com a classe-mãe, precisa continuar funcionando com qualquer filha, **sem saber que ela existe**. Formulado por Barbara Liskov em 1987.

Herança não é "é um tipo de" no mundo real: é "pode ser usado no lugar de".

## O exemplo clássico: quadrado e retângulo

```ruby run
class Retangulo
  attr_accessor :largura, :altura

  def initialize(l, a) = (@largura, @altura = l, a)
  def area = largura * altura
end

class Quadrado < Retangulo
  def initialize(lado) = super(lado, lado)
  def largura=(v)
    @largura = @altura = v
  end
  def altura=(v)
    @largura = @altura = v
  end
end

# Escrito para Retangulo: mudar a largura não deveria mexer na altura.
def esticar(r)
  r.largura = 10
  r.altura = 2
  r.area
end

p esticar(Retangulo.new(1, 1)) # => 20
p esticar(Quadrado.new(1))     # => 4
```

Na matemática, quadrado é um retângulo. No código com *setters*, não é. Se os dois forem **imutáveis**, o problema desaparece.

## As regras

Uma subclasse:

- **não exige mais** na entrada (pré-condições);
- **não entrega menos** na saída (pós-condições);
- **mantém as invariantes** da mãe;
- não lança erros que quem chama não espera.

## O pinguim

```ruby run
# Em vez de Ave#fly com o pinguim levantando erro, a capacidade vira um módulo.
module Voa
  def mover = "voando"
end

class Ave
  def mover = "andando"
end

class Pardal < Ave
  include Voa
end

class Pinguim < Ave; end

puts [Pardal.new, Pinguim.new].map(&:mover).join(", ") # => voando, andando
```

## Sinais de violação

- Método herdado que só faz `raise NotImplementedError` ou fica vazio.
- `if objeto.is_a?(FilhaEspecial)` em quem usa a mãe.
- `ReadOnlyList < List`, que quebra em `add`.

A saída mais comum: **composição** no lugar de herança.

## Referências

- [A Behavioral Notion of Subtyping (Liskov e Wing, PDF)](https://www.cs.cmu.edu/~wing/publications/LiskovWing94.pdf)
- [SOLID, visão geral](solid.md)
