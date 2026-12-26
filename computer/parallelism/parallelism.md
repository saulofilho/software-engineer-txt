# Guia Completo de Paralelismo em Computação

Este guia aborda conceitos, arquiteturas, técnicas e ferramentas de paralelismo em sistemas computacionais. Inclui teoria, padrões de projeto paralelo, exemplos práticos e boas práticas.

---

## 1. Concorrência vs. Paralelismo

* **Concorrência**: vários fluxos de execução progridem em intervalos de tempo compartilhados (time-slicing).
* **Paralelismo**: execução simultânea de múltiplas tarefas em diferentes núcleos/processadores.

|              | Concorrência                  | Paralelismo                                      |
| ------------ | ----------------------------- | ------------------------------------------------ |
| Objetivo     | Gerenciar múltiplas tarefas   | Acelerar processamento dividindo carga           |
| Escala       | 1 CPU, múltiplas tarefas      | Múltiplas CPUs/cores                             |
| Complexidade | Context switch, sincronização | Balanceamento de carga, latência de interconexão |

---

## 2. Arquiteturas de Executores Paralelos

1. **Memória Compartilhada** (shared-memory): threads dentro de um mesmo processo acessam memória comum (C/C++ threads, OpenMP, TPL).
2. **Memória Distribuída** (distributed-memory): múltiplos nós comunicam-se via mensagens (MPI, clusters).
3. **Arquiteturas Híbridas**: combinações de shared e distributed (MPI+OpenMP).
4. **SIMD / SIMT**: vetorização de dados (Intel AVX, GPU CUDA).

---

## 3. Modelos de Programação

### 3.1 Threads e Processos

* **Processos**: isolamento de espaço de endereçamento; comunicação via IPC.
* **Threads**: leve, compartilham heap; requer sincronização.

### 3.2 Tasks e Coroutines

* **Task-based**: abstração de trabalho assíncrono (TPL .NET, Java `CompletableFuture`, C++ `std::async`).
* **Coroutines**: unidades cooperativas de execução (Python async/await, Kotlin). Goroutines são parecidas, mas o runtime as distribui por vários núcleos.

### 3.3 Message-Passing

* **MPI**: padrão para HPC em C/C++/Fortran.
* **Actor Model**: Erlang, Akka Java/Scala; mensagens assíncronas entre atores.

### 3.4 Vetorização de Dados

* **SIMD**: instruções vetoriais em CPU (SSE/AVX).
* **SIMT**: Single Instruction Multiple Threads em GPUs (CUDA, OpenCL).

---

## 4. Leis de Escalabilidade

### 4.1 Lei de Amdahl

Estimativa de ganho máximo:

```
Speedup = 1 / ( (1 - P) + P / N )
```

* P = fração paralelizável, N = número de núcleos.

### 4.2 Lei de Gustafson

Considera aumento de carga de trabalho:

```
Speedup = N - (1 - P) * (N - 1)
```

---

## 5. Padrões de Paralelismo

### 5.1 Fork–Join

Divide problema em subtarefas recursivas e combina resultados.

```csharp
// C# TPL: cada thread soma na sua parcela e só junta no fim
int Sum(int[] data) {
  int total = 0;
  Parallel.For(0, data.Length, () => 0,
    (i, _, subtotal) => subtotal + data[i],
    subtotal => Interlocked.Add(ref total, subtotal));
  return total;
}
```

### 5.2 Map-Reduce

Map aplica função a dados, Reduce agrega resultados.

```python
# Python multiprocessing
from multiprocessing import Pool

def square(x):
    return x * x

if __name__ == "__main__":        # obrigatório no Windows e no macOS
    with Pool(4) as p:
        squares = p.map(square, range(1000), chunksize=100)
```

### 5.3 Pipeline

Sequência de estágios independentes conectados por filas.

### 5.4 SPMD (Single Program, Multiple Data)

Mesmo programa executa em múltiplos nós com dados particionados.

---

## 6. Ferramentas e Frameworks

| Tecnologia             | Modelo          | Linguagens                          |
| ---------------------- | --------------- | ----------------------------------- |
| OpenMP                 | Diretivas       | C/C++, Fortran                      |
| MPI                    | Message-passing | C/C++, Fortran, Python via wrappers |
| Intel TBB              | Task-based      | C++                                 |
| .NET TPL               | Task-based      | C#                                  |
| Java Fork/Join         | Task-based      | Java                                |
| Python threading       | Threads (GIL¹)  | Python                              |
| Python multiprocessing | Processes       | Python                              |
| CUDA / OpenCL          | SIMT            | C/C++, Python                       |
| Akka                   | Actor           | Java/Scala                          |

---

## 7. Sincronização e Consistência

