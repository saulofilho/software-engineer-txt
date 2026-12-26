# Single Responsibility Principle (SRP)

Um módulo deve ter **um, e apenas um, motivo para mudar**. Robert C. Martin depois esclareceu: o "motivo" é um grupo de pessoas. Se a contabilidade e o RH pedem mudanças na mesma classe, ela tem duas responsabilidades.

Não quer dizer "uma classe com um método só".

## Antes

```ruby
class Pedido
  def total = itens.sum(&:preco)              # muda com a regra de negócio
  def salvar = DB.execute("INSERT INTO ...")  # muda com o banco
  def to_html = "<h1>Pedido #{id}</h1>"       # muda com o design
end
```

Testar `total` exige um banco. Mexer no HTML arrisca quebrar o cálculo.

## Depois

```ruby run
Item = Struct.new(:nome, :preco)

class Pedido
  attr_reader :itens

  def initialize(itens) = @itens = itens
  def total = itens.sum(&:preco)
end

class PedidoEmMemoria
  def initialize = @dados = []
  def salvar(pedido) = @dados << pedido
  def quantos = @dados.size
end

class PedidoEmTexto
  def render(pedido) = "#{pedido.itens.size} itens, R$ #{pedido.total}"
end

pedido = Pedido.new([Item.new("livro", 40), Item.new("caneta", 5)])
repo = PedidoEmMemoria.new
repo.salvar(pedido)

puts PedidoEmTexto.new.render(pedido) # => 2 itens, R$ 45
puts repo.quantos                     # => 1
```

## Como perceber a violação

- O nome tem "e", `Manager`, `Helper` ou `Utils`.
- O teste precisa de muitos dublês (*mocks*) para algo pequeno.
- Dois times geram conflito no mesmo arquivo.

## Exagero

Quebrar tudo em classes de uma linha troca um problema por outro: a lógica fica espalhada e ninguém acha o fluxo. O que muda junto deve morar junto (**coesão**).

## Referências

- [The Single Responsibility Principle (Uncle Bob)](https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html)
- [SOLID, visão geral](solid.md)
