# Guia Completo de Modelos de Linguagem (LLMs)

Este guia detalha, em nível avançado, os **Modelos de Linguagem de Grande Porte (LLMs)**: arquitetura, pré-treinamento, fine-tuning, inferência, avaliação, aplicações, segurança e boas práticas.

---

## 1. Introdução aos LLMs

* **LLM (Large Language Model)**: modelos de deep learning treinados em grandes corpora de texto para entender e gerar linguagem natural.
* Baseados em arquiteturas **Transformer** (Vaswani et al., 2017).
* Famílias: GPT, Claude, Gemini, Llama, Mistral, Qwen, DeepSeek. BERT e T5 vieram antes e ainda servem para classificação e embeddings.
* A lista de modelos muda a cada poucos meses. Confira a documentação do fornecedor antes de escolher.

---

## 2. Arquitetura Transformer

### 2.1 Blocos Fundamentais

1. **Embeddings**: tokens mapeados para vetores.
2. **Self-Attention**:
   $\text{Attention}(Q,K,V) = \text{softmax}(QK^T/\sqrt{d_k}) V$
3. **Multi-Head Attention**: concatenação de $h$ cabeças de atenção.
4. **Feed-Forward**: camada densa com não-linearidade.
5. **Layer Norm e Residuals**: normalização e conexões de atalho.

### 2.2 Encoder vs Decoder

* **Encoder** (BERT, etc.): bidirecional, para compreensão.
* **Decoder** (GPT): unidirecional, para geração.
* **Encoder-Decoder** (T5): seq2seq para tradução, summarização.

---

## 3. Pré-Treinamento

* **Corpus**: Common Crawl, Wikipedia, livros, código.
* **Objetivos**:

  * Máscara de tokens (BERT).
  * Next-token prediction (GPT).
  * Span corruption (T5).
* **Escala**: bilhões de parâmetros, treinamento distribuído em GPU/TPU.

---

## 4. Fine-Tuning e Adaptation

### 4.1 Fine-Tuning Supervisionado

* Ajuste de pesos em tarefas específicas com dataset rotulado.
* Exemplo: classificação, QA, NER.

### 4.2 Prompt Tuning e In-Context Learning

* **Prompt Engineering**: desenhar instruções para LLM.
* **Few-Shot**: incluir exemplos no prompt.
* **Soft Prompts**: tokens treináveis adicionados no embedding.

### 4.3 LoRA e Parameter-Efficient Tuning

* **LoRA**: congela o modelo e treina só duas matrizes pequenas por camada, cujo produto ajusta os pesos. O **QLoRA** faz isso com o modelo quantizado em 4 bits.
* **Adapter Layers**: blocos adicionais finos para cada camada.

---

## 5. Inferência e Deploy

* **Batching** e **Parallelism**: aumentar throughput.
* **Quantização**: INT8 ou 4 bits no lugar de FP16, para reduzir memória, com alguma perda de qualidade.
* **KV cache**: guarda chaves e valores já calculados; sem ele, cada token novo refaria todo o texto.
* **Distilação**: gerar modelo menor com performance similar.
* **Servidores**: vLLM, SGLang, TensorRT-LLM; `llama.cpp` e Ollama para rodar no próprio computador.

---

## 6. Avaliação de LLMs

* **Métricas Automatizadas**:

  * Perplexidade, BLEU, ROUGE.
  * Accuracy em benchmarks (GLUE, SuperGLUE).
* **Avaliação Humana**: fluência, coerência, factualidade.
* **Benchmarks**:

  * MMLU-Pro, GPQA, SWE-bench (código). Benchmarks antigos ficam saturados e podem ter vazado para o treino.
* **O mais importante**: um conjunto de testes com **os seus** casos.

---

## 7. Aplicações

* **Chatbots e Assistentes Virtuais**.
* **Geração de Código** (Copilot, CodeGen).
* **Summarização** e análise de texto.
* **Tradução Automática**.
* **Geração de Conteúdo** e personalização.

---

## 8. Memória e Recuperação (RAG)