* **Mutex / Lock**: exclusão mútua.
* **Semaphore**: contador de acessos.
* **Barrier**: sincroniza fases.
* **Atomic**: operações indivisíveis (C++ `std::atomic`, Java `AtomicInteger`).
* **Memory Model**: regras de visibilidade de memória (C++11, Java Memory Model).

---

## 8. Considerações de Desempenho

1. **Granularidade**: tarefas muito pequenas criam overhead de scheduling.
2. **Balanceamento de Carga**: evite hotspots; use work-stealing.
3. **Localidade de Dados**: minimize cache misses e comunicação remota (NUMA).
4. **False Sharing**: variáveis independentes compartilhando cache line provocam invalidações.

---

## 9. Exemplos Práticos

### 9.1 C++ com OpenMP

```cpp
// g++ -fopenmp soma.cpp
#include <iostream>

int main() {
  long long sum = 0;
  #pragma omp parallel for reduction(+:sum)
  for (int i = 0; i < 1000000; ++i) sum += i;
  std::cout << sum << "\n"; // 499999500000
}
```

### 9.2 C# com Parallel.For

```csharp
int sum = 0; // correto, mas lento: todas as threads disputam a mesma variável
Parallel.For(0, data.Length, i => {
  Interlocked.Add(ref sum, data[i]);
});
```

### 9.3 Java Streams Paralelos

```java
long count = list.parallelStream()
  .filter(x -> x % 2 == 0)
  .count();
```

---

## 10. Erros Comuns e Como Evitar

* **Race Conditions**: proteger seções críticas.
* **Deadlocks**: evitar ordem circular de locks (veja [Deadlocks](../deadlocks.md)).
* **Starvation**: garantir justa distribuição de recursos.
* **Oversubscription**: mais threads de CPU do que núcleos; o tempo vai para troca de contexto.

---

## 11. Profiling e Debugging

* **Perf**, **VTune**, **gprof** para CPU.
* **Thread Sanitizer**, **Helgrind** para detectar data races.
* Logs de tempo e contadores de eventos (hardware counters).

---

## Conclusão

Paralelismo é essencial para aproveitar arquiteturas modernas multicore e distribuídas. Compreender modelo, overhead, padrões e ferramentas é crucial para escrever código paralelo correto e performático.

---

¹ O GIL deixa uma thread por vez executar bytecode Python. A partir do 3.14 a versão *free-threaded*, sem GIL, é oficialmente suportada, mas é um build à parte.

## Exemplo executável: o teto da lei de Amdahl

```python run
def amdahl(p, n):
    return 1 / ((1 - p) + p / n)

for nucleos in (2, 8, 64, 1_000_000):
    print(nucleos, round(amdahl(0.95, nucleos), 1))
# => 2 1.9
# => 8 5.9
# => 64 15.4
# => 1000000 20.0
```

Com 95% do trabalho paralelizável, **nenhuma** quantidade de núcleos passa de 20 vezes. Diminuir a parte sequencial costuma valer mais do que comprar núcleos.

## Exemplo executável: dividir, processar, juntar

```ruby run
# Cada processo filho soma a sua fatia; o resultado volta por um pipe
def soma_paralela(numeros, processos)
  fatias = numeros.each_slice((numeros.size / processos.to_f).ceil)
  leitores = fatias.map do |fatia|
    leitor, escritor = IO.pipe
    fork do
      leitor.close
      escritor.write(fatia.sum { |n| n * n })
      exit!(0)
    end
    escritor.close
    leitor
  end
  total = leitores.sum { |l| l.read.to_i }
  Process.waitall
  total
end

numeros = (1..1000).to_a
puts soma_paralela(numeros, 4)     # => 333833500
puts numeros.sum { |n| n * n }     # => 333833500
```

Para uma conta tão pequena, criar os processos custa mais do que a conta. Meça antes de paralelizar.

## O que usar

| Trabalho | Escolha |
| --- | --- |
| Esperar rede ou disco | Threads ou `async`; mais núcleos não ajudam |
| Conta pesada em Python ou Ruby | Processos, ou biblioteca nativa (NumPy) |
| Conta pesada em Java, Go, C#, Rust | Pool de threads do tamanho dos núcleos |
| Mesma operação em milhões de números | SIMD ou GPU |

## Referências

- [Amdahl (1967), artigo original](https://dl.acm.org/doi/10.1145/1465482.1465560)
- [OpenMP: especificações](https://www.openmp.org/specifications/)
- [Python: `concurrent.futures`](https://docs.python.org/3/library/concurrent.futures.html)
- [Python: free threading](https://docs.python.org/3/howto/free-threading-python.html)
- Veja também: [Concorrência](../concurrency/concurrency.md), [Threads](../../cpu/thread/thread.md)
