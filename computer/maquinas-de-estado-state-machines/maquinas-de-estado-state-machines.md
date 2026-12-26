# Guia Completo de Máquinas de Estado

Este guia aborda, em nível avançado, as **Máquinas de Estado** (State Machines): modelos formais para controle de fluxo de sistemas, incluindo autômatos finitos, máquinas de estado hierárquicas, statecharts, redes de Petri e implementações em software.

---

## 1. Conceito e Motivação

* **Máquina de Estado**: modelo computacional que, em resposta a eventos, transita entre estados definidos e executa ações associadas.
* **Motivação**:

  1. Clarificar lógica de controle em sistemas reativos.
  2. Facilitar verificação e teste de comportamento.
  3. Modularizar fluxos complexos e garantir robustez.

---

## 2. Autômatos Finitos (Finite State Machines)

### 2.1 Definição Formal

Um **AFD (Autômato Finito Determinístico)** é a 5-tupla $(Q, Σ, δ, q₀, F)$:

* $Q$: conjunto finito de estados.
* $Σ$: alfabeto de símbolos/eventos.
* $δ: Q × Σ → Q$: função de transição.
* $q₀ ∈ Q$: estado inicial.
* $F ⊆ Q$: estados finais ou de aceitação.

### 2.2 Exemplo de AFD

```text
Q = {Locked, Unlocked}
Σ = {coin, push}
q₀ = Locked
F = {Unlocked}
δ:
  (Locked, coin) → Unlocked
  (Locked, push) → Locked
  (Unlocked, coin) → Unlocked
  (Unlocked, push) → Locked
```

---

## 3. Máquinas de Estado Hierárquicas (Statecharts)

* **Statecharts (Harel)**: estendem FSM com hierarquia, paralelismo e histórico.
* **Componentes**:

  * Estados compostos (contêm subestados).
  * Transições hierárquicas que atravessam níveis.
  * Estados ortogonais (regiões paralelas).
  * Pseudostados (`initial`, `history`).

### 3.1 Benefícios

1. Reduz explosão de estados (composição em árvore).
2. Modela sistemas concorrentes (regiões paralelas).
3. Facilita design visual e compartilhamento.

---

## 4. Redes de Petri

* **Petri Nets**: grafo bipartido com lugares (states) e transições.
* **Marcação**: distribuição de tokens define o estado atual.
* **Disparo de Transição**: consome tokens de lugares de entrada e produz em lugares de saída.

### 4.1 Uso Avançado

* Modelagem de concorrência, sincronização e recursos limitados.
* Análise formal de propriedades: vivacidade, alcance, deadlock.

---

## 5. Streams de Eventos e Máquinas de Estado

* **Event Sourcing** e **CQRS** geralmente usam máquinas de estado para derivar estado de agregados a partir de logs de eventos.
* **Workflow Engines** (Zeebe, Temporal) empregam state machines para orquestração de tarefas e estados de workflow.

---

## 6. Implementações em Código

### 6.1 JavaScript (xstate)

```js
// npm install xstate (versão 5)
import { createMachine, createActor } from 'xstate';

const turnstile = createMachine({
  id: 'turnstile',
  initial: 'locked',
  states: {
    locked: { on: { COIN: 'unlocked' } },
    unlocked: { on: { PUSH: 'locked' } },
  },
});

const actor = createActor(turnstile);
actor.subscribe((snapshot) => console.log(snapshot.value));
actor.start();
actor.send({ type: 'COIN' }); // unlocked
```

### 6.2 Python (transitions)

```python
from transitions import Machine

class Turnstile:
    pass

turnstile = Turnstile()
states = ['locked', 'unlocked']
transitions = [
    {'trigger': 'coin', 'source': 'locked', 'dest': 'unlocked'},
    {'trigger': 'push', 'source': 'unlocked', 'dest': 'locked'}
]

machine = Machine(model=turnstile, states=states, transitions=transitions, initial='locked')
print(turnstile.state)  # 'locked'
turnstile.coin()
print(turnstile.state)  # 'unlocked'
# Evento sem transição definida lança MachineError
```

### 6.3 Ruby (gem `state_machines`)

```ruby
# gem install state_machines (sucessora mantida da antiga state_machine)
require "state_machines"

class Turnstile
  state_machine initial: :locked do
    event(:coin) { transition locked: :unlocked }
    event(:push) { transition unlocked: :locked }

    before_transition(any => any) do |_catraca, transicao|
      puts "#{transicao.from} -> #{transicao.to} (#{transicao.event})"
    end
  end
end

t = Turnstile.new
t.state      # "locked"
t.can_push?  # false
t.coin       # imprime "locked -> unlocked (coin)" e devolve true
t.coin       # false: não há transição de unlocked por coin
t.push!      # como push, mas lança exceção se a transição for inválida
```

