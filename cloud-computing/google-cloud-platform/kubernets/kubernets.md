# Kubernetes

Orquestra contêineres em um conjunto de máquinas. Você declara o **estado desejado** ("três cópias desta imagem"), e ele trabalha sem parar para manter a realidade igual.

![Kubernetes](_assets/kubernetes.jpg)

## A ideia central: reconciliação

```ruby run
# Todo controlador do Kubernetes é uma versão deste laço.
def reconciliar(desejado, atuais)
  falta = desejado - atuais.size
  if falta.positive? then atuais + Array.new(falta) { |i| "novo-#{i + 1}" }
  else atuais.first(desejado)
  end
end

p reconciliar(3, ["a", "b"])      # => ["a", "b", "novo-1"]
p reconciliar(2, ["a", "b", "c"]) # => ["a", "b"]
```

Por isso apagar um Pod à mão não o elimina: o laço cria outro.

## Vocabulário

| Peça | O que é |
| --- | --- |
| **Pod** | um ou mais contêineres que vivem juntos; descartável |
| **Deployment** | mantém N Pods iguais e troca de versão aos poucos |
| **Service** | endereço fixo para um grupo de Pods |
| **Ingress / Gateway API** | entrada HTTP: domínio, caminho, TLS |
| **ConfigMap / Secret** | configuração e segredos |
| **StatefulSet** | Pods com identidade e disco próprios (bancos) |
| **Job / CronJob** | tarefas que terminam |
| **HPA** | muda o número de Pods conforme a carga |
| **Namespace** | divisão lógica do cluster |
| **Node** | a máquina |

## Exemplo pronto para produção

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
spec:
  replicas: 3
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: ghcr.io/empresa/api:1.4.2     # versão fixa, nunca :latest
          ports: [{ containerPort: 3000 }]
          envFrom: [{ secretRef: { name: api-env } }]
          resources:
            requests: { cpu: 100m, memory: 256Mi }   # reserva: decide em que node cabe
            limits: { memory: 256Mi }                # passou disso, OOMKilled
          readinessProbe:                            # pode receber tráfego?
            httpGet: { path: /ready, port: 3000 }
          livenessProbe:                             # travou? reinicie
            httpGet: { path: /live, port: 3000 }
            periodSeconds: 20
          securityContext:
            runAsNonRoot: true
            allowPrivilegeEscalation: false
---
apiVersion: v1
kind: Service
metadata:
  name: api
spec:
  selector: { app: api }
  ports: [{ port: 80, targetPort: 3000 }]
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: api }
  minReplicas: 3
  maxReplicas: 10
  metrics:
    - type: Resource
      resource: { name: cpu, target: { type: Utilization, averageUtilization: 70 } }
```

## Rodar no computador

```bash
kind create cluster
kubectl apply -f api.yaml
kubectl port-forward service/api 8080:80
```

## Investigar um problema

| Situação | Comando |
| --- | --- |
| Visão geral | `kubectl get pods -o wide` |
| `Pending`, `ImagePullBackOff` | `kubectl describe pod NOME` (veja *Events*) |
| `CrashLoopBackOff` | `kubectl logs NOME --previous` |
| Entrar no contêiner | `kubectl exec -it NOME -- sh` |
| Imagem sem shell | `kubectl debug -it NOME --image=busybox` |
| Desfazer uma versão | `kubectl rollout undo deployment/api` |

## Vale a pena?

Faz sentido com vários serviços, vários times e alguém para cuidar do cluster. **Para uma aplicação só**, Cloud Run, ECS ou uma VM com Docker Compose custam menos em dinheiro e atenção.

## Armadilhas

- **`livenessProbe` que consulta o banco:** o banco fica lento, todos os Pods reiniciam juntos e a queda piora. Dependências vão no *readiness*.
- **Sem `requests`:** o agendador lota a máquina.
- **Secret** é base64, não criptografia. Ligue a criptografia em repouso ou use um cofre externo.
- Aplicação que ignora `SIGTERM` perde requisições a cada deploy.

## Continue

[Helm](helm.md) · [OpenShift](../../red-hat/openshift/openshift.md) · [Deploy](../../../deploy/deploy.md)

## Referências

- [Kubernetes: conceitos (em português)](https://kubernetes.io/pt-br/docs/concepts/)
- [kind: Kubernetes em Docker](https://kind.sigs.k8s.io/)
- [Boas práticas de probes](https://kubernetes.io/docs/concepts/configuration/liveness-readiness-startup-probes/)
