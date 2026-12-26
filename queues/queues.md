# Guia Completo de Filas e Mensageria: Kafka, RabbitMQ e Sidekiq

Este guia aborda arquiteturas de filas e mensageria, detalhando conceitos, funcionamento e exemplos práticos de três tecnologias populares: Apache Kafka, RabbitMQ e Sidekiq.

---

## 1. Introdução a Filas e Mensageria

Filas e sistemas de mensageria permitem desacoplar produtores de mensagens de consumidores, suportando processamento assíncrono, balanceamento de carga e alta disponibilidade.

* **Filas (Queues)**: entregam em ordem FIFO. Com vários consumidores ou retentativas, a ordem de **término** não é garantida.
* **Tópicos / Streams**: múltiplos consumidores podem ler a mesma mensagem.
* **Broker**: componente central que gerencia troca de mensagens.

**Vantagens**:

* Escalabilidade horizontal.
* Resiliência a falhas (retries, dead-letter queues).
* Controle de fluxo (backpressure).

---

## 2. Padrões de Mensageria

1. **Point-to-Point (fila única)**: cada mensagem é consumida por apenas um consumidor.
2. **Publish/Subscribe**: produtor publica em um tópico/exchange; múltiplos assinantes recebem cópias.
3. **Competing Consumers**: várias instâncias competem por mensagens na mesma fila para carga balanceada.
4. **Dead Letter Queue (DLQ)**: mensagens com falha são roteadas para filas de erro.

---

## 3. Apache Kafka

### 3.1 Arquitetura

* **Cluster**: múltiplos brokers.
* **Topic**: categoria de mensagens, particionada para paralelismo.
* **Partition**: sub-fila; mantém ordem dentro da partição.
* **Producer/Consumer**: enviam e recebem mensagens.

### 3.2 Garantias de Entrega

* **At most once**: possivelmente perde mensagens.
* **At least once**: pode duplicar; o consumidor deve ser idempotente.
* **Exactly once**: só de Kafka para Kafka, com transações. A idempotência do producer sozinha evita apenas duplicatas de reenvio.

### 3.3 Exemplo Java (Producer/Consumer)

```java
// Producer
Properties props = new Properties();
props.put("bootstrap.servers", "localhost:9092");
props.put("key.serializer", "org.apache.kafka.common.serialization.StringSerializer");
props.put("value.serializer", "org.apache.kafka.common.serialization.StringSerializer");
props.put("enable.idempotence", "true");
Producer<String, String> producer = new KafkaProducer<>(props);
producer.send(new ProducerRecord<>("meu-topico", "chave", "mensagem"));
producer.close();

// Consumer
Properties cprops = new Properties();
cprops.put("bootstrap.servers", "localhost:9092");
cprops.put("group.id", "grupo1");
cprops.put("key.deserializer", "org.apache.kafka.common.serialization.StringDeserializer");
cprops.put("value.deserializer", "org.apache.kafka.common.serialization.StringDeserializer");
KafkaConsumer<String, String> consumer = new KafkaConsumer<>(cprops);
consumer.subscribe(List.of("meu-topico"));
while (true) {
  ConsumerRecords<String, String> records = consumer.poll(Duration.ofMillis(100));
  for (ConsumerRecord<String, String> record : records) {
    System.out.printf("offset=%d, key=%s, value=%s%n",
      record.offset(), record.key(), record.value());
  }
}
```

### 3.4 Configurações Importantes

* `replication.factor`: replicação para tolerância a falhas.
* `acks`: controle de confirmação.
* `retention.ms`: tempo de retenção de mensagens.

---

## 4. RabbitMQ

### 4.1 Arquitetura

* **Broker**: servidor RabbitMQ.
* **Exchange**: recebe mensagens de produtores e as roteia para filas.
* **Queue**: armazena mensagens.
* **Binding**: ligação Exchange→Queue com routing keys.

### 4.2 Tipos de Exchange

* **Direct**: roteia por chave exata.
* **Fanout**: broadcast a todas as filas ligadas.
* **Topic**: roteia por padrões (`*`, `#`).
* **Headers**: roteia por cabeçalhos em vez de routing key.

### 4.3 Exemplo Python (pika)

```python
import pika

# Producer
connection = pika.BlockingConnection(pika.ConnectionParameters('localhost'))
channel = connection.channel()
channel.exchange_declare(exchange='logs', exchange_type='fanout')
channel.basic_publish(exchange='logs', routing_key='', body='Olá Mundo!')
connection.close()

# Consumer
connection = pika.BlockingConnection(pika.ConnectionParameters('localhost'))
channel = connection.channel()
channel.exchange_declare(exchange='logs', exchange_type='fanout')
result = channel.queue_declare(queue='', exclusive=True)
queue_name = result.method.queue
channel.queue_bind(exchange='logs', queue=queue_name)

def callback(ch, method, properties, body):
    print(f"Recebido {body}")

channel.basic_consume(queue=queue_name, on_message_callback=callback, auto_ack=True)
print('Aguardando mensagens...')
channel.start_consuming()
```

### 4.4 Recursos Avançados

* **Dead-Letter Exchanges**: reentrega em filas de erro.
* **TTL**: expiração de mensagens e filas.
* **Publisher confirms**: o broker avisa que recebeu a mensagem.
* **Quorum queues**: filas replicadas; as antigas filas espelhadas saíram no RabbitMQ 4.0.

---

## 5. Sidekiq

Sidekiq é um framework Ruby para processamento de jobs em background, usando Redis como broker.

### 5.1 Conceitos

* **Job**: classe Ruby que define o trabalho (antes chamada de Worker).
* **Queue**: nome dado ao conjunto de jobs.
* **Client**: enfileira jobs.
* **Processo Sidekiq**: consome e executa jobs.

