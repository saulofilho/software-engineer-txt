# Observer

Um objeto avisa **vários interessados** quando algo acontece, sem saber quem são.

**Você já usa:** `addEventListener`, `ActiveSupport::Notifications`, eventos do C#, signals.

## Problema

`Pedido#pagar` envia e-mail, baixa estoque e avisa o analytics. Cada novidade obriga a mexer no pedido, e testá-lo exige simular tudo.

## Exemplo

```ruby run
class Pedido
  def initialize = @ouvintes = Hash.new { |h, k| h[k] = [] }

  def ao(evento, &bloco)
    @ouvintes[evento] << bloco
    -> { @ouvintes[evento].delete(bloco) } # devolve como cancelar
  end

  def pagar(valor)
    # ... regra do pagamento ...
    @ouvintes[:pago].each { |o| o.call(valor) }
  end
end

log = []
pedido = Pedido.new
pedido.ao(:pago) { |v| log << "e-mail: R$ #{v}" }
cancelar = pedido.ao(:pago) { |v| log << "analytics: #{v}" }

pedido.pagar(50)
cancelar.call
pedido.pagar(80)
puts log
# => e-mail: R$ 50
# => analytics: 50
# => e-mail: R$ 80
```

## Observer ou Pub/Sub?

| | Observer | Pub/Sub |
| --- | --- | --- |
| Onde | mesmo processo | processos diferentes |
| Quem liga os dois | o próprio objeto | um *broker* (Kafka, SNS, Redis) |
| Entrega | síncrona, em geral | assíncrona |
| Se o ouvinte falha | pode derrubar quem publicou | a mensagem espera ou repete |

## Armadilhas

- **Vazamento de memória:** ouvinte que nunca sai mantém o objeto vivo. Sempre ofereça como cancelar.
- **Um ouvinte com erro** impede os seguintes. Trate a exceção por ouvinte.
- **Transação:** enviar e-mail dentro dela, e o banco desfazer depois, avisa de algo que não ocorreu. No Rails, `after_commit`.
- **Fluxo invisível:** com muitos eventos fica difícil responder "o que acontece quando pago?".

`ActiveRecord::Observer` saiu do Rails na versão 4 (hoje é a gem `rails-observers`).

**Parentes:** [Mediator](../mediator/mediator.md) centraliza regras; [arquitetura orientada a eventos](../../../architectural-patterns/event-driven-architecture/event-driven-architecture.md) leva a ideia para entre serviços.

## Referências

- [Refactoring Guru: Observer](https://refactoring.guru/design-patterns/observer)
- [Rails: Active Support Instrumentation](https://guides.rubyonrails.org/active_support_instrumentation.html)
