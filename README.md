<a href="https://saulofilho.github.io/software-engineer-txt/">
  <img src=".github/images/atlas.png" alt="Software Engineer Atlas: o mapa das notas de estudo, com cada área em uma cor">
</a>

# Software Engineer Atlas

Meus estudos de engenharia de software: mais de 160 notas ligadas entre si, com exemplos, armadilhas e referências oficiais.

**[Abrir o atlas](https://saulofilho.github.io/software-engineer-txt/)** · [Ver o mapa](https://saulofilho.github.io/software-engineer-txt/#/mapa) · [Por onde começar](#por-onde-começar) · [Todas as áreas](#áreas)

*In English: study notes on software engineering, mostly in Portuguese. The [back-end](_data/backend/backend.md) and [Ruby on Rails](_data/ruby-on-rails/ruby-on-rails.md) interview questions are in English.*

## Por onde começar

| Trilha | Notas, em ordem |
| --- | --- |
| **Base sólida** | [Big O em 5 minutos](algorithms/big-o-notation/big-o-notation.md) → [Array](data-structures/array/array.md) → [Hash Table](data-structures/hash/hash.md) → [Recursão](recursion/recursion.md) → [Git](git/git.md) → [TDD](test/test-driven-development/test-driven-development.md) |
| **Código que dura** | [SOLID](engineering-principles/solid/solid.md) → [DRY](engineering-principles/dry/dry.md) → [Design Patterns](design-patterns-ou-padroes-de-projeto/design-patterns.md) → [Hexagonal](architectural-patterns/hexagonal/hexagonal.md) → [DDD](architectural-patterns/domain-driven-design/domain-driven-design.md) |
| **Sistemas em escala** | [APIs](apis/apis.md) → [Cache](cache/cache.md) → [Sharding](database/sharding.md) → [Filas](queues/queues.md) → [Escalabilidade](architectural-patterns/scalability.md) → [System Design](system-design/system-design.md) |
| **Entrevista técnica** | [Algoritmos](algorithms/algorithms.md) → [Resumo geral](_data/software-engineer/software-engineer.md) → [Back-end](_data/backend/backend.md) → [Ruby on Rails](_data/ruby-on-rails/ruby-on-rails.md) |

## Áreas

| Área | O que tem |
| --- | --- |
| **Algoritmos e estruturas** | [Algoritmos](algorithms/algorithms.md), [Big O](algorithms/big-o-notation/big-o.md), [árvores](data-structures/tree/tree.md), [pilhas](data-structures/stack/stack.md), [filas](data-structures/queue/queue.md) |
| **Princípios e padrões** | [SOLID](engineering-principles/solid/solid.md), [KISS](engineering-principles/kiss/kiss.md), [YAGNI](engineering-principles/yagni/yagni.md), [24 padrões de projeto](design-patterns-ou-padroes-de-projeto/design-patterns.md) |
| **Arquitetura** | [Visão geral](architectural-patterns/software-architectures.md), [microsserviços](architectural-patterns/microservices/microservices.md), [eventos](architectural-patterns/event-driven-architecture/event-driven-architecture.md), [Kafka](architectural-patterns/queue-fila-mensageria/apache-kafka.md) |
| **Linguagens e frameworks** | [Rails](backend/ruby/rails/rails.md), [Sinatra](backend/ruby/rails/sinatra.md), [Django](backend/python/django/django.md), [FastAPI](backend/python/fast-api/fastapi.md), [Flask](backend/python/flask/flask.md), [.NET](backend/c%23/dot-net.md), [React](frontend/react/react.md), [Flutter](mobile/flutter/flutter.md) |
| **Dados e filas** | [SQL](database/sql/sql.md), [PostgreSQL](database/postgres/postgres.md), [NoSQL](database/nosql/nosql.md), [Redis](database/redis/redis.md), [filas na prática](queues/queues.md) |
| **Nuvem e operação** | [AWS](cloud-computing/amazon-web-service/aws.md), [Google Cloud](cloud-computing/google-cloud-platform/gcp.md), [Kubernetes](cloud-computing/google-cloud-platform/kubernets/kubernets.md), [Terraform](iac-Infrastructure-as-code/terraform/terraform.md), [deploy](deploy/deploy.md) |
| **Segurança** | [OAuth 2.0](auth/oauth2/oauth2.md), [OpenID Connect](auth/openid-connect/openid.md), [JWT](auth/jwt/jwt.md), [cybersecurity](cyber-security/cyber-security.md), [LGPD](lgpd/lgpd.md) |
| **Sistema e ferramentas** | [Linux](cpu/linux/linux.md), [TCP](cpu/tcp/tcp.md), [DNS](cpu/server/dns.md), [concorrência](computer/concurrency/concurrency.md), [Bash](bash/bash.md), [Git](git/git.md) |
| **Inteligência artificial** | [Por onde começar](ai/ai.md), [LLMs](ai/modelo-de-linguagem/llms.md), [agentes](ai/agent/ai-agent.md), [MCP](model-context-protocol/model-context-protocol.md) |
| **Processo e testes** | [Ágil](agile-development/agile-development.md), [Scrum](agile-development/scrum/scrum.md), [TDD](test/test-driven-development/test-driven-development.md), [BDD](test/behavior-driven-development/behavior-driven-development.md) |
| **Entrevistas** | [Resumo geral](_data/software-engineer/software-engineer.md), [Ruby](_data/ruby/ruby.md), [Rails](_data/ruby-on-rails/ruby-on-rails.md), [back-end](_data/backend/backend.md) |

## O atlas

<table>
  <tr>
    <td width="50%"><img src=".github/images/leitura.png" alt="Uma nota aberta, com as áreas à esquerda e o sumário à direita"></td>
    <td width="50%"><img src=".github/images/busca.png" alt="A busca mostrando o trecho encontrado em cada nota"></td>
  </tr>
  <tr>
    <td>Leitura com sumário, código colorido e notas vizinhas</td>
    <td>Busca no texto inteiro, com <kbd>⌘K</kbd> ou <kbd>/</kbd></td>
  </tr>
</table>

O código do site está em [`wiki/`](wiki/README.md). Para rodar na sua máquina:

```bash
cd wiki && npm install && npm run dev
```

## Exemplos testados

Os blocos marcados com `run` são executados, e a saída precisa bater com os comentários `# =>`:

````markdown
```ruby run
puts [3, 1, 2].sort.first  # => 1
```
````

```bash
node scripts/check.mjs           # títulos, links entre notas e exemplos
node scripts/check.mjs --links   # testa também os endereços externos
```

O verificador precisa de Node, Ruby e Python. Os demais trechos, como os de nuvem, YAML e frameworks, são ilustrativos.

## Contribuir

Achou um erro? Cada página do atlas tem o link **Editar no GitHub**. Uma nota nova segue este formato: um título `#`, para que serve, um exemplo, as armadilhas e `## Referências` com fontes oficiais. Rode o verificador antes de abrir o pull request.

## Licença

[MIT](https://opensource.org/license/mit)