**Explicação**:

1. `state_machine initial: :locked` define o estado inicial.
2. `event :coin` e `:push` configuram transições de estados.
3. `before_transition` executa código antes de qualquer mudança de estado.
4. Chamadas `t.coin` e `t.push` acionam transições e ações associadas.

---

## 7. Verificação e Testes

* **Cobertura** de transições e estados através de testes unitários.
* **Model Checking**: usar SPIN, NuSMV para autômatos formais.
* **Test Driven Design**: definir testes de comportamento antes da implementação.

---

## 8. Padrões de Projeto Relacionados

* **State Pattern**: encapsula comportamentos em classes por estado, permitindo mudança de comportamento em tempo de execução.
* **Strategy Pattern**: similar ao State, mas foca seleção de algoritmo.

---

## 9. Boas Práticas

1. **Manter FSM Simples**: use hierarquia para modularizar.
2. **Documentar Visualmente**: diagramas UML e statecharts.
3. **Modularizar Implementação**: separar definição de máquina do domínio de aplicação.
4. **Definir Ações de Erro**: transições dedicadas para estados de falha.
5. **Monitorar Transições**: logs e métricas para diagnóstico.

---

## Conclusão

Máquinas de estado são fundamentais para modelar lógica de controle em sistemas reativos, oferecendo clareza e previsibilidade. Utilizando autômatos, statecharts e implementações em linguagens como Ruby, Python e JavaScript, você pode construir sistemas escaláveis, testáveis e confiáveis.

---

## Exemplo executável: pedido sem biblioteca

Uma tabela de transições já resolve muito caso real. O que **não** está na tabela é proibido:

```ruby run
class Pedido
  TransicaoInvalida = Class.new(StandardError)

  TRANSICOES = {
    pendente: { pagar: :pago, cancelar: :cancelado },
    pago:     { enviar: :enviado, cancelar: :reembolsado },
    enviado:  { entregar: :entregue }
  }.freeze

  attr_reader :estado, :historico

  def initialize
    @estado = :pendente
    @historico = []
  end

  def pode?(evento) = TRANSICOES.dig(estado, evento) ? true : false

  def disparar(evento)
    novo = TRANSICOES.dig(estado, evento) or
      raise TransicaoInvalida, "#{evento} não vale em #{estado}"
    @historico << "#{estado}->#{novo}"
    @estado = novo
  end
end

pedido = Pedido.new
puts pedido.pode?(:enviar)      # => false
puts pedido.disparar(:pagar)    # => pago
puts pedido.disparar(:cancelar) # => reembolsado
begin
  pedido.disparar(:enviar)
rescue Pedido::TransicaoInvalida => e
  puts e.message                # => enviar não vale em reembolsado
end
puts pedido.historico.join(", ") # => pendente->pago, pago->reembolsado
```

## Sinal de que você precisa de uma

Três booleanos (`pago`, `enviado`, `cancelado`) permitem oito combinações, e a maioria não faz sentido (enviado e não pago, por exemplo). Um campo `estado` só aceita os casos que existem.

## No banco: evitar duas transições ao mesmo tempo

```sql
UPDATE pedidos SET estado = 'pago'
WHERE id = 42 AND estado = 'pendente';
-- 0 linhas afetadas: outro processo mudou antes
```

Uma `CHECK (estado IN (...))` ou um tipo `ENUM` impede valor inventado.

## Armadilhas

- **Efeito colateral antes de gravar**: o e-mail sai e a transação falha. Grave primeiro; envie depois do commit.
- **Mudar o campo direto** (`update_column(:estado, ...)`) e pular a máquina.
- **Um estado para tudo**: pagamento e entrega andam em ritmos diferentes; use duas máquinas.
- **Remover um estado do código** com linhas antigas ainda nele: migre os dados antes.

## Referências

- [Harel: Statecharts, a visual formalism (1987)](https://www.sciencedirect.com/science/article/pii/0167642387900359)
- [XState: documentação](https://stately.ai/docs/xstate)
- [state_machines (Ruby)](https://github.com/state-machines/state_machines)
- [Temporal: documentação](https://docs.temporal.io/)
- Veja também: [State pattern](../../design-patterns-ou-padroes-de-projeto/design-patterns.md), [CQRS](../../architectural-patterns/architectures.md)
