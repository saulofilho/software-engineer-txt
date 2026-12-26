# DDD + Hexagonal: sempre vale a pena?

Relato: num projeto de pagamento com poucos usuários e requisitos simples, o time adotou [DDD](../domain-driven-design/domain-driven-design.md) e [Arquitetura Hexagonal](../hexagonal/hexagonal.md) logo de cara. As duas são excelentes, nos contextos certos.

| Vale a pena | Não vale |
| --- | --- |
| Domínio complexo, cheio de regras e exceções | Projeto simples ou MVP |
| Regras que mudam com frequência | Poucos usuários, escopo baixo, prazo curto |
| Muitas integrações (bancos, APIs, filas) | Sem regra de negócio relevante |
| Precisa testar com as dependências isoladas | Time pequeno ou sem familiaridade |

## O custo, contado

Adicionar o campo "telefone" ao cadastro de cliente:

| MVC | Hexagonal completa |
| --- | --- |
| migration | migration |
| permitir o parâmetro | modelo de persistência |
| campo na view | entidade |
| | mapeador persistência ↔ entidade |
| | comando do caso de uso |
| | DTO de entrada e de saída |
| | controller |

Se o campo não tem regra, quatro desses passos só copiam dados.

## Caminho do meio

1. Comece com o framework, do jeito dele.
2. Quando uma regra ficar difícil de testar ou de entender, **extraia só ela** para um objeto puro.
3. Ponha uma porta só onde há algo externo de fato: o gateway de pagamento, por exemplo.
4. Deixe o cadastro de telefone em paz.

A arquitetura é uma decisão do projeto e deve servir a ele, não o contrário. Registre o motivo em um **ADR** (*Architecture Decision Record*): contexto, decisão, consequências. Daqui a um ano, alguém vai perguntar por quê.

## Referências

- [Documenting Architecture Decisions (Michael Nygard)](https://www.cognitect.com/blog/2011/11/15/documenting-architecture-decisions)
- [KISS](../../engineering-principles/kiss/kiss.md) e [YAGNI](../../engineering-principles/yagni/yagni.md)
