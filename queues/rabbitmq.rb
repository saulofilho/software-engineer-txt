# RabbitMQ com a gem bunny. Precisa de um broker: docker run -p 5672:5672 rabbitmq:4
#
#   ruby queues/rabbitmq.rb publish
#   ruby queues/rabbitmq.rb work
require "bunny"
require "json"

QUEUE = "pedidos"
DLX = "pedidos.dlx" # para onde vai o que falhou

def with_channel
  conn = Bunny.new(ENV.fetch("AMQP_URL", "amqp://guest:guest@localhost:5672")).start
  channel = conn.create_channel
  channel.fanout(DLX, durable: true)
  channel.queue("#{QUEUE}.falhas", durable: true).bind(DLX)
  # quorum: fila replicada; x-delivery-limit manda para a DLX após 5 tentativas.
  queue = channel.queue(QUEUE, durable: true, arguments: {
                          "x-queue-type" => "quorum",
                          "x-dead-letter-exchange" => DLX,
                          "x-delivery-limit" => 5
                        })
  yield channel, queue
ensure
  conn&.close
end

def publish
  with_channel do |channel, queue|
    channel.confirm_select # o broker confirma que recebeu
    channel.default_exchange.publish(
      JSON.generate(id: 42, total: 90),
      routing_key: queue.name, persistent: true, message_id: "pedido-42"
    )
    puts channel.wait_for_confirms ? "confirmada" : "recusada"
  end
end

def work
  with_channel do |channel, queue|
    channel.prefetch(10) # no máximo 10 em andamento por worker
    queue.subscribe(manual_ack: true, block: true) do |delivery, props, body|
      puts "#{props.message_id}: #{JSON.parse(body)}"
      channel.ack(delivery.delivery_tag) # só depois de terminar
    rescue JSON::ParserError
      channel.reject(delivery.delivery_tag, false) # nunca vai dar certo: direto para a DLX
    rescue StandardError
      channel.nack(delivery.delivery_tag, false, true) # talvez passe: volta para a fila
    end
  end
end

case ARGV.first
when "publish" then publish
when "work" then work
else warn "uso: ruby rabbitmq.rb publish|work"
end
