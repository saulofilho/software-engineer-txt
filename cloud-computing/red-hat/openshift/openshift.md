# Guia Completo de OpenShift

Este guia apresenta, de forma detalhada e avançada, o **Red Hat OpenShift**, plataforma de containers corporativa baseada em Kubernetes, cobrindo arquitetura, instalação, operações, segurança, CI/CD e boas práticas.

---

## 1. O que é OpenShift?

* Plataforma de containers empresarial, desenvolvida pela Red Hat, que estende o Kubernetes com funcionalidades de PaaS (Platform as a Service).
* Inclui:

  * **OKD**, a distribuição comunitária.
  * **OpenShift Container Platform** (OCP) versão suportada pela Red Hat.
* Objetivos:

  1. Simplificar deploy e gerenciamento de aplicações em containers.
  2. Integrar pipelines de build, deploy e observabilidade.
  3. Garantir segurança e governança corporativa.

---

## 2. Arquitetura

### 2.1 Componentes Principais

* **Control Plane**:

  * API Server, Controller Manager, Scheduler, etcd.
* **Worker Nodes**:

  * kubelet, CRI-O (o Docker saiu no OpenShift 4) e a rede OVN-Kubernetes.
* **Ingress & Routers**:

  * HAProxy ou Routes para expor serviços externamente.
* **Registry Interno**:

  * Armazena imagens de containers construídas.
* **Operators**:

  * Gerenciam ciclo de vida de componentes (Prometheus, Kafka, etc.).
* **Pipelines (Tekton)**:

  * Integração com CI/CD.

### 2.2 SDN e NetworkPolicies

* **OVN-Kubernetes**: plugin de rede padrão desde a versão 4.12; suporta NetworkPolicy, IPv6 e criptografia entre nós.
* **OpenShift SDN**: o plugin antigo. Foi removido na 4.17; clusters que ainda o usam precisam migrar antes de atualizar.

---

## 3. Instalação e Provisionamento

### 3.1 Modos de Instalação

1. **IPI (Installer Provisioned Infrastructure)**:

   * Provisiona automaticamente infra em AWS, Azure, GCP, VMware.
2. **UPI (User Provisioned Infrastructure)**:

   * O usuário configura rede, DNS, storage, depois instala.

### 3.2 Requisitos

* **Hardware**:

   * Mínimo: 3 nós de control plane (4 vCPU, 16 GB cada) e 2 workers (2 vCPU, 8 GB cada). Para estudar, use o OpenShift Local.
* **Rede**:

  * DNS wildcard, load balancer para API e ingress.
* **Armazenamento**:

  * Qualquer provedor CSI (EBS, Azure Disk, Ceph via OpenShift Data Foundation, NFS).

### 3.3 Passos Básicos (IPI em AWS)

1. **Pré-requisitos**: AWS CLI configurado, domínio configurado no Route 53.
2. **Download do instalador**:

   ```bash
   curl -LO https://mirror.openshift.com/pub/openshift-v4/clients/ocp/stable/openshift-install-linux.tar.gz
   tar -xzf openshift-install-linux.tar.gz
   ```
3. **Criar o `install-config.yaml`**: `./openshift-install create install-config`. Guarde uma cópia; o instalador consome o arquivo.
4. **Executar**:

   ```bash
   ./openshift-install create cluster
   ```
5. **Acessar Console**: `https://console-openshift-console.apps.<cluster>.<domínio>`

---

## 4. Gerenciamento de Recursos

### 4.1 `oc` CLI

* Comandos essenciais:

  * `oc login`, `oc get pods|svc|routes|projects`.
  * `oc new-project`, `oc adm policy`.
  * `oc apply -f` para manifests YAML.

### 4.2 Projetos e Quotas

* **Namespaces** isolados por projeto.
* **ResourceQuota** e **LimitRange** para cota de CPU/memória.

### 4.3 Templates e Operators

* **Templates**: definem objetos Kubernetes via parâmetros.

  ```bash
  oc create -f template.yaml
  oc new-app mytemplate -p PARAM=value
  ```
* **Operators**: instalados via Operator Hub, gerenciam StatefulSets, etc.

---

## 5. Build e Deploy

### 5.1 BuildConfigs e ImageStreams

* **BuildConfig**: define pipeline de build (Source, Docker, S2I).
* **ImageStream**: rastreamento de tags e triggers.

### 5.2 Source-to-Image (S2I)

* Constrói imagens a partir de código-fonte e builder images.

  ```bash
  oc new-app nodejs~https://github.com/sclorg/nodejs-ex.git --name=exemplo
  ```

### 5.3 Deployments e Rollouts

* **Deployment**: o objeto padrão do Kubernetes; use este.
* **DeploymentConfig**: objeto próprio do OpenShift, obsoleto desde a 4.14.
* **Estratégias**: Recreate e RollingUpdate.

---

## 6. CI/CD com Pipelines (Tekton)

