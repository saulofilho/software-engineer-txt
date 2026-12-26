# Adapter

Faz duas interfaces **incompatíveis** trabalharem juntas, como o adaptador de tomada.

**Você já usa:** os adaptadores do ActiveRecord (PostgreSQL, MySQL, SQLite atrás da mesma API), os do ActiveJob (Sidekiq, Resque).

## Problema

Seu código fala `cobrar(reais)`. A biblioteca quer `create_charge(amount_cents:, currency:)` e devolve um hash. Espalhar a tradução amarra o sistema todo a ela.

## Exemplo

```ruby run
# Biblioteca externa: não dá para mudar.
class StripeFake
  def create_charge(amount_cents:, currency:)
    { "status" => amount_cents < 100_000 ? "succeeded" : "failed", "id" => "ch_1", "cur" => currency }
  end
end

Resultado = Struct.new(:ok, :id)

# O adaptador traduz ida e volta.
class StripeAdapter
  def initialize(client) = @client = client

  def cobrar(reais)
    r = @client.create_charge(amount_cents: (reais * 100).round, currency: "brl")
    Resultado.new(r["status"] == "succeeded", r["id"])
  end
end

gateway = StripeAdapter.new(StripeFake.new)
p gateway.cobrar(59.9).ok  # => true
p gateway.cobrar(5000).ok  # => false
```

Traduza também os **erros**: se `Stripe::CardError` chega ao controller, o acoplamento continua.

## Quando usar

- Integrar biblioteca, API externa ou sistema legado.
- Trocar de fornecedor sem reescrever a regra de negócio.

## Armadilhas

- Adaptador com regra de negócio: ele deve só traduzir.
- Interface desenhada à imagem do primeiro fornecedor. Desenhe-a pelo que **você** precisa.

## Quatro embrulhos parecidos

| Padrão | Interface | Intenção |
| --- | --- | --- |
| **Adapter** | muda | compatibilizar |
| [Decorator](../decorator/decorator.md) | mantém | acrescentar comportamento |
| [Proxy](../proxy/proxy.md) | mantém | controlar o acesso |
| [Facade](../facade/facade.md) | cria uma menor | simplificar um conjunto |

## Referências

- [Refactoring Guru: Adapter](https://refactoring.guru/design-patterns/adapter)
- [Arquitetura hexagonal](../../../architectural-patterns/hexagonal/hexagonal.md), onde os adapters são a borda do sistema
