# Event Driven Ruby

Numa arquitetura orientada a eventos, uma parte do sistema anuncia **o que aconteceu** e outras partes reagem. Quem anuncia não conhece quem reage.

| Peça | Papel |
| --- | --- |
| **Evento** | Um fato no passado: `UserSignedUp`, `OrderPaid`. Imutável |
| **Publisher** | Anuncia o evento |
| **Event bus** | Entrega o evento a quem se inscreveu |
| **Subscriber / handler** | Reage |

Este estudo vai do Ruby puro até Rails com Sidekiq, testes e Docker.

---

## Quando usar

- Uma ação tem **várias consequências** independentes: cadastrou, então envia e-mail, avisa o CRM, registra métrica.
- As consequências podem acontecer **depois**, sem segurar a resposta ao usuário.
- Você quer acrescentar reações sem mexer em quem publica.
- Há integração com serviço externo lento ou instável.

**Evite quando**

- O sistema é pequeno e uma chamada de método resolve.
- Os passos precisam acontecer juntos ou não acontecer (débito e crédito): use uma transação.
- Você precisa da resposta do outro lado para continuar.

| Abordagem | Alcance | Boa para | Custo |
| --- | --- | --- | --- |
| Chamada direta | Mesmo processo, síncrona | Sistemas pequenos | Acoplamento cresce |
| Event bus em memória | Mesmo processo | Organizar um monólito | Evento se perde se o processo cair |
| Bus + jobs (Sidekiq, Solid Queue) | Outro processo | Monólito com trabalho pesado | Repetição, consistência eventual |
| Kafka, RabbitMQ | Entre sistemas | Vários serviços | Mais infraestrutura |
| Eventos de domínio (DDD) | Dentro do modelo | Regras de negócio ricas | Mais desenho |

---

## 1. Ruby puro

```ruby run
class EventBus
  def initialize
    @subscribers = Hash.new { |h, k| h[k] = [] }
  end

  def subscribe(event_class, handler = nil, &block)
    @subscribers[event_class] << (handler || block)
  end

  # Um handler com defeito não impede os outros
  def publish(event)
    @subscribers[event.class].filter_map do |handler|
      handler.call(event)
      nil
    rescue StandardError => e
      e
    end
  end
end

UserSignedUp = Data.define(:user_id, :name, :email)

class SendWelcomeEmail
  def self.call(event) = puts("email para #{event.email}")
end

bus = EventBus.new
bus.subscribe(UserSignedUp, SendWelcomeEmail)
bus.subscribe(UserSignedUp) { |_| raise "CRM fora do ar" }
bus.subscribe(UserSignedUp) { |e| puts "log: #{e.name}" }

erros = bus.publish(UserSignedUp.new(user_id: 1, name: "Ana", email: "ana@exemplo.com"))
# => email para ana@exemplo.com
# => log: Ana
puts erros.map(&:message).inspect
# => ["CRM fora do ar"]
```

- `Data.define` (Ruby 3.2+) cria um objeto **imutável**: um handler não consegue alterar o que o próximo vai ler.
- Inscrever pela **classe** evita erro de digitação em símbolos.

---

## 2. No Rails

### Estrutura

```text
app/
├── events/user_signed_up.rb
├── jobs/send_welcome_email_job.rb
├── jobs/notify_admin_job.rb
├── mailers/user_mailer.rb
└── services/sign_up_user.rb
lib/event_bus.rb
config/initializers/event_subscribers.rb
```

### Evento

Só IDs e valores simples: o evento vai virar JSON na fila.

```ruby
# app/events/user_signed_up.rb
UserSignedUp = Data.define(:event_id, :user_id, :occurred_at)
```

### Quem publica: um serviço, não um callback

```ruby
# app/services/sign_up_user.rb
class SignUpUser
  def initialize(bus: Rails.configuration.x.event_bus)
    @bus = bus
  end

  def call(attrs)
    user = User.create!(attrs)
    @bus.publish(UserSignedUp.new(
      event_id: SecureRandom.uuid, user_id: user.id, occurred_at: Time.current.iso8601
    ))
    user
  end
end
```

`after_create` no model parece mais curto, mas dispara também em testes, seeds e no console. Pior: roda **dentro** da transação. O job pode começar antes do commit e não achar o usuário. Se usar callback, use `after_commit`.

### Handlers viram jobs

```ruby
# config/initializers/event_subscribers.rb
Rails.application.config.to_prepare do
  bus = EventBus.new
  bus.subscribe(UserSignedUp) { |e| SendWelcomeEmailJob.perform_later(e.user_id) }
  bus.subscribe(UserSignedUp) { |e| NotifyAdminJob.perform_later(e.user_id) }
  Rails.configuration.x.event_bus = bus
end
```

