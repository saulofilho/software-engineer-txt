# Microservices

Uma aplicação dividida em serviços pequenos, cada um com **seu banco**, seu ciclo de publicação e seu time. Conversam pela rede.

![Arquitetura de microsserviços](_assets/microservices-architecture.gif)

A principal vantagem é **organizacional**: times publicam sem esperar uns pelos outros. O preço é trocar chamadas de função por chamadas de rede.

## Comparação

| | Monólito | Monólito modular | Microsserviços |
| --- | --- | --- | --- |
| Publicar | tudo junto | tudo junto | cada um sozinho |
| Transação | banco resolve | banco resolve | saga, consistência eventual |
| Depurar | um log | um log | rastreamento distribuído |
| Fronteiras | fáceis de furar | verificadas por ferramenta | a rede impõe |
| Bom para | começar | crescer | muitos times |

O **monólito modular** é o meio-termo que mais se esquece. Comece por ele: fronteira errada em um monólito se conserta com refatoração; entre serviços, com migração de dados.

## Sinais de que é hora

- Times travam uns aos outros na publicação.
- Uma parte precisa escalar, ou de outra tecnologia, bem diferente do resto.
- As fronteiras do domínio já estão claras ([bounded contexts](../domain-driven-design/domain-driven-design.md)).

## Padrões necessários

| Problema | Padrão |
| --- | --- |
| Uma entrada para os clientes | **API Gateway**, BFF |
| Achar os serviços | *service discovery* (DNS do Kubernetes) |
| Um serviço fora derruba os outros | **circuit breaker**, timeout, *bulkhead* |
| Transação entre serviços | [Saga](../event-driven-architecture/event-driven-architecture.md) |
| Banco e evento juntos | transactional outbox |
| Seguir uma requisição | OpenTelemetry e `trace_id` |
| Sair do monólito aos poucos | **strangler fig** |

## Exemplo: circuit breaker

Depois de algumas falhas, para de insistir por um tempo. Protege quem chama (não fica pendurado) e quem está fora (consegue se recuperar).

```ruby run
class CircuitBreaker
  Aberto = Class.new(StandardError)

  def initialize(limite:, espera:, relogio: -> { Time.now.to_f })
    @limite, @espera, @relogio = limite, espera, relogio
    @falhas = 0
  end

  def call
    raise Aberto, "circuito aberto" if aberto?

    resultado = yield
    @falhas = 0
    resultado
  rescue Aberto
    raise
  rescue StandardError
    @falhas += 1
    @aberto_em = @relogio.call if @falhas >= @limite
    raise
  end

  private

  # Passada a espera, deixa uma chamada testar (meio-aberto).
  def aberto? = @falhas >= @limite && @relogio.call - @aberto_em < @espera
end

agora = 0
cb = CircuitBreaker.new(limite: 2, espera: 30, relogio: -> { agora })
tentar = lambda do |&acao|
  cb.call(&acao)
rescue StandardError => e
  e.message
end

2.times { puts tentar.call { raise "timeout" } }
puts tentar.call { "ok" } # nem chega a chamar
agora = 31
puts tentar.call { "ok" }
# => timeout
# => timeout
# => circuito aberto
# => ok
```

## A conta da disponibilidade

Se uma requisição depende de 10 serviços em cadeia, cada um com 99,9%, o total é 0,999¹⁰ ≈ **99,0%**: sete horas fora por mês, em vez de 43 minutos. Prefira comunicação assíncrona e respostas parciais.

## Armadilhas

- **Monólito distribuído:** serviços que precisam ser publicados juntos. Você paga os dois preços.
- **Banco compartilhado:** acopla todos pela tabela.
- **Nanosserviços:** um por entidade, com dezenas de chamadas para montar uma tela.
- **Retry sem limite** transforma lentidão em queda. Use *backoff* com variação aleatória (*jitter*).

## Referências

- [Microservices (James Lewis e Martin Fowler)](https://martinfowler.com/articles/microservices.html)
- [MonolithFirst (Martin Fowler)](https://martinfowler.com/bliki/MonolithFirst.html)
- [Catálogo de padrões (microservices.io)](https://microservices.io/patterns/)
- [Under Deconstruction: o monólito modular da Shopify](https://shopify.engineering/shopify-monolith)
