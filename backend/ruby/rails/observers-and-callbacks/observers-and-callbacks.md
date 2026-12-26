# Callbacks e Observers no Rails

## Callbacks

Métodos que rodam em pontos do ciclo de vida de um registro.

```text
save:  before_validation → after_validation → before_save → before_create (ou before_update)
       → INSERT/UPDATE → after_create (ou after_update) → after_save → COMMIT → after_commit
```

```ruby
class Article < ApplicationRecord
  normalizes :title, with: ->(t) { t.squish }         # Rails 7.1+: dispensa callback
  before_validation :set_slug, on: :create
  after_commit :index_for_search, on: %i[create update]

  private

  def set_slug = self.slug ||= title.to_s.parameterize
  def index_for_search = SearchIndexJob.perform_later(self)
end
```

### Quando usar

- **Bom:** arrumar os dados do **próprio** registro (slug, normalização).
- **Ruim:** enviar e-mail, cobrar, criar outros registros. Isso roda também no console, nos testes e na importação de 10 mil linhas.

Para o segundo caso, deixe explícito em um [service object](../../../../architectural-patterns/service-objects/service-objects.md).

### `after_save` ou `after_commit`?

`after_save` roda **dentro** da transação. Se ela for desfeita, o e-mail já foi, e o worker pode procurar um registro que ainda não existe. Para tudo que sai do banco, `after_commit`.

### Como interromper

`throw :abort` em um `before_*` cancela. Devolver `false` deixou de funcionar no Rails 5.1.

### Quem ignora callbacks

`update_all`, `delete_all`, `insert_all`, `update_column(s)`, `delete`, `increment_counter`. É útil em massa e perigoso se você contava com eles.

## Observers

`ActiveRecord::Observer` tirava a reação para fora do model. **Saiu do Rails na versão 4**; restou a gem `rails-observers`, pouco usada. Hoje, a mesma ideia se faz com eventos:

```ruby
# Quem publica
ActiveSupport::Notifications.instrument("order.paid", order_id: order.id)

# config/initializers/events.rb: quem ouve
ActiveSupport::Notifications.subscribe("order.paid") do |event|
  ReceiptJob.perform_later(event.payload[:order_id])
end
```

O próprio Rails publica assim: `sql.active_record`, `process_action.action_controller`. Veja o padrão em [Observer](../../../../design-patterns-ou-padroes-de-projeto/behavioral-patterns/observer/observer.md).

## Um simulador do ciclo

Para enxergar a ordem e o efeito de um rollback, sem Rails:

```ruby run
class Registro
  attr_reader :log

  def initialize = @log = []

  def salvar(falhar: false)
    etapas = %w[before_save INSERT after_save]
    etapas.each { |e| @log << e }
    return @log << "ROLLBACK" if falhar

    @log << "COMMIT" << "after_commit"
  end
end

puts Registro.new.salvar.join(" ")
# => before_save INSERT after_save COMMIT after_commit
puts Registro.new.salvar(falhar: true).join(" ")
# => before_save INSERT after_save ROLLBACK
```

No segundo caso, o `after_save` já tinha rodado.

## Sobre "harness"

*Test harness* é o conjunto que prepara e executa testes: no Rails, Minitest ou RSpec com fixtures, banco de teste e transação por teste. Não tem relação com callbacks; veja [TDD](../../../../test/test-driven-development/test-driven-development.md).

## Referências

- [Rails: Active Record Callbacks](https://guides.rubyonrails.org/active_record_callbacks.html)
- [Rails: Active Support Instrumentation](https://guides.rubyonrails.org/active_support_instrumentation.html)
