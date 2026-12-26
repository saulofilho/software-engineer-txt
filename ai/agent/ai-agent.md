# Guia Completo de Agentes de IA (AI Agents)

Este guia aborda, em nível avançado, **Agentes de IA**: sistemas autônomos que utilizam modelos de linguagem (LLMs) e outras técnicas para perceber, planejar, agir e aprender em ambientes diversos.

---

## 1. Definição e Motivação

* **Agente de IA**: software ou robô que percebe seu ambiente, toma decisões e executa ações para atingir objetivos específicos, frequentemente utilizando aprendizagens de máquina e modelos de linguagem.
* **Motivação**:

  * Automatizar tarefas complexas e repetitivas.
  * Auxiliar usuários com linguagem natural.
  * Integrar múltiplas ferramentas e dados.

---

## 2. Arquitetura Geral

1. **Percepção**: captura de entrada (texto, áudio, dados, APIs).
2. **Processamento**: LLM para entendimento e geração de instruções (NLU/NLG).
3. **Planejamento**: decomposição de tarefas em passos (Chain of Thought, Plan-and-Solve).
4. **Execução**: uso de *tooling* (APIs, scripts, automações).
5. **Memória**: armazenamento de contexto e histórico (vetores, DB).
6. **Aprendizagem**: ajuste a partir do uso: melhorar prompts, ferramentas e exemplos com base nas falhas. (RLHF é etapa de treino do modelo, não algo que o agente faz sozinho.)

---

## 3. Componentes Principais

| Componente           | Função                                                                         |
| -------------------- | ------------------------------------------------------------------------------ |
| **LLM Core**         | Geração/compreensão de texto via GPT, LLaMA, etc.                              |
| **Planner**          | Algoritmos para dividir tarefas e gerar sequência de ações (ReAct, Reflexion). |
| **Executor/Toolkit** | SDKs e APIs para executar ações (HTTP, SQL, shell, bibliotecas).               |
| **Memory Store**     | Vetorização (Chroma, FAISS) e bancos de fatos (Redis, Postgres).               |
| **Orquestrador**     | Pipeline de chamadas e gerenciamento de fluxo (LangChain, Airflow).            |
| **Retrieval**        | Busca de conhecimento em documentos via RAG (vector search + LLM).             |
| **Safety Layer**     | Validação de segurança e políticas (guardrails, input sanitization).           |

---

## 4. Padrões de Design

### 4.1 Chain of Thought (CoT)

* Pedir que o modelo raciocine por etapas. Modelos de raciocínio atuais já fazem isso por conta própria.

### 4.2 ReAct (Reasoning + Action)

* Intercalar raciocínio (pensar) e ações (tool use) para soluções iterativas.

### 4.3 Plan-and-Solve

* Primeiro gerar plano de alto nível; depois executar cada passo.

### 4.4 Loop de Feedback

* Avaliar resultados das ações e refinar plano ou prompt (self-correction).

---

## 5. Ferramentas e Frameworks

| Ferramenta     | Descrição                                      |
| -------------- | ---------------------------------------------- |
| **LangChain**  | Framework para criação de pipelines LLM-based. |
| **LangGraph**  | Agentes como grafo de estados, com pausa e retomada. |
| **SDKs dos fornecedores** | OpenAI Agents SDK, Claude Agent SDK, Google ADK. |
| **Haystack**   | RAG & document QA com vetores e LLMs.          |
| **LlamaIndex** | Construção de índices e queries sobre dados.   |
| **Petals**     | Execução descentralizada de LLMs.              |

---

## 6. Exemplos Práticos

### 6.1 O laço de um agente, sem framework

Um agente é um **laço**: o modelo pede uma ferramenta, seu código executa e devolve o resultado, até o modelo responder. Aqui o modelo é falso (um roteiro fixo), para o exemplo rodar sem API:

```python run
import json

def buscar_pedido(pedido_id: int) -> dict:
    pedidos = {42: {'status': 'enviado', 'total': 129}}
    if pedido_id not in pedidos:
        raise ValueError(f'pedido {pedido_id} não existe')
    return pedidos[pedido_id]

FERRAMENTAS = {'buscar_pedido': buscar_pedido}

def modelo_falso(mensagens):
    """No lugar da API: devolve um pedido de ferramenta ou a resposta final."""
    ultima = mensagens[-1]
    if ultima['role'] == 'user':
        return {'ferramenta': 'buscar_pedido', 'args': {'pedido_id': 41}}
    if 'não existe' in ultima['content']:
        return {'ferramenta': 'buscar_pedido', 'args': {'pedido_id': 42}}
    return {'texto': 'O pedido 42 foi ' + json.loads(ultima['content'])['status'] + '.'}

def rodar(pergunta, modelo, max_passos=5):
    mensagens = [{'role': 'user', 'content': pergunta}]
    for passo in range(1, max_passos + 1):
        r = modelo(mensagens)
        if 'texto' in r:
            return f"{r['texto']} (passo {passo})"
        try:
            f = FERRAMENTAS[r['ferramenta']]          # só o que está na lista
            resultado = json.dumps(f(**r['args']))
        except Exception as e:                        # o erro volta para o modelo
            resultado = f'erro: {e}'
        mensagens += [{'role': 'assistant', 'content': json.dumps(r)},
                      {'role': 'tool', 'content': resultado}]
    return 'parei: limite de passos'

print(rodar('Onde está meu pedido?', modelo_falso))
# => O pedido 42 foi enviado. (passo 3)
print(rodar('Oi', lambda m: {'ferramenta': 'apagar_tudo', 'args': {}}))
# => parei: limite de passos
```

Está tudo aí: lista fechada de ferramentas, erro devolvido como texto para o modelo se corrigir e **limite de passos**. Um framework acrescenta conveniência, não mágica.

