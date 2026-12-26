# Active Job

Interface única do Rails para **trabalho em segundo plano**. Você escreve o job uma vez; o adaptador (Solid Queue, Sidekiq, GoodJob) decide onde a fila mora. Desde o Rails 8, o padrão em aplicações novas é o **Solid Queue**, que usa o próprio banco.

## Quando usar

Tudo que não precisa terminar antes da resposta: e-mail, relatório, processamento de imagem, chamada a API lenta.

## Exemplo

```ruby
class SendInvoiceJob < ApplicationJob
  queue_as :mailers

  # Falha passageira: tenta de novo, com espera crescente.
  retry_on Net::OpenTimeout, wait: :polynomially_longer, attempts: 5
  # O registro foi apagado: não há o que fazer.
  discard_on ActiveJob::DeserializationError

  def perform(invoice)
    return if invoice.sent_at?            # idempotente: rodar duas vezes não faz mal

    InvoiceMailer.with(invoice: invoice).issued.deliver_now
    invoice.update!(sent_at: Time.current)
  end
end

SendInvoiceJob.perform_later(invoice)                         # assim que der
SendInvoiceJob.set(wait: 1.hour).perform_later(invoice)       # daqui a uma hora
SendInvoiceJob.set(queue: :urgent, priority: 1).perform_later(invoice)
```

O argumento `invoice` vai para a fila como **GlobalID** (`gid://app/Invoice/42`) e é buscado de novo na execução. Você não precisa passar o id à mão, como no Sidekiq puro.

## Testar

```ruby
class InvoicesTest < ActiveSupport::TestCase
  include ActiveJob::TestHelper

  test "emitir enfileira o e-mail" do
    assert_enqueued_with(job: SendInvoiceJob) { invoices(:one).issue! }
  end

  test "não envia duas vezes" do
    2.times { SendInvoiceJob.perform_now(invoices(:one)) }
    assert_equal 1, ActionMailer::Base.deliveries.size
  end
end
```

## Adaptadores

| Adaptador | Fila em | Destaque |
| --- | --- | --- |
| Solid Queue | banco (PostgreSQL, MySQL, SQLite) | padrão do Rails 8, sem Redis |
| Sidekiq | Redis | muito volume, painel maduro |
| GoodJob | PostgreSQL | painel, cron embutido |
| `:async` | memória do processo | só desenvolvimento: **perde tudo** ao reiniciar |

## Armadilhas

- **Enfileirar dentro da transação:** o worker pode rodar antes do commit e não achar o registro. O Rails 7.2 trouxe `enqueue_after_transaction_commit`; antes disso, use `after_commit`.
- **Pelo menos uma vez:** o worker pode cair depois de enviar e antes de registrar. Projete para repetição.
- **Um job para 100 mil usuários:** divida em um job por lote, ou uma falha no fim repete tudo.
- **Argumentos grandes** entopem a fila. Passe referências.
- **Publicação:** jobs antigos na fila rodam com o código novo. Mudou a assinatura? Aceite as duas formas por um tempo.

## Referências

- [Rails: Active Job Basics](https://guides.rubyonrails.org/active_job_basics.html)
- [Solid Queue](https://github.com/rails/solid_queue)
- [Filas neste repositório](../../../../queues/queues.md)
