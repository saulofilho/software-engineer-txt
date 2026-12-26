# Open/Closed Principle (OCP)

Um módulo deve ser **aberto para extensão e fechado para modificação**: o comportamento novo entra por código novo, sem reabrir o que já funciona. O termo é de Bertrand Meyer (1988).

## Antes

```ruby
class AreaCalculator
  def calculate(shape)
    if shape.is_a?(Circle) then Math::PI * shape.radius**2
    elsif shape.is_a?(Rectangle) then shape.width * shape.height
    end # triângulo? volte aqui e em todos os outros lugares com is_a?
  end
end
```

## Depois

```ruby run
Circle    = Struct.new(:radius) { def area = (Math::PI * radius**2).round(2) }
Rectangle = Struct.new(:width, :height) { def area = width * height }

def total_area(shapes) = shapes.sum(&:area)

p total_area([Circle.new(1), Rectangle.new(2, 3)]) # => 9.14

# Extensão: nada acima mudou.
Triangle = Struct.new(:base, :height) { def area = base * height / 2.0 }
p total_area([Triangle.new(4, 3), Rectangle.new(2, 3)]) # => 12.0
```

## Outras formas de estender

- **[Strategy](../../design-patterns-ou-padroes-de-projeto/behavioral-patterns/stategy/strategy.md):** injeta o algoritmo.
- **[Decorator](../../design-patterns-ou-padroes-de-projeto/structural-patterns/decorator/decorator.md):** embrulha o comportamento.
- **Registro:** cada extensão se cadastra. É como funcionam os plugins e os middlewares do Rack.

```ruby run
class Exportador
  FORMATOS = {}
  def self.registrar(nome, &bloco) = FORMATOS[nome] = bloco
  def self.exportar(nome, dados) = FORMATOS.fetch(nome).call(dados)
end

Exportador.registrar(:csv) { |d| d.join(",") }
Exportador.registrar(:linhas) { |d| d.join("|") }

puts Exportador.exportar(:csv, [1, 2])    # => 1,2
puts Exportador.exportar(:linhas, [1, 2]) # => 1|2
```

## Quando aplicar

Na **segunda ou terceira** variação real, não na primeira. Nenhum código é fechado para toda mudança possível; escolha o eixo que já mostrou que varia. Antes disso, [YAGNI](../yagni/yagni.md).

## Referências

- [The Open Closed Principle (Uncle Bob)](https://blog.cleancoder.com/uncle-bob/2014/05/12/TheOpenClosedPrinciple.html)
- [SOLID, visão geral](solid.md)