`to_prepare` refaz as inscrições a cada recarga em desenvolvimento, sem duplicá-las.

```ruby
# app/jobs/send_welcome_email_job.rb
class SendWelcomeEmailJob < ApplicationJob
  queue_as :mailers
  retry_on Net::OpenTimeout, wait: :polynomially_longer, attempts: 5
  discard_on ActiveJob::DeserializationError

  def perform(user_id)
    user = User.find(user_id)
    return if user.welcomed_at? # pode rodar duas vezes

    UserMailer.welcome(user).deliver_now
    user.update!(welcomed_at: Time.current)
  end
end
```

```ruby
# app/mailers/user_mailer.rb
class UserMailer < ApplicationMailer
  def welcome(user)
    @user = user
    mail(to: user.email, subject: "Boas-vindas, #{user.name}!")
  end
end
```

```erb
<%# app/views/user_mailer/welcome.html.erb %>
<h1>Olá, <%= @user.name %>!</h1>
<p>Sua conta está pronta.</p>
```

### O que o Rails já traz

`ActiveSupport::Notifications` é um event bus embutido. O próprio Rails publica nele (`sql.active_record`, `process_action.action_controller`):

```ruby
ActiveSupport::Notifications.subscribe("user.signed_up") do |event|
  Rails.logger.info(event.payload.merge(ms: event.duration.round(1)))
end

ActiveSupport::Notifications.instrument("user.signed_up", user_id: 1)
```

É síncrono e em memória. Ótimo para métricas e logs; para regra de negócio, um bus explícito é mais fácil de seguir.

---

## 3. Eventos de domínio

A entidade **registra** o que aconteceu; o serviço publica depois de salvar.

```ruby run
OrderPaid = Data.define(:order_id, :total)

class Order
  InvalidState = Class.new(StandardError)
  attr_reader :status

  def initialize(id:, total:)
    @id, @total, @status, @events = id, total, :pending, []
  end

  def pay!
    raise InvalidState, "já está #{status}" unless status == :pending

    @status = :paid
    @events << OrderPaid.new(order_id: @id, total: @total)
  end

  def pull_events = @events.slice!(0..)
end

class PayOrder
  def initialize(repo:, bus:) = (@repo, @bus = repo, bus)

  def call(id)
    order = @repo.fetch(id)
    order.pay!
    @repo[id] = order                       # 1. salva
    order.pull_events.each { |e| @bus << e } # 2. publica
  end
end

publicados = []
pedidos = { 7 => Order.new(id: 7, total: 90) }
PayOrder.new(repo: pedidos, bus: publicados).call(7)
puts publicados.first.total  # => 90

begin
  pedidos[7].pay!
rescue Order::InvalidState => e
  puts e.message             # => já está paid
end
puts publicados.size         # => 1
```

A regra ("só se paga pedido pendente") mora na entidade, e o teste não precisa de banco nem de fila.

---

## 4. O buraco entre salvar e publicar: outbox

Se o processo cair depois do `create!` e antes do `publish`, o evento se perde. A saída é gravar o evento **na mesma transação**:

```ruby
class SignUpUser
  def call(attrs)
    User.transaction do
      user = User.create!(attrs)
      OutboxEvent.create!(name: "user.signed_up", payload: { user_id: user.id })
      user
    end
  end
end

class PublishOutboxJob < ApplicationJob
  def perform
    OutboxEvent.transaction do
      OutboxEvent.where(published_at: nil).order(:id).limit(100)
                 .lock("FOR UPDATE SKIP LOCKED").each do |event|
        Broker.publish(event.name, event.payload.merge(event_id: event.id))
        event.update!(published_at: Time.current)
      end
    end
  end
end
```

Se cair entre publicar e marcar, publica de novo. É entrega **pelo menos uma vez**, e por isso todo handler precisa ser idempotente.

---

## 5. Testes

```ruby
# spec/services/sign_up_user_spec.rb
RSpec.describe SignUpUser do
  it "publica UserSignedUp" do
    bus = instance_double(EventBus, publish: [])
    user = described_class.new(bus: bus).call(name: "Ana", email: "ana@exemplo.com")
    expect(bus).to have_received(:publish)
      .with(an_object_having_attributes(class: UserSignedUp, user_id: user.id))
  end
end

# spec/requests/sign_up_spec.rb: a ligação evento -> job
RSpec.describe "Cadastro" do
  include ActiveJob::TestHelper

  it "enfileira o e-mail de boas-vindas" do
    expect { post "/users", params: { user: { name: "Ana", email: "ana@exemplo.com" } } }
      .to have_enqueued_job(SendWelcomeEmailJob)
  end
end

# spec/jobs/send_welcome_email_job_spec.rb
RSpec.describe SendWelcomeEmailJob do
  it "envia uma única vez, mesmo rodando duas" do
    user = User.create!(name: "Ana", email: "ana@exemplo.com")
    expect { 2.times { described_class.perform_now(user.id) } }
      .to change { ActionMailer::Base.deliveries.size }.by(1)
  end
end
```

