# Guia Completo de Backstage

Este guia apresenta, de forma avançada, o **Backstage**, plataforma de desenvolvedor open source criada pela Spotify para gerenciar serviços, componentes e documentação em um portal unificado.

---

## 1. O que é Backstage?

* **Backstage** é uma framework para montar portais de desenvolvedor, feito em Node.js e React e extensível por plugins. É projeto da CNCF.
* **Objetivos**:

  1. **Catálogo unificado** de serviços, bibliotecas e documentação.
  2. **Automação** de scaffolding (boilerplates) via Scaffolder.
  3. **Observabilidade** integrada (monitoramento, logs, métricas).
  4. **Extensibilidade** por meio de plugins oficiais e customizados.

---

## 2. Arquitetura e Componentes Principais

* **Backstage App**: aplicação front-end React + API backend em Node.js (Framework Express).
* **Plugins**: funcionalidades modulares (Catalog, Scaffolder, TechDocs, CI/CD, Auth).
* **Catalog**: armazena metadados de entidades (Component, API, Resource) via arquivos YAML ou integração com Git.
* **Scaffolder**: gera projetos e recursos usando templates declarativos (Nunjucks).
* **TechDocs**: exibe documentação Markdown renderizada via MkDocs.
* **Identity & Auth**: integra com OAuth2, LDAP, SAML ou JWT.
* **Proxy**: back-end inclui proxy para acessos a APIs internas seguras.

---

## 3. Requisitos e Pré-requisitos

* **Node.js** em versão LTS ativa (22 ou 24).
* **Yarn** (o projeto gerado usa Yarn).
* **Docker** (opcional, para desenvolvimento com containers).
* **Git** para versionamento e ingestão de metadados.
* Acesso a **GitHub/GitLab/Bitbucket** via tokens API para integração.

---

## 4. Criação de um Backstage App

1. Crie o projeto:

   ```bash
   npx @backstage/create-app@latest
   # Preencha nome, pacote, rota base
   ```
2. Estrutura gerada:

   ```text
   my-backstage/
   ├── packages/
   │   ├── app/           # aplicação front-end
   │   └── backend/       # API backend
   ├── plugins/          # plugins customizados
   ├── catalog-info.yaml # metadados iniciais
   ├── scaffolder/       # templates de scaffolding
   ├── techdocs/         # config de documentação
   └── app-config.yaml   # configurações globais
   ```
3. Executar localmente:

   ```bash
   yarn start
   ```

   * Acesse `http://localhost:3000`

---

## 5. Configuração do Catálogo

* Adicione entidades criando `catalog-info.yaml` em cada repositório:

  ```yaml
  apiVersion: backstage.io/v1alpha1
  kind: Component
  metadata:
    name: my-service
    description: "Serviço de exemplo"
  spec:
    type: service
    lifecycle: production
    owner: group:default/pagamentos
    system: loja
    providesApis:
      - example-api
  ```
* No `app-config.yaml`, configure o `catalog` e `locations`:

  ```yaml
  catalog:
    locations:
      - type: url
        target: https://github.com/org/repo/blob/main/catalog-info.yaml
  ```
* Configure introspeção via GitHub org:

  ```yaml
  catalog:
    providers:
      github:
        minhaOrg:
          organization: my-org
          catalogPath: /catalog-info.yaml
          filters:
            branch: main
          schedule:
            frequency: { minutes: 30 }
            timeout: { minutes: 3 }
  ```

---

## 6. Desenvolvimento de Plugins

1. Gere um plugin:

   ```bash
   yarn new   # escolha frontend-plugin ou backend-plugin
   ```
2. Estrutura do plugin:

   ```text
   plugins/my-plugin/
   ├── src/
   │   ├── components/
   │   ├── routes.ts
   │   └── index.ts
   ├── package.json
   └── README.md
   ```
3. Adicione ao `app/package.json` e `backend/package.json` conforme necessário.
4. Registre no App:

   ```ts
   // packages/app/src/App.tsx
   import { MyPluginPage } from '@backstage/plugin-my-plugin';
   routes.push(<Route path="/my-plugin" element={<MyPluginPage />} />);
   ```
5. Importe no menú e personalize ícones.

---

## 7. Scaffolder Templates

* Defina templates YAML em `scaffolder/templates/my-template/template.yaml`:

  ```yaml
  apiVersion: scaffolder.backstage.io/v1beta3
  kind: Template
  metadata:
    name: node-service
    title: Novo serviço Node
  spec:
    owner: group:default/plataforma
    type: service
    parameters:
      - title: Dados do serviço
        required: [name, owner]
        properties:
          name:
            type: string
            title: Nome
            pattern: '^[a-z][a-z0-9-]+$'
          owner:
            type: string
            title: Time responsável
            ui:field: OwnerPicker
    steps:
      - id: fetch
        name: Copiar o esqueleto
        action: fetch:template
        input:
          url: ./skeleton
          values:
            name: ${{ parameters.name }}
            owner: ${{ parameters.owner }}
      - id: publish
        name: Criar o repositório
        action: publish:github
        input:
          repoUrl: github.com?owner=org&repo=${{ parameters.name }}
      - id: register
        name: Registrar no catálogo
        action: catalog:register
        input:
          repoContentsUrl: ${{ steps.publish.output.repoContentsUrl }}
          catalogInfoPath: /catalog-info.yaml
    output:
      links:
        - title: Repositório
          url: ${{ steps.publish.output.remoteUrl }}
  ```
