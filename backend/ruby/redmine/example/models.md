# Redmine: modelos de dados

Os principais modelos, suas colunas e como se ligam. Confira a sua versão com `Issue.column_names` no console.

## Modelos e atributos

1. **User (Usuário)**
    - id
    - login
    - hashed_password (e `salt`)
    - firstname
    - lastname
    - admin
    - status
    - created_on
    - updated_on
2. **Project (Projeto)**
    - id
    - name
    - identifier
    - description
    - homepage
    - is_public
    - parent_id
    - created_on
    - updated_on
3. **Issue (Tarefa)**
    - id
    - project_id
    - subject
    - description
    - tracker_id
    - status_id
    - priority_id
    - assigned_to_id
    - author_id
    - start_date
    - due_date
    - created_on
    - updated_on
4. **Tracker (Rastreadores)**
    - id
    - name
    - position
    - default_status_id
5. **IssueStatus (Status)**
    - id
    - name
    - is_closed
6. **IssuePriority (Prioridade, tabela `enumerations`)**
    - id
    - name
    - position
7. **Version (Versão)**
    - id
    - project_id
    - name
    - description
    - effective_date
    - created_on
    - updated_on
8. **TimeEntry (Registro de Tempo)**
    - id
    - project_id
    - issue_id
    - user_id
    - hours
    - comments
    - spent_on
    - created_on
    - updated_on
9. **Member (Membro)**
    - id
    - project_id
    - user_id
    - papéis pela tabela `member_roles`
10. **Role (Função)**
    - id
    - name
    - position
    - assignable

## Diagrama ER (Entidade-Relacionamento)

Abaixo está uma descrição textual simplificada de como você poderia estruturar um diagrama ER:

- **User** pode estar associado a várias **Members**.
- **Project** pode ter várias **Members** e **Issues**.
- **Issue** pode ter um **User** atribuído, um **Status**, um **Tracker**, uma **Priority** e pode estar relacionada a um **Version**.
- **TimeEntry** é associado a um **User**, um **Project** e uma **Issue**.

---

```mermaid
erDiagram
    PROJECT ||--o{ ISSUE : tem
    PROJECT ||--o{ MEMBER : tem
    PROJECT ||--o{ VERSION : planeja
    PROJECT ||--o{ PROJECT : subprojetos
    USER ||--o{ MEMBER : participa
    MEMBER }o--o{ ROLE : member_roles
    ISSUE }o--|| TRACKER : tipo
    ISSUE }o--|| ISSUE_STATUS : situacao
    ISSUE }o--o| VERSION : fixed_version
    ISSUE ||--o{ JOURNAL : historico
    ISSUE ||--o{ TIME_ENTRY : horas
    ISSUE ||--o{ ISSUE : subtarefas
```

Os e-mails ficam em `email_addresses`, e as alterações de uma tarefa em `journals` e `journal_details`.

## Consultas úteis

```ruby
# Atrasadas, por responsável
Issue.open.where("due_date < ?", Date.current).joins(:assigned_to).group("users.login").count

# Horas do mês por projeto
TimeEntry.where(spent_on: Date.current.all_month).joins(:project).group("projects.name").sum(:hours)

# Tempo médio até fechar, em dias (PostgreSQL)
Issue.where.not(closed_on: nil).average("EXTRACT(EPOCH FROM closed_on - created_on) / 86400")
```

Num plugin, sempre passe por `Issue.visible`: sem ele, a consulta mostra tarefas de projetos privados.

## Referências

- [Redmine: código-fonte dos modelos](https://github.com/redmine/redmine/tree/master/app/models)
- Veja também: [Guia do Redmine](../redmine.md)
