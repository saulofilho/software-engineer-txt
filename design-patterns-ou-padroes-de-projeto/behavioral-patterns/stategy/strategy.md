# Strategy

Uma família de algoritmos **intercambiáveis**, escolhida em tempo de execução. Quem usa conhece só a interface comum.

**Você já usa:** `sort_by { ... }` (o bloco é a estratégia), autenticação do Passport e do Warden, algoritmos do load balancer.

## Problema

Um método calcula o desconto com um `case` por tipo de cliente, e cada campanha nova mexe nele.

## Exemplo com classes

```ruby run
class SemDesconto
  def aplicar(total) = total
end

class Percentual
  def initialize(pct) = @pct = pct
  def aplicar(total) = total * (100 - @pct) / 100
end

class ValorFixo
  def initialize(valor) = @valor = valor
  def aplicar(total) = [total - @valor, 0].max
end

class Carrinho
  attr_writer :desconto

  def initialize(total, desconto: SemDesconto.new) = (@total, @desconto = total, desconto)
  def pagar = @desconto.aplicar(@total)
end

c = Carrinho.new(200)
p c.pagar # => 200
c.desconto = Percentual.new(10)
p c.pagar # => 180
c.desconto = ValorFixo.new(250)
p c.pagar # => 0
```

`SemDesconto` evita o `if @desconto` em todo lugar: é o padrão **Null Object**.

## Exemplo com funções

Se a estratégia é uma operação só e não guarda estado, uma função basta.

```python run
ESTRATEGIAS = {
    "round_robin": lambda servidores, n: servidores[n % len(servidores)],
    "primeiro":    lambda servidores, n: servidores[0],
}

servidores = ["a", "b", "c"]
print([ESTRATEGIAS["round_robin"](servidores, n) for n in range(4)])  # => ['a', 'b', 'c', 'a']
```

## Quando usar

- Várias formas de fazer a mesma coisa, escolhidas por configuração, cliente ou teste A/B.
- Você quer testar cada regra isolada.

**Evite** com duas variações estáveis: o `if` é mais claro.

## Armadilhas

- A escolha precisa morar em algum lugar. Deixe-a em um ponto único (hash ou [factory](../../creational-patterns/factory-method/factory-method.md)).
- Se cada estratégia pede parâmetros diferentes, passe-os no construtor, não no método comum.

**Parentes:** [Template Method](../template-method/template-method.md) varia passos por herança; Strategy troca o algoritmo inteiro por composição. [State](../state/state.md) muda sozinho.

## Referências

- [Refactoring Guru: Strategy](https://refactoring.guru/design-patterns/strategy)
