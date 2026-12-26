# Redmine: telas de administração e seus modelos

O que cada item do menu *Administration* guarda, e o modelo Rails por trás dele.

## 1. Projetos

- **Modelo**: `Project`
- **Descrição**: Representa um projeto específico no Redmine. Cada projeto pode ter suas próprias tarefas, membros, versões, etc.

## 2. Usuários

- **Modelo**: `User`
- **Descrição**: Representa os usuários do sistema. Os usuários podem ser atribuídos a projetos, tarefas e podem ter diferentes papéis.

## 3. Grupos

- **Modelo**: `Group`
- **Descrição**: Os grupos são utilizados para organizar usuários. `Group` e `User` herdam de `Principal`, e por isso os dois podem ser membros de um projeto.

## 4. Papéis e permissões

- **Modelo**: `Role`
- **Descrição**: Define os papéis que um usuário pode assumir dentro de um projeto, bem como as permissões associadas a esse papel.

## 5. Tipos de tarefas

- **Modelo**: `Tracker`
- **Descrição**: Representa diferentes tipos de tarefas (ou rastreadores) que podem ser criadas, como bugs, melhorias, tarefas, etc.

## 6. Situação das tarefas

- **Modelo**: `IssueStatus`
- **Descrição**: Representa o estado atual de uma tarefa, como "Novo", "Em andamento", "Concluído", etc.

## 7. Fluxo de trabalho

- **Modelos**: `WorkflowTransition` (mudanças de status) e `WorkflowPermission` (campos obrigatórios ou só leitura)
- **Descrição**: Define as transições possíveis entre os status das tarefas e as permissões para esses estados dentro de um projeto.

## 8. Campos personalizados

- **Modelo**: `CustomField`
- **Descrição**: Permitem que os usuários adicionem campos adicionais a diferentes modelos (como tarefas, projetos, etc.) para capturar informações específicas que não estão disponíveis nos campos padrão.

## 9. Tipos & Categorias

- **Modelos**: `IssueCategory` (para tarefas) e `Version` (para versões de projeto)
- **Descrição**: Categorias podem ser usadas para classificar tarefas dentro de um projeto, enquanto versões representam marcos ou lançamentos de um projeto.

## 10. Configurações

- **Modelo**: `Setting`, uma linha por chave: `Setting.app_title`, `Setting.per_page_options`. O SMTP fica fora do banco, em `config/configuration.yml`.

## 11. Autenticação LDAP

- **Modelo**: `AuthSourceLdap` (herda de `AuthSource`).
- **Descrição**: Permite que os usuários façam login usando credenciais de um diretório LDAP.

## 12. Plugins

- **Modelo**: Não há um modelo específico, mas os plugins podem adicionar novos modelos e funcionalidades ao Redmine.
- **Descrição**: Extensões que adicionam funcionalidades ao Redmine, como novos tipos de relatórios, integrações com outras ferramentas, etc.

## 13. Informações

- **Descrição**: Isso pode se referir a várias informações gerais que podem ser armazenadas em diferentes modelos, como relatórios, histórico de atividades, etc.

---

## Ver no console

```ruby
# RAILS_ENV=production bundle exec rails console --sandbox  (desfaz tudo ao sair)
User.active.count
Project.active.pluck(:identifier, :name)

# Quem pode o quê em um projeto
Project.find("app").members.includes(:principal, :roles).map { |m| [m.principal.name, m.roles.map(&:name)] }

# Transições permitidas para um papel e um tipo
WorkflowTransition.where(role_id: 3, tracker_id: 1).pluck(:old_status_id, :new_status_id)
```

O `--sandbox` evita estragos enquanto você explora.

## Ordem sugerida para configurar do zero

1. Status e tipos (*trackers*).
2. Papéis e permissões.
3. Workflow para cada par papel + tipo.
4. Campos personalizados.
5. Grupos.
6. Projetos.

## Referências

- [Redmine: administração](https://www.redmine.org/projects/redmine/wiki/Guide)
- Veja também: [Guia do Redmine](../redmine.md), [modelos](models.md)
