# Interactor Pattern

Um **interactor** executa um único caso de uso, como o [service object](../service-objects/service-objects.md). A diferença está na forma: todos têm a mesma interface e trocam dados por um **contexto**, então dá para encadeá-los em um **organizer** que desfaz os passos se um falhar.

Em Ruby, a gem `interactor` popularizou o nome. O termo também aparece na [Clean Architecture](../clean-architecture/clean-architecture.md) como sinônimo de *use case*.

## Exemplo: a ideia em 30 linhas

```ruby run
class Interactor
  Falha = Class.new(StandardError)

  def self.call(ctx) = new(ctx).tap(&:call)
  def initialize(ctx) = @ctx = ctx
  def rollback = nil

  private

  attr_reader :ctx

  def falhar(erro) = raise(Falha, erro)
end

class ReservarEstoque < Interactor
  def call = ctx[:log] << "reservou"
  def rollback = ctx[:log] << "devolveu"
end

class Cobrar < Interactor
  def call
    falhar("cartão recusado") if ctx[:limite] < ctx[:total]
    ctx[:log] << "cobrou"
  end
end

class FecharPedido # organizer
  PASSOS = [ReservarEstoque, Cobrar].freeze

  def self.call(ctx)
    feitos = []
    PASSOS.each { |passo| feitos << passo.call(ctx) }
    ctx.merge(ok: true)
  rescue Interactor::Falha => e
    feitos.reverse_each(&:rollback) # só os que terminaram, do último ao primeiro
    ctx.merge(ok: false, erro: e.message)
  end
end

p FecharPedido.call({ total: 50, limite: 100, log: [] })[:log] # => ["reservou", "cobrou"]
r = FecharPedido.call({ total: 50, limite: 10, log: [] })
p r[:erro] # => "cartão recusado"
p r[:log]  # => ["reservou", "devolveu"]
```

## Com a gem

```ruby
class ChargeCard
  include Interactor

  def call
    charge = Gateway.charge(context.total)
    charge.ok? ? context.charge_id = charge.id : context.fail!(message: "recusado")
  end

  def rollback = Gateway.refund(context.charge_id)
end

class PlaceOrder
  include Interactor::Organizer
  organize ReserveStock, ChargeCard, SendReceipt
end

result = PlaceOrder.call(total: 50)
result.success? # ou result.message
```

## Service object ou interactor?

| | Service object | Interactor |
| --- | --- | --- |
| Entradas | parâmetros explícitos | contexto livre |
| Encadear | à mão | organizer |
| Desfazer | transação | `rollback` por passo |
| Dependência | nenhuma | gem |

Use interactor quando há **sequências de passos com efeitos externos** que precisam ser desfeitos.

## Armadilhas

- O **contexto** aceita qualquer coisa: ninguém sabe o que cada passo exige. Declare e valide no início.
- `rollback` não é transação: ele também pode falhar. Para o banco, use a transação do banco.
- Alternativas com contrato mais rígido: `dry-transaction` e `dry-monads`.

## Referências

- [Gem interactor](https://github.com/collectiveidea/interactor)
- [dry-monads](https://dry-rb.org/gems/dry-monads/)
