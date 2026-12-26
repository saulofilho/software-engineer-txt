# Redmine: tipos, categorias e prioridades

Três formas de classificar uma tarefa, e quando usar cada uma.

## Tipos de Tarefas

- **Modelo**: `Tracker`
- **Descrição**: Os tipos de tarefas (ou rastreadores) são categorias que ajudam a classificar as tarefas de acordo com seu propósito ou natureza. Isso permite que a equipe identifique rapidamente o tipo de trabalho que precisa ser realizado.
- **Exemplo**: No projeto "App de Gestão", você pode ter os seguintes tipos de tarefas:
    - **Bug**: Para relatar e rastrear erros encontrados no software.
    - **Nova Funcionalidade**: Para solicitar e gerenciar o desenvolvimento de novas funcionalidades no aplicativo.
    - **Melhoria**: Para melhorias em funcionalidades existentes.
    - **Tarefa**: Para trabalhos gerais que não se enquadram nas outras categorias.

## Categorias

- **Modelo**: `IssueCategory`
- **Descrição**: As categorias permitem agrupar tarefas dentro de um projeto de uma maneira que facilite a organização e a visualização. Elas podem ser usadas para classificar as tarefas com base em critérios específicos, como área de trabalho ou tipo de atividade.
- **Exemplo**: No projeto "App de Gestão", você pode criar categorias como:
    - **Frontend**: Para tarefas relacionadas à interface do usuário e design.
    - **Backend**: Para tarefas relacionadas à lógica do servidor e banco de dados.
    - **Documentação**: Para tarefas que envolvem a criação ou atualização de documentos.

## Prioridade das Tarefas

- **Modelo**: `IssuePriority`
- **Descrição**: A prioridade das tarefas indica a importância ou urgência de uma tarefa em comparação com outras. As prioridades ajudam a equipe a focar nas tarefas mais críticas primeiro.
- **Exemplo**: No projeto "App de Gestão", você pode definir as seguintes prioridades:
    - **Alta**: Tarefas que precisam ser resolvidas imediatamente, como um bug crítico que impede o funcionamento do aplicativo.
    - **Média**: Tarefas que são importantes, mas não urgentes, como a implementação de uma nova funcionalidade que pode ser concluída na próxima sprint.
    - **Baixa**: Tarefas que têm pouca urgência, como melhorias que podem ser feitas em uma versão futura do aplicativo.

## Resumo Prático

- **Tipos de Tarefas** ajudam a categorizar o trabalho de acordo com seu propósito (ex: Bug, Nova Funcionalidade, Melhoria).
- **Categorias** permitem organizar tarefas com base em critérios como área de trabalho (ex: Frontend, Backend, Documentação).
- **Prioridades** ajudam a identificar a urgência e a importância das tarefas (ex: Alta, Média, Baixa), o que facilita a gestão do tempo e recursos da equipe.

Esses elementos são essenciais para garantir que a equipe de projeto tenha clareza sobre o que precisa ser feito, como priorizar o trabalho e como organizar as tarefas de maneira eficaz.

---

## Como decidir

| | Tipo (*tracker*) | Categoria | Prioridade | Campo personalizado |
| --- | --- | --- | --- | --- |
| Responde | Que trabalho é este? | Em que parte do produto? | Quão urgente? | Qualquer outra coisa |
| Vale para | Toda a instalação | Um projeto | Toda a instalação | Você escolhe |
| Muda o fluxo? | Sim, cada tipo tem seu workflow | Não | Não | Não |
| Extra | Campos próprios | Pode ter responsável padrão | Cor na lista | Filtro e relatório |

Crie um **tipo** novo só quando o fluxo ou os campos forem diferentes. "Bug do Frontend" não é tipo: é tipo Bug, categoria Frontend.

## Criar tarefa pela API com os três

```bash
curl -X POST "$REDMINE_URL/issues.json" \
  -H "X-Redmine-API-Key: $REDMINE_API_KEY" -H "Content-Type: application/json" \
  -d '{"issue": {"project_id": "app", "tracker_id": 1, "category_id": 7,
       "priority_id": 3, "subject": "Botão salvar não responde"}}'
```

Os números vêm de `/trackers.json`, `/projects/app/issue_categories.json` e `/enumerations/issue_priorities.json`.

## Armadilhas

- **Tudo é prioridade alta**: então nada é. Combine um limite ou ordene uma lista única.
- **Categoria com nome de pessoa**: use o campo responsável.

## Referências

- [Redmine: tarefas](https://www.redmine.org/projects/redmine/wiki/RedmineIssues)
- Veja também: [modelos](models.md), [Scrum](../../../../agile-development/scrum/scrum.md)