* **RAG (Retrieval-Augmented Generation)**:

  1. **Retriever**: busca vetorial em base de documentos.
  2. **Generator**: LLM consome documentos recuperados para gerar respostas.
* **Vetores**: embeddings de modelos próprios para isso (a família Sentence-Transformers ou uma API).
* **Stores**: pgvector (PostgreSQL), FAISS, Milvus, Qdrant, Pinecone.

---

## 9. Segurança e Alinhamento

* **Mitigações**:

  * **Red teaming** e adversarial testing.
  * **Filtros de conteúdo** e moderated responses.
* **RLHF (Reinforcement Learning from Human Feedback)**:

  * Pessoas comparam respostas, um modelo de recompensa aprende a preferência e o LLM é ajustado por ela. **DPO** chega a resultado parecido sem o modelo de recompensa.
* **Hallucination**: técnicas de grounding, RAG e Fact QA.

---

## 10. Frameworks e Ferramentas

| Ferramenta                    | Função                             |
| ----------------------------- | ---------------------------------- |
| **Hugging Face Transformers** | Biblioteca LLM e pipelines         |
| **LangChain**                 | Orquestração de LLMs e ferramentas |
| **spaCy**                     | NLP, embeddings e pipelines        |
| **APIs gerenciadas**          | OpenAI, Anthropic, Google, e as nuvens (Bedrock, Vertex AI, Azure) |
| **Cohere**                    | Embeddings e geração de texto      |
| **JAX/Flax**                  | Treinamento rápido em TPU/GPU      |

---

## 11. Boas Práticas

1. **Cuidar do contexto**: mande só o que ajuda; texto a mais custa e distrai o modelo.
2. **Cache de prompt**: ponha a parte fixa no começo; muitos fornecedores cobram menos pelo prefixo repetido.
3. **Monitorar Latência e Custo**: uso de tokens e latência.
4. **Versionamento de Modelos**: rastrear updates e rollback.
5. **Documentar Prompts**: padronizar formatos e exemplos.
6. **Revisar Logs de Conversa**: identificar falhas e melhorar prompts.

---

## Conclusão

LLMs transformaram a interação com sistemas por linguagem natural. Entender sua arquitetura, métodos de fine-tuning, deploy e segurança é essencial para construir aplicações robustas e alinhadas com necessidades de usuários e negócios.

---

## Exemplo executável: atenção com três palavras

```python run
import math

def softmax(xs):
    exps = [math.exp(x - max(xs)) for x in xs]
    return [e / sum(exps) for e in exps]

def atencao(Q, K, V, causal=False):
    d, saida, pesos = len(K[0]), [], []
    for i, q in enumerate(Q):
        notas = [sum(a * b for a, b in zip(q, k)) / math.sqrt(d) for k in K]
        if causal:                       # não pode olhar para o futuro
            notas = [n if j <= i else -math.inf for j, n in enumerate(notas)]
        p = softmax(notas)
        pesos.append([round(x, 2) for x in p])
        saida.append([sum(w * v[c] for w, v in zip(p, V)) for c in range(len(V[0]))])
    return pesos, saida

# "o", "gato", "ele": vetores inventados em que "ele" se parece com "gato"
X = [[1, 0], [0, 3], [0, 2]]
pesos, _ = atencao(X, X, X, causal=True)
for linha in pesos:
    print(linha)
# => [1.0, 0.0, 0.0]
# => [0.0, 1.0, 0.0]
# => [0.01, 0.8, 0.19]
```

A última linha mostra "ele" prestando 80% da atenção em "gato". Num modelo real, `Q`, `K` e `V` são três projeções **aprendidas**, e há muitas cabeças em paralelo.

## Exemplo executável: temperatura e top-p

O modelo devolve uma nota por token. A amostragem decide qual sai:

