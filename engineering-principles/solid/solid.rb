# Os cinco princípios em um exemplo só: enviar o recibo de um pedido.

# S: cada classe tem um motivo para mudar.
Order = Struct.new(:customer, :total)

class Receipt
  def text(order) = "Recibo de #{order.customer}: R$ #{order.total}"
end

# I: um contrato pequeno por capacidade.
module Deliverable
  def deliver(_text) = raise(NotImplementedError)
end

# L: todo canal devolve a mesma coisa, então um substitui o outro.
class EmailChannel
  include Deliverable
  def deliver(text) = "[email] #{text}"
end

# O: canal novo é classe nova; SendReceipt não muda.
class SmsChannel
  include Deliverable
  def deliver(text) = "[sms] #{text[0, 20]}"
end

# D: recebe a abstração, não cria o canal concreto.
class SendReceipt
  def initialize(channel:, receipt: Receipt.new)
    @channel = channel
    @receipt = receipt
  end

  def call(order) = @channel.deliver(@receipt.text(order))
end

order = Order.new("Ana", 45)
puts SendReceipt.new(channel: EmailChannel.new).call(order) # [email] Recibo de Ana: R$ 45
puts SendReceipt.new(channel: SmsChannel.new).call(order)   # [sms] Recibo de Ana: R$ 4
