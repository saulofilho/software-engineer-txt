# Arquitetura de Alta Demanda com Ruby on Rails

### 1. **Separação de Responsabilidades**

- **Monólito bem organizado** OU **Arquitetura modular/Service-Oriented Architecture (SOA)**.
- Ex: `app/services`, `app/jobs`, `app/serializers`, `app/interactors`.

---

### 2. **Load Balancing**

- Use um **load balancer** como:
    - **NGINX** ou **HAProxy**.
    - Em nuvem: **AWS ELB**.
- Balanceia requisições entre múltiplos containers/instâncias da aplicação.

---

### 3. **Escalabilidade Horizontal**

- Rodar múltiplas instâncias da aplicação com **Docker** ou em **Kubernetes (k8s)**.
- Usar **Rails server** eficiente (como **Puma**) em modo **cluster**.

```ruby
# config/puma.rb
workers ENV.fetch("WEB_CONCURRENCY") { 4 }   # perto do número de CPUs
preload_app!                                # divide memória entre os workers
threads_count = ENV.fetch("RAILS_MAX_THREADS") { 3 } # padrão desde o Rails 7.2
threads threads_count, threads_count

```

---

### 4. **Banco de Dados Otimizado**

- PostgreSQL (com réplicas de leitura se necessário).
- **Read/Write split**.
- **Connection Pooling** com PgBouncer.
- Indexes bem planejados.
- Query caching e uso de `includes`, `select`, `pluck` etc.

---

### 5. **Fila de Processamento Assíncrono**

- Sidekiq + Redis, ou Solid Queue (padrão do Rails 8, usa o próprio banco).
- Ex: envio de e-mails, geração de PDFs, processamento de imagens, etc.

---

### 6. **Cache Estratégico**

- **Fragment caching** no Rails (ex: `cache do ... end`).
- **Russian doll caching**.
- Usar **Redis** ou **Memcached** para:
    - Cache de páginas, dados comuns, sessões.
    - Cache de consultas caras com `Rails.cache.fetch`.

---

### 7. **CDN + Asset Pipeline**

- Servir assets estáticos via **CDN** (Cloudflare, Fastly, AWS CloudFront).
- O CDN busca os assets na própria aplicação e guarda a cópia; não é preciso enviá-los ao S3.
- Propshaft é o padrão desde o Rails 8. O Webpacker foi aposentado.

---

### 8. **Observabilidade e Monitoramento**

- Logging estruturado com Lograge.
- APMs como:
    - New Relic
    - Datadog
    - Scout APM
- Dashboards com Prometheus + Grafana.
- Alertas com Sentry ou Honeybadger.

---

### 9. **Feature Flags / Toggle**

- Permite ativar/desativar recursos sem precisar deployar.
- Gems: `flipper`, `rollout`.

---

### 10. **CD/CI**

- Deploys contínuos com GitHub Actions, GitLab CI ou CircleCI.
- Releases pequenos e reversíveis (Blue/Green deploys, canary).

---

### Exemplo em Infraestrutura (Kubernetes)

```bash
Users -> Cloudflare CDN
      -> AWS Load Balancer
         -> NGINX (Ingress Controller)
            -> Rails App (Puma) x N pods
               -> Redis (Sidekiq) x N workers
               -> PostgreSQL (RDS) + Read Replicas
               -> Redis (Cache)

```

---

## ☁️ Arquitetura Adaptada para **AWS**

### 🔹 Componentes:

| Função | Serviço AWS |
| --- | --- |
| Load Balancer | **Elastic Load Balancer (ALB)** |
| App Containers | **ECS (Fargate)** ou **EKS (Kubernetes)** |
| Banco de Dados | **RDS (PostgreSQL)** com Read Replicas |
| Cache / Session Store | **ElastiCache (Redis/Memcached)** |
| Background Jobs | **Sidekiq em ECS/EKS** |
| Armazenamento de Arquivos | **S3** |
| Assets estáticos | **CloudFront** (CDN) + S3 |
| Monitoramento | **CloudWatch**, **X-Ray**, **Sentry** |
| CI/CD | **CodePipeline** ou GitHub Actions |
| Secrets | **AWS Secrets Manager** ou **SSM Parameter Store** |

---

## ☁️ Arquitetura Adaptada para **GCP**

### 🔹 Componentes:

| Função | Serviço GCP |
| --- | --- |
| Load Balancer | **Cloud Load Balancing** |
| App Containers | **Cloud Run** (serverless) ou **GKE (Kubernetes)** |
| Banco de Dados | **Cloud SQL (PostgreSQL)** com réplicas |
| Cache / Session Store | **MemoryStore (Redis)** |
| Background Jobs | Sidekiq em GKE ou Cloud Run Jobs |
| Armazenamento de Arquivos | **Cloud Storage** |
| Assets estáticos | **Cloud CDN** + Cloud Storage |
| Monitoramento | **Cloud Monitoring** + **Error Reporting** |
| CI/CD | **Cloud Build**, GitHub Actions, GitLab CI |
| Secrets | **Secret Manager** |

---

## 🔁 Infraestrutura Comparada (Simplificada)

