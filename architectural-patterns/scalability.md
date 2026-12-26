# Escalabilidade

Capacidade de atender mais carga **acrescentando recursos**, sem reescrever o sistema.

- **Vertical:** uma máquina maior. Simples, sem mudar o código, com teto.
- **Horizontal:** mais máquinas. Sem teto claro, mas exige que qualquer uma atenda qualquer requisição (**stateless**): sessão no Redis, arquivos no S3, nada no disco local.

## Ordem que costuma funcionar

Meça primeiro. Quase sempre o gargalo é o banco, e uma consulta sem índice não se resolve com mais servidores.

1. Índices e N+1
2. Cache
3. Trabalho pesado em fila
4. Mais instâncias da aplicação atrás de um load balancer
5. Réplicas de leitura
6. Particionar ou fazer [sharding](../database/sharding.md)

## As peças

### Load balancer

Distribui as requisições e tira de circulação quem não responde ao *health check*. ALB/NLB (AWS), NGINX, HAProxy. Detalhes em [Load Balancer](../iac-Infrastructure-as-code/load-balancer/load-balancer.md).

### Proxy reverso

Pode ser o próprio load balancer ou uma peça à parte (NGINX, Traefik, Envoy). Termina o TLS, limita taxa e roteia por caminho. No Kubernetes, é o papel do Ingress Controller ou da Gateway API.

### Redundância de banco

- **Síncrona:** o commit espera a réplica. Não perde dados, fica mais lento.
- **Assíncrona:** rápido, mas o *failover* pode perder os últimos segundos.
- PostgreSQL com Patroni, MySQL com Group Replication, MongoDB com Replica Set, ou o serviço gerenciado.

### Auto-scaling

- **Pods:** HPA, por CPU, memória ou métrica própria. O tamanho da fila é ótimo sinal para workers (KEDA faz isso).
- **Máquinas:** Cluster Autoscaler, Karpenter ou *auto-scaling groups*.
- Leva de segundos a minutos: não salva de um pico instantâneo. Deixe folga e aqueça antes de eventos previstos.

### Infraestrutura

**Terraform** cria rede, cluster e banco; **Kubernetes** mantém os contêineres; **Skaffold** ou Tilt encurtam o ciclo local.

### Comunicação

| Forma | Quando |
| --- | --- |
| HTTP/REST | padrão, público, simples |
| gRPC | interno, muito volume, contrato forte |
| Fila (SQS, RabbitMQ) | trabalho para fazer depois |
| Log de eventos (Kafka) | muitos leitores, reler o passado |
| Service mesh (Istio, Linkerd) | muitos serviços, mTLS e tráfego centralizados |

## Exemplo: quantas instâncias?

A **lei de Little** diz: requisições simultâneas = taxa × tempo de cada uma.

```ruby run
def instancias(req_por_s:, tempo_s:, threads:, folga: 0.7)
  simultaneas = req_por_s * tempo_s
  (simultaneas / (threads * folga)).ceil
end

p instancias(req_por_s: 400, tempo_s: 0.2, threads: 20)  # => 6
p instancias(req_por_s: 400, tempo_s: 0.05, threads: 20) # => 2
```

Baixar o tempo de 200 ms para 50 ms reduziu de 6 para 2 instâncias: otimizar também é escalar. A `folga` existe porque perto de 100% de uso a espera dispara.

Confira também o banco: 6 instâncias × 20 threads são 120 conexões, acima do padrão de 100 do PostgreSQL. Daí o PgBouncer.

## Armadilhas

- **Cache stampede:** a chave expira e mil requisições recalculam juntas. Use trava ou renovação antecipada.
- **Afinidade de sessão** (*sticky sessions*) esconde estado local e desequilibra a carga.
- **Média engana:** acompanhe p95 e p99.
- **Lei de Amdahl:** a parte que não paraleliza define o limite.

## Referências

- [Scalability for Dummies](https://web.archive.org/web/20221030091841/http://www.lecloud.net/tagged/scalability/chrono)
- [The Twelve-Factor App](https://12factor.net/pt_br/)
- [Google SRE Book: sobrecarga](https://sre.google/sre-book/handling-overload/)
