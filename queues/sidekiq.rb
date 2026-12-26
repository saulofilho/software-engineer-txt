require "sidekiq"

# Argumentos passam por JSON: use ids e textos, nunca objetos ou símbolos.
class SendReceiptJob
  include Sidekiq::Job
  sidekiq_options queue: "mailers", retry: 5

  # Chamado quando as tentativas acabam (o job vai para o "Dead set").
  sidekiq_retries_exhausted do |job, error|
    Sidekiq.logger.error("recibo #{job["args"].first} desistiu: #{error.message}")
  end

  def perform(order_id)
    order = Order.find_by(id: order_id)
    return if order.nil? || order.receipt_sent_at # idempotente: pode rodar duas vezes

    ReceiptMailer.issued(order).deliver_now
    order.update!(receipt_sent_at: Time.current)
  end
end

# SendReceiptJob.perform_async(42)             # agora
# SendReceiptJob.perform_in(5 * 60, 42)        # em 5 minutos
# SendReceiptJob.perform_bulk([[1], [2], [3]]) # muitos de uma vez, uma ida ao Redis
