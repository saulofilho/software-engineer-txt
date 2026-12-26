# Classe Standalone (PORO)

Uma classe que funciona **sozinha**, sem herdar de nada do framework. Em Ruby se diz **PORO**: *Plain Old Ruby Object*.

É o melhor lugar para regra de negócio: testa em milissegundos, sem banco, e qualquer pessoa que saiba Ruby entende.

## Exemplo

```ruby run
class ConversorTemperatura
  def self.celsius_para_fahrenheit(celsius) = (celsius * 9.0 / 5) + 32
end

p ConversorTemperatura.celsius_para_fahrenheit(30) # => 86.0
```

## Tirando a regra de um model

Antes, para testar o preço era preciso criar um pedido no banco:

```ruby
class Order < ApplicationRecord
  def shipping
    # 30 linhas de regra misturadas com o registro
  end
end
```

Depois, a regra vira um objeto que só recebe o necessário:

```ruby run
class Frete
  GRATIS_ACIMA_DE = 200
  POR_KG = { "SP" => 2, "AM" => 7 }.freeze

  def initialize(total:, peso:, uf:) = (@total, @peso, @uf = total, peso, uf)

  def valor
    return 0 if @total >= GRATIS_ACIMA_DE

    10 + @peso * POR_KG.fetch(@uf, 4)
  end
end

p Frete.new(total: 50, peso: 3, uf: "AM").valor  # => 31
p Frete.new(total: 50, peso: 3, uf: "MG").valor  # => 22
p Frete.new(total: 250, peso: 3, uf: "AM").valor # => 0
```

E o model só conecta: `def shipping = Frete.new(total:, peso: weight, uf: address.state).valor`.

## Objetos de valor prontos

```ruby run
Ponto = Data.define(:x, :y) # Ruby 3.2+: imutável
a = Ponto.new(x: 1, y: 2)
p a == Ponto.new(x: 1, y: 2) # => true
p a.with(y: 5)               # => #<data Ponto x=1, y=5>
```

| | `Data` | `Struct` | `class` |
| --- | --- | --- | --- |
| Mutável | não | sim | você decide |
| Igualdade por valor | sim | sim | não |
| Parâmetro faltando | erro | `nil` | erro |

## Um PORO com cara de model

```ruby
class ContactForm
  include ActiveModel::Model
  include ActiveModel::Attributes

  attribute :email, :string
  attribute :urgent, :boolean, default: false
  validates :email, presence: true
end
```

Funciona com `form_with` e tem `valid?` e `errors`, sem tabela.

## Onde guardar

- `app/models/`: conceitos do negócio, mesmo sem tabela.
- `app/services/`: operações. Veja [service objects](../../../../architectural-patterns/service-objects/service-objects.md).
- `lib/`: o que não depende da aplicação. No Rails 7.1+, `config.autoload_lib(ignore: %w[assets tasks])` carrega sozinho.

## Referências

- [Ruby: Data](https://docs.ruby-lang.org/en/3.4/Data.html)
- [Rails: Active Model Basics](https://guides.rubyonrails.org/active_model_basics.html)
