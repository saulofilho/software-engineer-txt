# Inteligência Artificial: por onde começar

Mapa da área para quem desenvolve software, com o vocabulário e o caminho pelos estudos desta pasta.

![Conceitos de IA](_assets/ai-concepts.jpg)

## Do maior para o menor

| Termo | O que é | Exemplo |
| --- | --- | --- |
| **IA** | máquinas em tarefas que pedem inteligência | um motor de xadrez com regras |
| **Machine Learning** | aprende com dados, sem regra escrita | detectar fraude |
| **Deep Learning** | ML com redes neurais de muitas camadas | reconhecer imagem |
| **IA generativa** | cria texto, imagem, som, código | um assistente |
| **LLM** | modelo generativo de linguagem | Claude, GPT, Llama |
| **Agente** | LLM que usa ferramentas em um laço até cumprir a tarefa | assistente de código |

## Tipos de aprendizado

- **Supervisionado:** exemplos com resposta. Classificação e regressão.
- **Não supervisionado:** acha grupos sem resposta.
- **Por reforço:** tenta, recebe recompensa, ajusta.
- **Auto-supervisionado:** a resposta sai do próprio dado (prever a próxima palavra). É a base dos LLMs.

## Aprender, em 15 linhas

Treinar é ajustar números para errar menos. Aqui, o modelo descobre a regra `y = 2x + 1` só com exemplos:

```python run
dados = [(x, 2 * x + 1) for x in range(-5, 6)]
peso, vies, taxa = 0.0, 0.0, 0.01

for _ in range(1000):
    grad_p = grad_v = 0.0
    for x, y in dados:
        erro = (peso * x + vies) - y
        grad_p += 2 * erro * x / len(dados)
        grad_v += 2 * erro / len(dados)
    peso -= taxa * grad_p          # anda um pouco na direção que reduz o erro
    vies -= taxa * grad_v

print(round(peso, 2), round(vies, 2))  # => 2.0 1.0
```

Uma rede grande faz isso com bilhões de pesos.

## Preciso de um LLM?

| Problema | Comece com |
| --- | --- |
| Regra clara e estável | código comum |
| Número ou categoria a partir de tabela | regressão, *gradient boosting* |
| Achar documento parecido | busca textual e *embeddings* |
| Texto livre, muitos formatos | LLM |
| Vários passos, com consulta a sistemas | [agente](agent/ai-agent.md) |

## Como levar conhecimento ao modelo

1. **Prompt:** instruções e exemplos. Sempre o primeiro passo.
2. **RAG:** buscar trechos relevantes e pô-los no prompt. Para dados que mudam ou são privados.
3. **Ferramentas:** o modelo consulta seu sistema na hora. Veja [MCP](../model-context-protocol/model-context-protocol.md).
4. **Fine-tuning:** ensina **forma** (tom, formato), não é o melhor jeito de ensinar fatos.

## Antes de publicar

- **Avaliação:** um conjunto de casos com resposta esperada, rodado a cada mudança de prompt ou modelo. Sem isso, "melhorou" é opinião.
- **Alucinação:** peça fontes, permita "não sei", confira o que tem consequência.
- **Prompt injection:** texto de fora (página, e-mail) pode conter ordens. Não dê a esse fluxo poder de fazer estrago.
- **Privacidade:** saiba o que é enviado e guardado. Veja [LGPD](../lgpd/lgpd.md).
- **Custo e latência:** meça tokens por tarefa.

## Roteiro

1. [Modelos de linguagem (LLMs)](modelo-de-linguagem/llms.md)
2. [Agentes de IA](agent/ai-agent.md)
3. [Model Context Protocol](../model-context-protocol/model-context-protocol.md)

## Referências

- [Machine Learning Crash Course (Google)](https://developers.google.com/machine-learning/crash-course?hl=pt-br)
- [Redes neurais (3Blue1Brown)](https://www.3blue1brown.com/topics/neural-networks)
- [Hugging Face: LLM Course](https://huggingface.co/learn/llm-course)
- [OWASP Top 10 para LLMs](https://genai.owasp.org/llm-top-10/)
