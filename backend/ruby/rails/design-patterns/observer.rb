# ActiveRecord::Observer saiu do Rails 4 (hoje só com a gem rails-observers).
# O equivalente atual publica um evento depois do commit:
class User < ApplicationRecord
  after_commit :publish_created, on: :create

  private

  def publish_created
    ActiveSupport::Notifications.instrument("user.created", id: id, name: name)
  end
end

# config/initializers/events.rb
ActiveSupport::Notifications.subscribe("user.created") do |event|
  Rails.logger.info("Novo usuário criado: #{event.payload[:name]}")
end