```python run
import math

def probabilidades(notas, temperatura):
    exps = {t: math.exp(n / temperatura) for t, n in notas.items()}
    total = sum(exps.values())
    return {t: round(e / total, 2) for t, e in exps.items()}

def top_p(probs, p):
    escolhidos, soma = [], 0
    for token, prob in sorted(probs.items(), key=lambda x: -x[1]):
        escolhidos.append(token)
        soma += prob
        if soma >= p:
            return escolhidos

notas = {'azul': 3.0, 'cinza': 2.0, 'verde': 0.5}
print(probabilidades(notas, 0.3))  # => {'azul': 0.97, 'cinza': 0.03, 'verde': 0.0}
print(probabilidades(notas, 1.0))  # => {'azul': 0.69, 'cinza': 0.25, 'verde': 0.06}
print(top_p(probabilidades(notas, 1.0), 0.9))  # => ['azul', 'cinza']
```

Temperatura baixa deixa a resposta mais previsível, **não** mais verdadeira. E nem temperatura zero garante respostas idênticas em um serviço real.

## Exemplo executável: a busca do RAG

Aqui o "embedding" é só contagem de palavras; o mecanismo é o mesmo:

```python run
import math, re
from collections import Counter

docs = {
    'ferias': 'O pedido de férias deve ser feito com 30 dias de antecedência.',
    'reembolso': 'O reembolso de viagem exige nota fiscal e sai em 10 dias.',
    'senha': 'A senha expira quando há suspeita de vazamento.',
}
vetor = lambda t: Counter(p for p in re.findall(r'\w+', t.lower()) if len(p) > 3)

def cosseno(a, b):
    produto = sum(a[k] * b[k] for k in a)
    norma = math.sqrt(sum(v * v for v in a.values()) * sum(v * v for v in b.values()))
    return produto / norma if norma else 0.0

def buscar(pergunta, minimo=0.1):
    notas = sorted(((cosseno(vetor(pergunta), vetor(t)), n) for n, t in docs.items()), reverse=True)
    return [n for nota, n in notas if nota >= minimo]

print(buscar('Qual nota fiscal preciso para o reembolso?'))  # => ['reembolso']
print(buscar('Qual o cardápio de hoje?'))                    # => []
```

O segundo caso é o que mais se esquece: quando nada relevante aparece, o sistema deve dizer "não encontrei", e não deixar o modelo inventar.

## Prompt, RAG ou fine-tuning?

| Você precisa de | Comece por |
| --- | --- |
| Tom, formato, regras | Prompt com exemplos |
| Fatos que mudam ou são privados | RAG |
| Uma tarefa estreita, em volume, com modelo menor | Fine-tuning |
| Executar ações | Ferramentas: veja [Agentes](../agent/ai-agent.md) |

Fine-tuning ensina **comportamento**; é um jeito ruim de ensinar fatos.

## Avaliar sem adivinhar

1. Junte de 30 a 100 casos reais, incluindo os que já deram errado.
2. Defina como conferir: igualdade, regra em código, ou um segundo modelo com critério escrito.
3. Rode o conjunto a cada mudança de prompt ou de modelo e compare.
4. Leia as falhas. A média esconde o que importa.

## Armadilhas

- **Injeção de prompt**: um documento ou site lido pelo modelo pode conter instruções. Trate o conteúdo como dado, e limite o que o sistema **pode fazer**, não só o que ele deve fazer.
- **Confiar em números e citações** sem conferir na fonte.
- **Enviar dado pessoal** a um serviço externo sem base legal nem contrato: veja [LGPD](../../lgpd/lgpd.md).
- **Interpretar texto livre com regex**: peça saída estruturada com JSON Schema e valide.
- **Executar ou renderizar a saída sem tratar**: ela é entrada não confiável, sujeita a XSS e injeção de SQL.

## Referências

- [Attention Is All You Need (2017)](https://arxiv.org/abs/1706.03762)
- [LoRA (2021)](https://arxiv.org/abs/2106.09685)
- [Retrieval-Augmented Generation (2020)](https://arxiv.org/abs/2005.11401)
- [OWASP Top 10 for LLM Applications](https://genai.owasp.org/llm-top-10/)
- [Hugging Face: LLM Course](https://huggingface.co/learn/llm-course)
- Veja também: [IA](../ai.md), [MCP](../../model-context-protocol/model-context-protocol.md)