---

## 6. Rodar com Sidekiq e Redis

```ruby
# Gemfile
gem "sidekiq"

# config/application.rb
config.active_job.queue_adapter = :sidekiq

# config/initializers/sidekiq.rb
redis = { url: ENV.fetch("REDIS_URL", "redis://localhost:6379/0") }
Sidekiq.configure_server { |c| c.redis = redis }
Sidekiq.configure_client { |c| c.redis = redis }

# config/routes.rb: o painel mostra dados dos jobs, então proteja
require "sidekiq/web"
authenticate :user, ->(u) { u.admin? } do # helper do Devise
  mount Sidekiq::Web => "/sidekiq"
end
```

```yaml
# config/sidekiq.yml
:concurrency: 5
:queues:
  - [mailers, 2]
  - [default, 1]
```

```yaml
# docker-compose.yml
services:
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes: ["pg:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  redis:
    image: redis:8
  web: &app
    build: .
    command: bin/rails server -b 0.0.0.0
    environment:
      DATABASE_URL: postgres://postgres:${POSTGRES_PASSWORD}@db/app
      REDIS_URL: redis://redis:6379/0
    ports: ["3000:3000"]
    depends_on:
      db: { condition: service_healthy }
      redis: { condition: service_started }
  sidekiq:
    <<: *app
    command: bundle exec sidekiq
    ports: []
volumes:
  pg:
```

Desde o Rails 8, o padrão para aplicações novas é o **Solid Queue**, que guarda os jobs no banco e dispensa o Redis.

### Cache e sessão no mesmo Redis

```ruby
# config/environments/production.rb
config.cache_store = :redis_cache_store, { url: ENV["CACHE_REDIS_URL"], expires_in: 1.hour }
```

Use **outro** Redis para o cache. O do Sidekiq precisa de `maxmemory-policy noeviction`; o de cache, de `allkeys-lru`. No mesmo servidor, o cache pode despejar seus jobs. Para sessão, o cookie cifrado padrão do Rails quase sempre basta.

### Avisar o navegador em tempo real (Action Cable)

```ruby
# app/channels/notification_channel.rb
class NotificationChannel < ApplicationCable::Channel
  def subscribed = stream_for(current_user)
end

# app/channels/application_cable/connection.rb
module ApplicationCable
  class Connection < ActionCable::Connection::Base
    identified_by :current_user

    def connect
      self.current_user = User.find_by(id: cookies.encrypted[:user_id]) ||
                          reject_unauthorized_connection
    end
  end
end

# em qualquer handler
NotificationChannel.broadcast_to(user, title: "Pedido pago")
```

```js
// app/javascript/channels/notification_channel.js
import consumer from "channels/consumer"

consumer.subscriptions.create("NotificationChannel", {
  received({ title }) {
    const li = document.createElement("li")
    li.textContent = title // textContent, e não innerHTML: evita XSS
    document.querySelector("#notificacoes").append(li)
  },
})
```

---

## Armadilhas

- **Evento com nome de ordem** (`SendEmail`): isso é um comando. Evento conta um fato.
- **Passar o objeto do ActiveRecord** no evento: quem lê depois vê outro estado. Passe o ID e os valores daquele momento.
- **Cadeia longa** A → B → C: ninguém sabe mais o que acontece ao clicar em "salvar". Mantenha uma lista de eventos e assinantes num lugar só, e propague um `correlation_id`.
- **Depender da ordem dos assinantes**: se B precisa vir depois de A, B deve ouvir o evento que A publica.
- **Usar evento para obter resposta**: isso é uma chamada de função disfarçada.

## Referências

- [Rails Guides: Active Job](https://guides.rubyonrails.org/active_job_basics.html)
- [Rails Guides: Active Support Instrumentation](https://guides.rubyonrails.org/active_support_instrumentation.html)
- [Rails Guides: Action Cable](https://guides.rubyonrails.org/action_cable_overview.html)
- [Sidekiq: wiki](https://github.com/sidekiq/sidekiq/wiki)
- [Rails Event Store](https://railseventstore.org/)
- Veja também: [Filas](../../../queues/queues.md), [Pub/Sub](../../../architectural-patterns/queue-fila-mensageria/pub-sub-publisher-subscribe/pub-sub-publisher-subscribe.md)
