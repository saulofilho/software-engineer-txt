# Mediator

Objetos param de falar entre si e falam com um **mediador**, que coordena. Troca uma teia de ligações por uma estrela.

**Você já usa:** a torre de controle (os aviões não negociam entre si), uma sala de chat, o componente-pai que coordena campos de um formulário.

## Problema

Com N objetos que se conhecem, há até N·(N−1) ligações. Mudar um mexe em vários, e nenhum se reaproveita sozinho.

## Exemplo: formulário

O checkbox não conhece o campo, e o campo não conhece o botão.

```ruby run
class Formulario
  attr_reader :empresa, :cnpj, :enviar

  def initialize
    @empresa = Campo.new(self, false)
    @cnpj    = Campo.new(self, "")
    @enviar  = { ativo: true }
  end

  # Toda a regra de interação está aqui.
  def mudou
    enviar[:ativo] = !empresa.valor || cnpj.valor.size == 14
  end
end

class Campo
  attr_reader :valor

  def initialize(mediador, valor) = (@mediador, @valor = mediador, valor)

  def valor=(novo)
    @valor = novo
    @mediador.mudou
  end
end

f = Formulario.new
f.empresa.valor = true
p f.enviar[:ativo] # => false
f.cnpj.valor = "12345678000199"
p f.enviar[:ativo] # => true
```

## Quando usar

- Muitos objetos que reagem uns aos outros segundo regras.
- Você quer reaproveitar as peças fora daquele contexto.

## Armadilhas

- O mediador vira **classe-deus**. Separe por assunto quando crescer.
- Em .NET, a biblioteca MediatR leva o nome, mas resolve outra coisa: despachar comandos para um único tratador.

**Parentes:** no [Observer](../observer/observer.md) quem publica não conhece quem ouve, e não há regra central; no Mediator há. A [Facade](../../structural-patterns/facade/facade.md) simplifica em um sentido só: o subsistema não sabe que ela existe.

## Referências

- [Refactoring Guru: Mediator](https://refactoring.guru/design-patterns/mediator)