| Camada | AWS | GCP |
| --- | --- | --- |
| **Load Balancer** | Application Load Balancer (ALB) | Cloud Load Balancer |
| **App Layer** | ECS (Fargate) ou EKS (k8s) + Puma | Cloud Run (serverless) ou GKE (k8s) |
| **DB** | RDS (PostgreSQL) + Read Replicas | Cloud SQL (PostgreSQL) + Read Replicas |
| **Jobs** | Sidekiq via ECS/EKS | Sidekiq via GKE ou Cloud Run Jobs |
| **Cache** | ElastiCache (Redis) | MemoryStore (Redis) |
| **Armazenamento** | S3 | Cloud Storage |
| **CDN** | CloudFront | Cloud CDN |
| **Monitoring** | CloudWatch + X-Ray | Cloud Monitoring + Error Reporting |
| **Secrets** | Secrets Manager / SSM | Secret Manager |

---

## Ordem recomendada

Escalar é achar o gargalo e tirá-lo, um por vez:

1. **Meça.** Descubra o endpoint mais pesado (tempo × volume), não o mais lento.
2. **Conserte as consultas**: N+1 e índice faltando explicam a maior parte dos casos.
3. **Tire da requisição** o que pode esperar: e-mail, PDF, chamadas externas.
4. **Coloque cache** no que é lido muito e muda pouco.
5. **Acrescente instâncias** da aplicação.
6. **Réplica de leitura**; particionamento e sharding por último.

## Exemplo executável: quantas conexões o banco vai receber

O erro clássico de escalar a aplicação é derrubar o banco:

```ruby run
def conexoes(pods:, workers:, threads:, sidekiq_pods:, concorrencia:)
  pods * workers * threads + sidekiq_pods * concorrencia
end

puts conexoes(pods: 4, workers: 4, threads: 3, sidekiq_pods: 2, concorrencia: 10)   # => 68
puts conexoes(pods: 20, workers: 4, threads: 3, sidekiq_pods: 5, concorrencia: 10)  # => 290
```

O PostgreSQL vem com `max_connections = 100`. Antes de passar disso, ponha o **PgBouncer** no meio.

## Exemplo executável: capacidade pela lei de Little

```ruby run
def requisicoes_por_segundo(threads:, segundos:, uso: 0.7)
  (threads * uso / segundos).round
end

puts requisicoes_por_segundo(threads: 48, segundos: 0.2)  # => 168
puts requisicoes_por_segundo(threads: 48, segundos: 0.05) # => 672
```

Baixar a resposta de 200 para 50 ms vale o mesmo que quadruplicar os servidores.

> É um teto otimista: no CRuby, threads ajudam enquanto esperam I/O, mas só uma executa Ruby por vez em cada processo.

## Código que segura carga

```ruby
# N+1: uma consulta por pedido
Order.limit(50).each { |o| puts o.customer.name }
# Duas consultas no total
Order.includes(:customer).limit(50).each { |o| puts o.customer.name }

# Cache que não desaba quando expira
Rails.cache.fetch("home/v1", expires_in: 5.minutes, race_condition_ttl: 10.seconds) do
  HomePage.build
end

# Leitura na réplica (config/database.yml com primary e replica)
ActiveRecord::Base.connected_to(role: :reading) { Report.monthly }

# Paginação por cursor: a página 10.000 custa o mesmo que a primeira
Order.where("id < ?", params[:before]).order(id: :desc).limit(50)
```

Índice em tabela grande, sem travar as escritas:

```ruby
class AddIndexToOrders < ActiveRecord::Migration[8.0]
  disable_ddl_transaction!

  def change
    add_index :orders, [:customer_id, :created_at], algorithm: :concurrently
  end
end
```

## Proteger-se do próprio sucesso

- **Timeout** em toda chamada externa. Sem ele, um parceiro lento ocupa todas as threads.
- **Circuit breaker**: depois de muitas falhas, pare de chamar por um tempo.
- **Rate limit** por cliente (`rate_limit` do Rails ou `rack-attack`).
- **Degradar**: se as recomendações caírem, mostre a página sem elas.

## Testar carga

```js
// k6 run carga.js: só contra ambiente seu
import http from 'k6/http';
import { check } from 'k6';

export const options = {
  stages: [{ duration: '1m', target: 50 }, { duration: '3m', target: 50 }],
  thresholds: { http_req_duration: ['p(95)<300'], http_req_failed: ['rate<0.01'] },
};

export default function () {
  check(http.get('https://staging.exemplo.com/'), { 'status 200': (r) => r.status === 200 });
}
```

Olhe p95 e p99, não a média.

## Armadilhas

- **Réplica atrasada**: o usuário salva e não vê o que salvou. Leia do primário logo após uma escrita.
- **Sessão ou arquivo no disco do pod**: some quando o pod morre.
- **Cache sem plano de invalidação.**
- **Autoscaling por CPU** quando o gargalo é I/O: a fila cresce e a CPU continua baixa. Escale pelo tempo de fila.

## Referências

- [Rails Guides: Tuning Performance for Deployment](https://guides.rubyonrails.org/tuning_performance_for_deployment.html)
- [Rails Guides: Caching](https://guides.rubyonrails.org/caching_with_rails.html)
- [Rails Guides: Multiple Databases](https://guides.rubyonrails.org/active_record_multiple_databases.html)
- [Google SRE Book](https://sre.google/sre-book/table-of-contents/)
- [k6](https://grafana.com/docs/k6/latest/)
- Veja também: [Cache](../../cache/cache.md), [System design](../../system-design/system-design.md)
