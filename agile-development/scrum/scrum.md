# Scrum

Framework leve para resolver problemas complexos em **ciclos curtos**: planejar pouco, entregar, olhar o resultado, ajustar. É definido no Scrum Guide, de Ken Schwaber e Jeff Sutherland, com 13 páginas. A versão atual é a de 2020.

Apoia-se em três pilares: **transparência, inspeção e adaptação**.

## O time

Até 10 pessoas, sem subtimes e sem hierarquia. Três **responsabilidades** (o guia de 2020 deixou de chamar de papéis):

| Quem | Responde por |
| --- | --- |
| **Product Owner** | valor do produto; ordem do Product Backlog. É uma pessoa, não um comitê |
| **Scrum Master** | eficácia do time; ajuda a remover impedimentos. Não é chefe nem secretário |
| **Developers** | todos que constroem o incremento, inclusive design e testes |

## Eventos

| Evento | Duração máxima (Sprint de 1 mês) | Produz |
| --- | --- | --- |
| **Sprint** | 1 mês ou menos | um incremento pronto |
| **Sprint Planning** | 8 h | objetivo, itens e plano |
| **Daily Scrum** | 15 min | ajuste do dia, em direção ao objetivo |
| **Sprint Review** | 4 h | conversa com interessados sobre o que mudou |
| **Retrospective** | 3 h | melhorias no jeito de trabalhar |

Em sprints menores, os eventos costumam ser menores.

## Artefatos e compromissos

| Artefato | Compromisso |
| --- | --- |
| Product Backlog | **Product Goal**: para onde vamos |
| Sprint Backlog | **Sprint Goal**: por que esta sprint existe |
| Incremento | **Definition of Done**: quando está pronto |

Exemplo de Definition of Done:

- [ ] Código revisado e na branch principal
- [ ] Testes automatizados passando
- [ ] Publicado em homologação, com métrica e log
- [ ] Texto e acessibilidade conferidos

## Um item bem escrito

```text
Como cliente, quero receber o recibo por e-mail, para prestar contas na empresa.

Aceite:
- Dado um pagamento aprovado, quando ele é confirmado, então o recibo chega em até 5 min
- O PDF traz CNPJ, valor e data
- Se o e-mail falhar, o recibo continua disponível em "Meus pedidos"
```

História de usuário, pontos e *planning poker* são práticas comuns, mas **não fazem parte do Scrum**.

## Previsão com o histórico

Em vez de prometer uma data, simule com as sprints passadas:

```python run
import random

def previsao(entregas, faltam, certeza=0.85, rodadas=5000):
    sorteio = random.Random(1)
    totais = []
    for _ in range(rodadas):
        resta, sprints = faltam, 0
        while resta > 0:
            resta -= sorteio.choice(entregas)
            sprints += 1
        totais.append(sprints)
    return sorted(totais)[int(rodadas * certeza)]

historico = [6, 8, 3, 7, 9]            # itens prontos por sprint
print(-(-40 // (sum(historico) / 5)))   # => 7.0
print(previsao(historico, 40) >= 7)     # => True
```

A média diz 7 sprints, mas usar só a média costuma errar em boa parte das vezes. A simulação responde "com 85% de confiança, em até N".

## Scrum ou Kanban?

| | Scrum | Kanban |
| --- | --- | --- |
| Ritmo | sprints | fluxo contínuo |
| Limite | o que cabe na sprint | itens em andamento (WIP) |
| Mudança no meio | se não ameaçar o objetivo | a qualquer hora |
| Bom para | construir produto | suporte, operação, demanda imprevisível |

## Sinais de "Scrum de fachada"

- A Daily é relatório para o chefe.
- Sprint sem objetivo: só uma lista de tarefas.
- Nada chega a usuários no fim da sprint.
- Velocidade vira meta ou serve para comparar times. O número infla, e o valor não.
- A retrospectiva levanta os mesmos problemas todo mês.

## Referências

- [Scrum Guide em português (PDF)](https://scrumguides.org/docs/scrumguide/v2020/2020-Scrum-Guide-PortugueseBR-3.0.pdf)
- [Manifesto Ágil](https://agilemanifesto.org/iso/ptbr/manifesto.html)
- [Desenvolvimento ágil neste repositório](../agile-development.md)