### 5.2 Exemplo Ruby

```ruby
# Gemfile
gem 'sidekiq'

# worker.rb
class EmailWorker
  include Sidekiq::Job # nome atual; Sidekiq::Worker é o antigo
  sidekiq_options queue: 'emails', retry: 5

  def perform(user_id, subject)
    user = User.find(user_id)
    UserMailer.with(user: user, subject: subject).welcome_email.deliver_now
  end
end

# Enfileirar job
EmailWorker.perform_async(42, 'Bem-vindo!')
```

### 5.3 Configuração Básica

```yaml
# config/sidekiq.yml
:queues:
  - [emails, 3]   # peso: sorteada 3 vezes mais que default
  - [default, 1]
```

```yaml
# Procfile (Heroku)
worker: bundle exec sidekiq -C config/sidekiq.yml
```

### 5.4 Monitoramento e UI

* **Web UI**: fornecido por `sidekiq/web`.
* **Retries**: estratégia exponencial, restrições de falha.

---

## 6. Comparação e Cenários de Uso

| Característica      | Kafka                        | RabbitMQ                     | Sidekiq                     |
| ------------------- | ---------------------------- | ---------------------------- | --------------------------- |
| Modelo              | Log distribuído (Streams)    | Broker clássico (Exchange)   | Job queue em Redis          |
| Persistência        | Disco                        | Disco / memória configurável | Redis                       |
| Performance         | Altíssima taxa de throughput | Baixa latência, menor escala | Dimensionado pela instância |
| Garantia de Entrega | At least once / Exactly once | At most once / At least once | At least once               |
| Caso de Uso Típico  | Logs, telemetria, eventos    | Filas de tarefas, RPC        | Processamento de background |

---

## 7. Considerações Avançadas

* **Idempotência**: fundamental para consumidores `at-least-once`.
* **Backpressure**: controle de fluxo em picos de carga.
* **Segurança**: TLS, autenticação (SASL para Kafka, TLS para RabbitMQ, Redis AUTH).
* **Monitoramento**: Prometheus + Grafana, métricas próprias.

---

## 8. Boas Práticas

1. **Isolar tópicos/filas por domínio de negócio**.
2. **Definir DLQs** para mensagens com falha.
3. **Implementar retries exponenciais**.
4. **Monitorar lag (Kafka)** e filas compridas.
5. **Dimensionar consumers/workers** conforme demanda.

---

## 9. Conclusão

Filas e sistemas de mensageria são cruciais para arquiteturas escaláveis e resilientes. Escolha a tecnologia adequada ao seu cenário: Kafka para alto throughput e retenção longa, RabbitMQ para flexibilidade de roteamento e Sidekiq para jobs em background em aplicações Ruby.

---

## Exemplo executável: retentativa com espera crescente e DLQ

```ruby run
Mensagem = Struct.new(:id, :falhas_restantes, :tentativas)

def processar(fila, max: 3)
  prontas, mortas, esperas = [], [], []
  until fila.empty?
    msg = fila.shift
    msg.tentativas += 1
    if msg.falhas_restantes.zero?
      prontas << msg.id
    elsif msg.tentativas >= max
      mortas << msg.id
    else
      msg.falhas_restantes -= 1
      esperas << 2**msg.tentativas # segundos até tentar de novo
      fila.push(msg)
    end
  end
  [prontas, mortas, esperas]
end

fila = [Mensagem.new("a", 0, 0), Mensagem.new("b", 1, 0), Mensagem.new("c", 99, 0)]
prontas, mortas, esperas = processar(fila)
puts prontas.inspect # => ["a", "b"]
puts mortas.inspect  # => ["c"]
puts esperas.inspect # => [2, 2, 4]
```

Some um valor aleatório à espera, para que mil mensagens que falharam juntas não voltem juntas.

## Job bem escrito no Sidekiq

```ruby
class CobrarPedidoJob
  include Sidekiq::Job
  sidekiq_options queue: "pagamentos", retry: 5

  # Passe o ID, não o objeto: os argumentos viram JSON,
  # e o registro pode ter mudado até o job rodar
  def perform(pedido_id)
    pedido = Pedido.find_by(id: pedido_id)
    return if pedido.nil? || pedido.pago? # idempotente

    Gateway.cobrar(pedido, chave_idempotencia: "pedido-#{pedido.id}")
    pedido.update!(status: "pago")
  end
end
```

Enfileire **depois** do commit (`after_commit`). Antes dele, o job pode rodar e não encontrar o registro.

## Quanto trabalhador eu preciso?

Pela lei de Little: `trabalhadores ≈ mensagens por segundo × segundos por mensagem`.

```python run
import math
def trabalhadores(por_segundo, duracao, folga=0.7):
    return math.ceil(por_segundo * duracao / folga)

print(trabalhadores(50, 0.2))  # => 15
```

A folga de 70% absorve picos. Perto de 100% de uso, a fila cresce sem parar.

## O que monitorar

- **Idade da mensagem mais antiga**: diz há quanto tempo alguém espera. Melhor alerta que o tamanho da fila.
- Tamanho da DLQ (o esperado é zero).
- Taxa de chegada contra taxa de saída.

## Referências

- [Sidekiq: boas práticas](https://github.com/sidekiq/sidekiq/wiki/Best-Practices)
- [RabbitMQ: Quorum Queues](https://www.rabbitmq.com/docs/quorum-queues)
- [Apache Kafka: documentação](https://kafka.apache.org/documentation/)
- [AWS: exponential backoff and jitter](https://aws.amazon.com/blogs/architecture/exponential-backoff-and-jitter/)
- Veja também: [Kafka](kafka/kafka.md), [Mensageria](../architectural-patterns/queue-fila-mensageria/queue-fila-mensageria.md)