### 6.2 Uma calculadora sem `eval`

`eval(texto_do_modelo)` executa qualquer código Python. Interprete só o que você permite:

```python run
import ast, operator

OPS = {ast.Add: operator.add, ast.Sub: operator.sub, ast.Mult: operator.mul,
       ast.Div: operator.truediv, ast.USub: operator.neg}

def calcular(expressao: str):
    def v(no):
        if isinstance(no, ast.Constant) and type(no.value) in (int, float):
            return no.value
        if isinstance(no, ast.BinOp) and type(no.op) in OPS:
            return OPS[type(no.op)](v(no.left), v(no.right))
        if isinstance(no, ast.UnaryOp) and type(no.op) in OPS:
            return OPS[type(no.op)](v(no.operand))
        raise ValueError('expressão não permitida')
    return v(ast.parse(expressao, mode='eval').body)

print(calcular('2 * (3 + 4)'))  # => 14
try:
    calcular("__import__('os').system('ls')")
except ValueError as e:
    print(e)                    # => expressão não permitida
```

### 6.3 Descrever bem uma ferramenta

O modelo só conhece a ferramenta pela descrição. Ela é parte do prompt:

```json
{
  "name": "buscar_pedido",
  "description": "Busca um pedido pelo número. Use quando a pessoa perguntar sobre entrega ou pagamento. Não use para produtos.",
  "input_schema": {
    "type": "object",
    "properties": {
      "pedido_id": { "type": "integer", "description": "Número do pedido, por exemplo 42" }
    },
    "required": ["pedido_id"]
  }
}
```

---

## 7. Segurança e Governança

* **Guardrails**: limites aplicados **no código** da ferramenta, não só pedidos no prompt.
* **Rate Limiting**: evitar abusos de API e cargas altas.
* **Verificação de Input/Output**: sanitizar entradas e avaliar outputs.
* **Auditoria**: logs de prompts, ações executadas e resultados.

---

## 8. Treinamento e Aprimoramento

* **Fine-tuning**: adaptar LLM ao domínio via LoRA ou API.
* **RLHF**: alinhar comportamentos com feedback humano.
* **Prompt Engineering**: templates, few-shot examples, contextualização.

---

## 9. Integração em Arquiteturas

* **Microserviços**: agentes expostos via API REST/gRPC.
* **Event-driven**: agentes acionados por mensagens (Kafka, RabbitMQ).
* **Serverless**: deploy de agentes em Cloud Functions ou Lambdas.

---

## 10. Testes de Agentes

* **Unit Tests**: mock de LLM e tools.
* **E2E Tests**: cenários de conversação e validação de ações.
* **Simulações**: runners que simulam ambiente real.

---

## 11. Boas Práticas

1. **Modularize tools**: cada ação como serviço independente.
2. **Versionamento de agente**: git tags para código e prompts.
3. **Monitorar custos de API**: tokens consumidos.
4. **Fallbacks**: planos de contingência se LLM falhar.
5. **Documentar flows**: diagramas de decisão e pipelines.
6. **Atualizações periódicas**: reindexar documentos e reavaliar prompts a cada troca de modelo.

---

## Conclusão

Agentes de IA representam a convergência entre LLMs, tool use e sistemas orquestrados, permitindo automações sofisticadas e interações naturais. A adoção de padrões como ReAct e RAG, combinada a governança robusta e pipelines de CI/CD, é essencial para construir agentes confiáveis, eficientes e seguros.

---

## Fluxo fixo ou agente?

| | Fluxo fixo (código decide) | Agente (modelo decide) |
| --- | --- | --- |
| Passos | Conhecidos | Variam conforme o caso |
| Custo e tempo | Previsíveis | Variáveis |
| Depurar | Fácil | Exige gravar cada passo |
| Exemplo | Resumir → traduzir → enviar | Investigar um erro num repositório |

Comece pelo fluxo fixo. Passe a agente só quando não der para escrever os passos antes.

## A combinação perigosa

O risco é alto quando o mesmo agente tem as três coisas:

1. acesso a **dados privados**;
2. contato com **conteúdo não confiável** (e-mail, site, ticket);
3. um jeito de **enviar para fora** (HTTP, e-mail, link).

Um texto escondido numa página pode mandar o agente vazar os dados. Pedir "ignore instruções maliciosas" não resolve. **Retire uma das três.**

## Classificar ações

| Tipo | Exemplo | Política |
| --- | --- | --- |
| Leitura | Buscar pedido | Automática |
| Reversível | Criar rascunho | Automática, com registro |
| Irreversível ou externa | Pagar, apagar, enviar | Aprovação de uma pessoa, mostrando os dados exatos |

Dê ao agente a permissão **de quem pediu**, nunca uma conta de administrador.

## Armadilhas

- **Sem limite** de passos, tempo e gasto: um laço pode rodar a noite toda.
- **Ferramentas demais**: o modelo se confunde. Poucas, com nomes claros.
- **Resultado gigante** de ferramenta enche o contexto. Pagine e resuma.
- **Repetir ação com efeito** depois de um timeout: use chave de idempotência.
- **Testar só a resposta final**: verifique o **estado** (o pedido foi mesmo cancelado?).

## Referências

- [ReAct (2022)](https://arxiv.org/abs/2210.03629)
- [Anthropic: Building Effective Agents](https://www.anthropic.com/engineering/building-effective-agents)
- [Simon Willison: The lethal trifecta](https://simonwillison.net/2025/Jun/16/the-lethal-trifecta/)
- [OWASP: Agentic Security](https://genai.owasp.org/initiatives/agentic-security-initiative/)
- Veja também: [LLMs](../modelo-de-linguagem/llms.md), [MCP](../../model-context-protocol/model-context-protocol.md)
