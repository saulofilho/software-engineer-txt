# Guia Completo de Notação Big O

Este guia aborda, em nível avançado, a notação Big O e outras notações assintóticas, incluindo definições formais, classes de complexidade, técnicas de análise e exemplos práticos.

---

## 1. Introdução a Análise de Algoritmos

* **Objetivo**: medir o crescimento do tempo de execução ou do uso de memória de um algoritmo em função do tamanho da entrada (n).
* **Métricas comuns**:

  * **Tempo**: número de operações elementares.
  * **Espaço**: quantidade de memória adicional.

---

## 2. Notações Assintóticas

| Notação     | Definição Formal                                         | Interpretação                          |
| ----------- | -------------------------------------------------------- | -------------------------------------- |
| **O(g(n))** | f(n) = O(g(n)) se ∃c>0 e n₀ tal que ∀n≥n₀, f(n) ≤ c·g(n) | Limite superior assintótico            |
| **Ω(g(n))** | f(n) = Ω(g(n)) se ∃c>0 e n₀ tal que ∀n≥n₀, f(n) ≥ c·g(n) | Limite inferior assintótico            |
| **Θ(g(n))** | f(n) = Θ(g(n)) se f(n) = O(g(n)) e f(n) = Ω(g(n))        | Limite superior e inferior simultâneos |
| **o(g(n))** | f(n) = o(g(n)) se ∀c>0 ∃n₀ tal que ∀n≥n₀, f(n) < c·g(n)  | Crescimento estritamente menor         |
| **ω(g(n))** | f(n) = ω(g(n)) se ∀c>0 ∃n₀ tal que ∀n≥n₀, f(n) > c·g(n)  | Crescimento estritamente maior         |

---

## 3. Classes de Complexidade Comuns

| Classe         | Crescimento  | Exemplos de Algoritmos                      |
| -------------- | ------------ | ------------------------------------------- |
| **O(1)**       | Constante    | Acesso a array, operações aritméticas       |
| **O(log n)**   | Logarítmica  | Busca binária, operações em heaps           |
| **O(n)**       | Linear       | Busca sequencial, enumeração de listas      |
| **O(n log n)** | Linearítmica | Merge Sort, Quick Sort (média), Heap Sort   |
| **O(n²)**      | Quadrática   | Bubble Sort, Insertion Sort, Selection Sort |
| **O(n³)**      | Cúbica       | Floyd-Warshall                              |
| **O(2ⁿ)**      | Exponencial  | Subconjuntos, Fibonacci recursivo           |
| **O(n!)**      | Fatorial     | Permutações completas                       |

---

## 4. Técnicas de Análise

### 4.1 Análise de Loops

* **Loops simples**: `for i in 1..n` → O(n).
* **Loops aninhados**: `for i in 1..n { for j in 1..n }` → O(n²).

### 4.2 Recorrências e Master Theorem

* Recorrência genérica: T(n) = a·T(n/b) + f(n).
* **Master Theorem**:

  1. Se f(n) = O(n^{log\_b a - ε}), então T(n) = Θ(n^{log\_b a}).
  2. Se f(n) = Θ(n^{log\_b a}·log^k n), então T(n) = Θ(n^{log\_b a}·log^{k+1} n).
  3. Se f(n) = Ω(n^{log\_b a + ε}) e regularidade, então T(n) = Θ(f(n)).

### 4.3 Análise Amortizada

* Custos dispersos ao longo de várias operações: p.ex., expansão de vetor dinâmico.
* **Métodos**: agregação, contabilidade, potencial.

### 4.4 Melhor, Médio e Pior Caso

* **Pior caso (worst-case)**: a entrada mais custosa de tamanho n.
* **Melhor caso (best-case)**: a entrada mais favorável; raramente útil para decidir.
* Não confunda caso com notação: dá para usar O, Ω ou Θ para descrever **qualquer** um dos casos.
* **Caso médio (average-case)**: análise probabilística, assume distribuição de entradas.

---

## 5. Complexidade de Espaço

* **Espaço Extra**: memória adicional além da entrada.
* Exemplos:

  * Heap Sort, in-place: O(1). Quick Sort: O(log n) de pilha, em média.
  * Merge Sort: O(n) espaço adicional.

---

## 6. Exemplo de Análise Detalhada

```python
def example(arr):
    n = len(arr)
    for i in range(n):               # O(n)
        j = 1
        while j < n:                 # O(log n) em potências de 2
            j *= 2
    return arr[0]                   # O(1)
```

* Loop externo: O(n).
* Loop interno: j dobra, executa \~log₂n vezes.
* Total: O(n·log n).

---

## 7. Complexidade em Estruturas de Dados

