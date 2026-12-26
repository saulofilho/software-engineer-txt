# Por que o Kafka é rápido?

O Apache Kafka atinge taxas de transferência muito elevadas por causa de escolhas arquiteturais e de I/O que minimizam cópia de dados em memória, overhead de protocolo e operações aleatórias de disco. Abaixo os principais fatores:

1. **Log Commit Apêndice (Append-Only Log)**

   * Todas as mensagens são apenas anexadas ao final de segmentos de arquivo sequenciais, sem atualizações ou deleções no meio.
   * A escrita sequencial em disco é extremamente eficiente em HDDs e SSDs, pois evita buscas (seeks) e aproveita ao máximo o throughput do dispositivo.

2. **Leitura via Page Cache do Sistema Operacional**

   * Kafka confia no cache de página (page cache) do SO para servir consumidores.
   * Quando um consumidor lê, ele faz fetch diretamente das páginas já carregadas na memória, sem cópia adicional dos buffers do Kafka para buffers da aplicação.

3. **Zero-Copy com `sendfile()`**

   * Para transmitir dados pela rede, Kafka pode usar a chamada de sistema `sendfile()`, que envia dados do disco para o socket sem passar pelo espaço de usuário, reduzindo cópias de buffer.

4. **Batching de Mensagens**

   * Produtores agrupam várias mensagens em um único lote antes de enviar ao broker.
   * Consumidores também podem requisitar lotes contendo centenas ou milhares de mensagens por requisição, diluindo o custo de overhead de protocolo por mensagem.

5. **Índice e Segmentação Eficientes**

   * Cada partição é dividida em segmentos de tamanho configurável. Índices em disco apontam diretamente para offsets no log, permitindo buscas muito rápidas por offset.

6. **Arquitetura Partition-Based e Paralelismo**

   * Tópicos divididos em várias partições, cada uma consumida por instâncias de consumidor distintas.
   * Escala horizontal natural: você adiciona brokers e consumidores para aumentar o throughput.

7. **Replicação Assíncrona e Configurável**

   * Réplicas mantêm disponibilidade, mas a confirmação do produtor (`acks`) pode ser ajustada (`acks=1` ou `acks=all`) para equilibrar latência e durabilidade.

8. **Desacoplamento de Retenção de Mensagens**

   * No Kafka, mensagens permanecem no log por tempo ou volume configurados, independentemente de já terem sido consumidas.
   * Isso elimina custos de remoção imediata de mensagens (como em uma fila tradicional) e permite reenviar histórico rapidamente.

9. **Protocolo Simples e Leve**

   * O protocolo TCP binário do Kafka é otimizado para requests/responses de lote.
   * Evita overhead de AMQP (RabbitMQ) ou HTTP, diluindo o custo por mensagem. Para uma mensagem isolada, o RabbitMQ costuma ter latência igual ou menor; a vantagem do Kafka é o volume.

---

## Comparação Rápida com Filas Tradicionais

| Aspecto               | Kafka                                  | RabbitMQ (AMQP)                        |
| --------------------- | -------------------------------------- | -------------------------------------- |
| Escrita em Disco      | Sequencial (append-only)               | Filas dinâmicas com remoção            |
| Cópias em Memória     | Zero-copy (`sendfile`) + page cache OS | Cópias usuário→kernel→usuário          |
| Overhead de Protocolo | Binário simples, otimizado para lotes  | AMQP, binário e com mais recursos      |
| Remoção de Mensagem   | Retido por política de retenção        | Removida depois do ack                 |
| Paralelismo           | Partições independentes                | Filas e bindings, mas menos granulares |

Em resumo, Kafka foi projetado desde o início para alto débito de dados em escala distribuída, aproveitando I/O sequencial, batching e zero-copy, enquanto muitos sistemas de mensageria tradicionais foram construídos com foco em flexibilidade de roteamento e garantia de entrega, mas com maior overhead por mensagem.

---

## Zero-copy tem uma condição

O `sendfile()` só funciona se o broker não precisar tocar nos bytes. Com **TLS** ligado, os dados passam pelo processo para serem cifrados e o ganho se perde. O mesmo vale quando o broker precisa converter o formato para um cliente antigo.

## Exemplo executável: o efeito do lote

Um modelo simples: cada requisição custa 1 ms fixo, e cada mensagem mais 0,001 ms.

```python run
def por_segundo(lote, fixo_ms=1.0, por_msg_ms=0.001):
    return round(lote / (fixo_ms + lote * por_msg_ms) * 1000)

for lote in (1, 100, 1000):
    print(lote, por_segundo(lote))
# => 1 999
# => 100 90909
# => 1000 500000
```

Os números são inventados; a forma da curva não é. Diluir o custo fixo é o maior ganho, e `linger.ms` controla quanto tempo o producer espera para encher o lote. O padrão passou de 0 para 5 ms no Kafka 4.0.

## Exemplo executável: escrever só no fim e achar pelo índice

```python run
import bisect

class Segmento:
    """Log em bytes + índice esparso (uma entrada a cada N mensagens)."""
    def __init__(self, a_cada=3):
        self.log, self.offset, self.a_cada = bytearray(), 0, a_cada
        self.indice = []                       # (offset, posição em bytes)

    def anexar(self, texto):
        if self.offset % self.a_cada == 0:
            self.indice.append((self.offset, len(self.log)))
        dados = texto.encode()
        self.log += len(dados).to_bytes(4, 'big') + dados
        self.offset += 1

    def ler(self, alvo):
        i = bisect.bisect_right(self.indice, (alvo, float('inf'))) - 1
        offset, pos = self.indice[i]
        while True:                            # varre só um trecho curto
            n = int.from_bytes(self.log[pos:pos + 4], 'big')
            if offset == alvo:
                return self.log[pos + 4:pos + 4 + n].decode()
            pos, offset = pos + 4 + n, offset + 1

s = Segmento()
for i in range(10):
    s.anexar(f'evento-{i}')
print(s.ler(7))       # => evento-7
print(len(s.indice))  # => 4
```

É a mesma ideia dos arquivos `.log` e `.index` do Kafka: o índice é pequeno, cabe na memória e aponta para perto.

## Medir no seu ambiente

```bash
bin/kafka-producer-perf-test.sh --topic teste --num-records 1000000 \
  --record-size 200 --throughput -1 \
  --producer-props bootstrap.servers=localhost:9092 acks=all linger.ms=5
```

Compare sempre com o mesmo `acks`: `acks=1` parece mais rápido porque promete menos.

## Referências

- [Kafka: Design (persistência e eficiência)](https://kafka.apache.org/documentation/#design)
- [`sendfile(2)`](https://man7.org/linux/man-pages/man2/sendfile.2.html)
- Veja também: [Guia completo do Kafka](../../architectural-patterns/queue-fila-mensageria/apache-kafka.md), [Filas](../queues.md)