* Acesse em **Create...** no UI.

---

## 8. TechDocs (Documentação)

* Configure MkDocs no `techdocs` plugin:

  ```yaml
  # Desenvolvimento
  techdocs:
    builder: local
    generator: { runIn: docker }
    publisher: { type: local }

  # Produção: a CI gera e publica; o Backstage só lê
  techdocs:
    builder: external
    publisher:
      type: awsS3
      awsS3: { bucketName: minha-org-techdocs }
  ```
* Em cada repositório, adicione `docs/` com `mkdocs.yml`.
* Executar:

  ```bash
  npx @techdocs/cli generate --no-docker
  npx @techdocs/cli publish --publisher-type awsS3 \
    --storage-name minha-org-techdocs --entity default/component/my-service
  ```

---

## 9. Autenticação e Autorização

* Suporta **OAuth2**, **OIDC**, **SAML**, **LDAP**.
* Exemplo GitHub OAuth:

  ```yaml
  auth:
    environment: production
    providers:
      github:
        production:
          clientId: ${GITHUB_CLIENT_ID}
          clientSecret: ${GITHUB_CLIENT_SECRET}
          signIn:
            resolvers:
              - resolver: usernameMatchingUserEntityName
  ```
* Autorização: o **permission framework** consulta uma *policy* escrita por você e decide por usuário, ação e entidade.

---

## 10. Deploy em Produção

### 10.1 Docker

* Há um Dockerfile em `packages/backend`; por padrão o backend também serve o front-end, então basta **uma** imagem.
* Compose para desenvolvimento:

  ```bash
  yarn install --immutable
  yarn tsc
  yarn build:backend
  docker image build . -f packages/backend/Dockerfile --tag backstage
  docker run -p 7007:7007 --env-file .env backstage
  ```

### 10.2 Kubernetes (Helm)

* Use **Helm chart** oficial ou **kustomize**:

  ```bash
  helm repo add backstage https://backstage.github.io/charts
  # Segredos vêm de um Secret do cluster, não de --set
  helm install backstage backstage/backstage -f values.prod.yaml
  ```

---

## 11. Observabilidade

* **Logging** e **Tracing** via **OpenTelemetry**.
* Integração com **Prometheus**, **Grafana**, **Loki** e **Tempo**.
* Exponha endpoints `/metrics` e **Health Checks**.

---

## 12. Boas Práticas e Dicas

1. **Mantenha App Config Seguro**: use Vault ou Kubernetes Secrets.
2. **Versione Entidades** no catálogo para rastreabilidade.
3. **Automatize** publicação de templates e documentação.
4. **Teste** plugins isoladamente com Jest e React Testing Library.
5. **Atualize** dependências e o Backstage com `yarn backstage-cli versions:bump` (há versão todo mês; quanto mais atraso, pior a subida).
6. **Reutilize** plugins oficiais e da comunidade antes de criar novos.
7. **Implemente** monitoramento de performance (Web Vitals).

---

## Conclusão

O Backstage facilita a descoberta, criação e operação de serviços em larga escala, centralizando informações e automação. Com sua arquitetura de plugins, é possível estender e personalizar para atender às necessidades de qualquer organização.

---

## O modelo do catálogo

| Kind | O que representa | Exemplo |
| --- | --- | --- |
| Domain | Área do negócio | Pagamentos |
| System | Conjunto que entrega uma função | Checkout |
| Component | Peça de software | `checkout-api` |
| API | Contrato entre componentes | OpenAPI do checkout |
| Resource | Infraestrutura usada | Banco `checkout-db` |
| Group / User | Quem é dono | Time Pagamentos |

```yaml
apiVersion: backstage.io/v1alpha1
kind: API
metadata:
  name: checkout
spec:
  type: openapi
  lifecycle: production
  owner: group:default/pagamentos
  definition:
    $text: ./openapi.yaml
```

Com as relações preenchidas, o portal responde "se este banco cair, quem é afetado e quem eu chamo?".

## Quando não vale a pena

Com poucos times e poucas dezenas de serviços, um README por repositório e um `CODEOWNERS` resolvem. O Backstage é um **produto interno**: precisa de gente mantendo, atualizando e ouvindo os usuários. Há versões gerenciadas para quem não quer operar.

## Armadilhas

- **Catálogo desatualizado**: ninguém confia, ninguém usa. Descubra os repositórios automaticamente e cobre o `owner` na CI.
- **Começar por plugins** em vez de por um problema. Comece por "quem é o dono deste serviço?".
- **SQLite em memória em produção**: use PostgreSQL.
- **Deixar o login de convidado ligado** fora do ambiente local.

## Referências

- [Backstage: documentação](https://backstage.io/docs/overview/what-is-backstage)
- [Modelo do catálogo](https://backstage.io/docs/features/software-catalog/system-model)
- [Escrever templates](https://backstage.io/docs/features/software-templates/writing-templates)
- [Diretório de plugins](https://backstage.io/plugins)