| Estrutura       | Acesso    | Busca     | Inserção  | Remoção             |
| --------------- | --------- | --------- | --------- | ------------------- |
| Array           | O(1)      | O(n)      | O(n)      | O(n)                |
| Lista Encadeada | O(n)      | O(n)      | O(1)      | O(1) (nó conhecido) |
| Stack/Queue     | O(1)      | O(n)      | O(1)      | O(1)                |
| Hash Table      | O(1) avg. | O(1) avg. | O(1) avg. | O(1) avg.           |
| BST Balanceada  | O(log n)  | O(log n)  | O(log n)  | O(log n)            |
| Heap            | O(1)      | O(n)      | O(log n)  | O(log n)            |

---

## 8. Notações Relacionadas

* **Big Θ**: teto e piso ao mesmo tempo (o crescimento exato).
* **Big Ω**: limite inferior.
* **Little o** e **ω**: crescimento estritamente menor/maior.

---

## 9. Dicas de Aprimoramento

1. **Simplificar expressões**: descartar termos de menor ordem e constantes.
2. **Comparar algoritmos** no mesmo domínio de entrada.
3. **Testar em grandes n** para observar comportamento prático.
4. **Profiling**: identificar gargalos reais, não apenas teóricos.

---

## Conclusão

A notação Big O é fundamental para entender a escalabilidade e performance de algoritmos. Combinando análise assintótica com testes práticos e profiling, é possível escolher e otimizar soluções eficientes para diferentes problemas.

---

## Exemplo executável: contar em vez de cronometrar

Tempo varia com a máquina; número de operações, não. Veja o que acontece ao **dobrar** a entrada:

```python run
def linear(n):       return sum(1 for _ in range(n))
def quadratico(n):   return sum(1 for i in range(n) for j in range(i))
def logaritmico(n):
    passos = 0
    while n > 1:
        n //= 2
        passos += 1
    return passos

for f in (logaritmico, linear, quadratico):
    print(f.__name__, f(1024), f(2048), round(f(2048) / f(1024), 1))
# => logaritmico 10 11 1.1
# => linear 1024 2048 2.0
# => quadratico 523776 2096128 4.0
```

Regra prática: dobrou a entrada e o trabalho dobrou, é linear; quadruplicou, é quadrático; subiu um passo, é logarítmico.

## Exemplo executável: custo amortizado do array dinâmico

```python run
def copias(n, crescer):
    capacidade, tamanho, total = 1, 0, 0
    for _ in range(n):
        if tamanho == capacidade:
            total += tamanho              # copia tudo para o array novo
            capacidade = crescer(capacidade)
        tamanho += 1
    return total

print(copias(10_000, lambda c: c * 2) / 10_000)    # => 1.6383
print(copias(10_000, lambda c: c + 10) / 10_000)   # => 499.6
```

Dobrando a capacidade, cada inserção custa menos de 2 cópias em média: O(1) amortizado. Crescendo de 10 em 10, o total vira O(n²).

## Aplicando o Master Theorem

| Algoritmo | Recorrência | a, b, f(n) | Caso | Resultado |
| --- | --- | --- | --- | --- |
| Busca binária | T(n/2) + 1 | 1, 2, 1 | 2 | Θ(log n) |
| Merge sort | 2T(n/2) + n | 2, 2, n | 2 | Θ(n log n) |
| Percorrer árvore equilibrada | 2T(n/2) + 1 | 2, 2, 1 | 1 | Θ(n) |
| Karatsuba | 3T(n/2) + n | 3, 2, n | 1 | Θ(n^1,585) |

Ele **não** serve para `T(n) = T(n-1) + n`: o tamanho diminui por subtração, não por divisão. Some direto: Θ(n²).

## O que o Big O esconde

- **Constantes**: para listas pequenas, Insertion Sort vence Merge Sort. Bibliotecas reais (Timsort) misturam os dois.
- **Memória cache**: percorrer um array é muito mais rápido do que uma lista ligada do mesmo tamanho, embora ambos sejam O(n).
- **Custo escondido**: `x in lista` é O(n). Dentro de um loop, vira O(n²); um `set` resolve.

```python run
def comuns_lento(a, b): return [x for x in a if x in b]       # O(n·m)
def comuns(a, b):                                             # O(n + m)
    conjunto = set(b)
    return [x for x in a if x in conjunto]

print(comuns([1, 2, 3], [3, 1]) == comuns_lento([1, 2, 3], [3, 1]))  # => True
```

## Referências

- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [MIT 6.006: Introduction to Algorithms](https://ocw.mit.edu/courses/6-006-introduction-to-algorithms-spring-2020/)
- [Python: complexidade das estruturas](https://wiki.python.org/moin/TimeComplexity)
- Veja também: [Big O, introdução](big-o-notation.md), [Complexidade de tempo](../time-complexity.md)
