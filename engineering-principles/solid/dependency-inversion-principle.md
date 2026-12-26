# Dependency Inversion Principle (DIP)

1. Módulos de alto nível não dependem de módulos de baixo nível. Os dois dependem de **abstrações**.
2. A abstração não depende do detalhe. O detalhe depende da abstração.

Em outras palavras: a regra de negócio diz *do que precisa*, e o banco, o e-mail ou a API se adaptam a ela.

```text
Antes:   Cobrança ───────► Stripe
Depois:  Cobrança ──► «Gateway» ◄── Stripe
                                ◄── Pix
                                ◄── Falso (testes)
```

A seta do detalhe se inverteu: daí o nome.

## Exemplo

```ruby run
# Alto nível: conhece apenas a mensagem charge(valor).
class Cobranca
  def initialize(gateway:) = @gateway = gateway

  def executar(valor)
    raise ArgumentError, "valor inválido" unless valor.positive?

    @gateway.charge(valor) ? "pago" : "recusado"
  end
end

# Baixo nível: detalhes que cumprem o contrato.
class PixGateway
  def charge(_valor) = true
end

class GatewayFalso
  attr_reader :cobrados

  def initialize = @cobrados = []
  def charge(valor)
    @cobrados << valor
    valor < 100
  end
end

puts Cobranca.new(gateway: PixGateway.new).executar(500) # => pago

falso = GatewayFalso.new
puts Cobranca.new(gateway: falso).executar(500) # => recusado
p falso.cobrados # => [500]
```

O teste cobre o caso "recusado" sem rede e sem cartão.

## Três nomes que se confundem

| Termo | O que é |
| --- | --- |
| **Dependency Inversion** | o princípio: para onde a dependência aponta |
| **Dependency Injection** | a técnica: receber o objeto pronto, em vez de criá-lo |
| **IoC container** | a ferramenta que monta e injeta (Spring, .NET) |

Dá para injetar sem inverter: receber `StripeClient` no construtor ainda amarra você ao Stripe, se o contrato usado for o dele.

## Quando usar

Nas **fronteiras** com o que é externo, lento ou volátil: rede, banco, relógio, sorteio. Não para `Array` ou `String`. É a base da [arquitetura hexagonal](../../architectural-patterns/hexagonal/hexagonal.md).

## Referências

- [DIP in the Wild (site de Martin Fowler)](https://martinfowler.com/articles/dipInTheWild.html)
- [Inversion of Control Containers (Martin Fowler)](https://martinfowler.com/articles/injection.html)
- [SOLID, visão geral](solid.md)