* **OpenShift Pipelines** usa Tekton.

  * **Tasks**, **Pipelines**, **PipelineRuns**.
* Integre com **GitHub Actions** ou **Jenkins**.

---

## 7. Observabilidade e Logging

### 7.1 Monitoramento

* **Prometheus Operator** e **Grafana**.
* Métricas de cluster e aplicações.

### 7.2 Logging Centralizado

* **Vector** coleta e **Loki** guarda; a consulta fica no próprio console.
* A pilha antiga (Elasticsearch, Fluentd, Kibana) foi descontinuada.

---

## 8. Segurança e Compliance

### 8.1 SecurityContextConstraints (SCC)

* Define permissões de pods (RunAsUser, SELinux).
* Configurar SCC customizadas via `oc adm`.

### 8.2 RBAC e OAuth

* **RoleBindings** e **ClusterRoleBindings**.
* Usuários federados via **LDAP**, **GitHub**, **OIDC**.

### 8.3 NetworkPolicy e Quotas

* **NetworkPolicy** para isolar tráfego.
* Quotas para limitar recursos.

---

## 9. Storage

* **PersistentVolumeClaims** com provisionamento dinâmico.
* Drivers CSI: AWS EBS, Azure Disk, CephFS, NFS.
* **OpenShift Data Foundation** para armazenamento de alto desempenho.

---

## 10. Troubleshooting e Recuperação

* **Diagnóstico**: `oc adm must-gather`, logs do API Server e kubelet.
* **Upgrade**: `oc adm upgrade`, nó a nó. A aplicação só não cai se tiver mais de uma réplica, `PodDisruptionBudget` e sondas de saúde.
* **Backups**: etcd snapshots e snapshots de PV.

---

## 11. Boas Práticas

1. **Automatizar** deploy e upgrade via GitOps (ArgoCD, Flux).
2. **Definir Quotas** para evitar negação de serviço.
3. **Usar Operators** oficiais para serviços críticos.
4. **Implementar Zero Trust**: autenticação forte e NetworkPolicy.
5. **Monitorar** SLA de aplicações e tempo de resposta.
6. **Testar DR** com restauração de etcd e PV.

---

## Conclusão

O OpenShift adiciona automação, segurança e integração a um cluster Kubernetes padrão, habilitando DevOps em grande escala. Dominar seus componentes e práticas garante operações resilientes e seguras em ambientes corporativos.

---

## O que muda em relação ao Kubernetes

| Tema | Kubernetes | OpenShift |
| --- | --- | --- |
| Isolamento | Namespace | Project (namespace com permissões iniciais) |
| Entrada HTTP | Ingress ou Gateway API, você instala o controlador | Route, com HAProxy pronto (Ingress também funciona) |
| Usuário do container | Pode ser root, se nada impedir | UID aleatório, sem root, por padrão |
| Build de imagem | Fora do cluster | BuildConfig, S2I, Pipelines |
| CLI | `kubectl` | `oc` (aceita os mesmos comandos) |

## Do código à URL

```bash
oc new-project estudos
oc new-app nodejs~https://github.com/sclorg/nodejs-ex.git --name=exemplo
oc logs -f buildconfig/exemplo
oc create route edge exemplo --service=exemplo   # HTTPS terminado no roteador
oc get route exemplo -o jsonpath='{.spec.host}'
```

## O erro mais comum: a imagem que só roda como root

O OpenShift escolhe um UID alto e aleatório, sempre no **grupo 0**. Imagens que escrevem em pastas do root falham com `Permission denied`.

```dockerfile
FROM registry.access.redhat.com/ubi9/nodejs-22
COPY --chown=1001:0 . /opt/app-root/src
RUN npm ci --omit=dev && chmod -R g=u /opt/app-root/src
USER 1001
EXPOSE 8080
CMD ["node", "server.js"]
```

`chmod g=u` dá ao grupo as permissões do dono, e a porta fica acima de 1024. Não "resolva" concedendo a SCC `anyuid`: isso desliga a proteção.

## Diagnóstico em ordem

```bash
oc get events --sort-by=.lastTimestamp | tail
oc describe pod <pod>
oc logs <pod> --previous
oc debug deployment/exemplo         # shell com a mesma imagem e configuração
oc get clusteroperators             # saúde da plataforma
```

## Referências

- [OpenShift: documentação](https://docs.redhat.com/en/documentation/openshift_container_platform/)
- [Diretrizes para criar imagens](https://docs.redhat.com/en/documentation/openshift_container_platform/4.18/html/images/creating-images)
- [OKD](https://okd.io/)
- [OpenShift Local](https://developers.redhat.com/products/openshift-local/overview)
- Veja também: [Kubernetes](../../google-cloud-platform/kubernets/kubernets.md), [Helm](../../google-cloud-platform/kubernets/helm.md), [Red Hat](../red-hat.md)
