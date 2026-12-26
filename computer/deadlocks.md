# Guia de Deadlocks em TI (Interbloqueio)

Este guia apresenta de forma avançada o conceito de *deadlock* (interbloqueio) em sistemas computacionais, cobrindo definição, condições, modelagem, detecção, prevenção, evitação, recuperação e exemplos práticos.

---

## 1. Definição

*Deadlock* é uma situação em que dois ou mais processos ou threads ficam indefinidamente bloqueados, cada um aguardando que outro libere um recurso que necessita, sem possibilidade de prosseguir.

## 2. Condições Necessárias (Condições de Coffman)

Para que ocorra *deadlock*, é preciso que simultaneamente existam estas quatro condições:

1. **Exclusão Mútua**: o recurso não pode ser compartilhado; apenas um processo por vez o utiliza.
2. **Posse e Espera (Hold and Wait)**: processos seguram recursos já alocados enquanto solicitam novos recursos.
3. **Sem Preempção**: recursos não podem ser retirados de um processo; só são liberados voluntariamente.
4. **Espera Circular**: existe um ciclo de processos $P₀, P₁, …, Pₙ$ tal que $Pᵢ$ aguarda recurso detido por $Pᵢ₊₁$, e $Pₙ$ aguarda recurso de $P₀$.

---

## 3. Modelagem com Grafos de Alocação de Recursos

* **Grafos de Recursos**: vértices representam processos (círculos) e recursos (quadrados).
* **Arestas**: de processo → recurso (pedido) e recurso → processo (alocado).
* **Ciclo no grafo**: com uma única instância de cada recurso, ciclo significa deadlock. Com várias instâncias, ciclo é só indício.

```text
[P0] -> [R1]
[R1] -> [P1]
[P1] -> [R2]
[R2] -> [P0]  <-- ciclo, deadlock
```

---

## 4. Detecção de Deadlocks

### 4.1 Em Sistemas Operacionais

* **Na prática**: Linux e Windows não procuram deadlock entre processos comuns; cabe à aplicação evitar. (O algoritmo do banqueiro, na seção 6, é de **evitação**, não de detecção.)
* **Grafo de Espera (Wait-for Graph)**: simplificação do grafo de recursos; arestas diretas entre processos.
* **Análise Periódica**: o SO verifica grafo e identifica ciclos.

### 4.2 Em Bancos de Dados

* **Tabela de Locks**: lock table mantém quem detém e quem aguarda; busca ciclo.
* Consultas úteis: `v$lock` (Oracle), `sys.dm_tran_locks` (SQL Server), `pg_locks` (PostgreSQL).

---

## 5. Prevenção de Deadlocks

Quebrar pelo menos uma condição de Coffman:

1. **Negar Exclusão Mútua**: nem sempre viável (recursos não compartilháveis).
2. **Evitar Posse e Espera**: requer que processos solicitem *todos* recursos de uma vez.
3. **Permitir Preempção**: forçar retirada de recurso de processo, abortando ou revertendo.
4. **Evitar Espera Circular**: impor ordem total nos recursos e só solicitar em ordem crescente.

---

## 6. Evitação de Deadlocks: Algoritmo do Banqueiro

* Mantém monitoramento de **estado seguro**: existe sequência de execução que satisfaz demandas.
* Dados:

  * `Available[R]`: quantidade disponível de cada recurso.
  * `Max[P][R]`: demanda máxima de cada processo.
  * `Allocation[P][R]`: recursos atualmente alocados.
  * `Need[P][R] = Max[P][R] - Allocation[P][R]`.
* **Teste de Segurança**: simular concessão e verificar se todos podem finalizar.

---

## 7. Recuperação de Deadlocks

* **Abortar Processo**: escolher e encerrar processo(s) envolvidos no ciclo.
* **Preempção de Recursos**: retirar (rollback) recursos de processos e reiniciar.
* **Tratamento de Timeout**: abortar após período de espera.

---

## 8. Exemplos Práticos

### 8.1 Em Java (Threads)

```java
Object resourceA = new Object();
Object resourceB = new Object();
// dormir(ms): Thread.sleep com o InterruptedException tratado

// Thread 1 tenta A então B
new Thread(() -> {
    synchronized(resourceA) {
        dormir(100); // dá tempo de a outra thread pegar B
        synchronized(resourceB) {
            // faz algo
        }
    }
}).start();

// Thread 2 tenta B então A
new Thread(() -> {
    synchronized(resourceB) {
        dormir(100);
        synchronized(resourceA) {
            // faz algo
        }
    }
}).start();
// Possível deadlock se ambos adquirem o primeiro lock simultaneamente
```

### 8.2 Em Banco de Dados (SQL)

```sql
-- Transação T1
BEGIN;
SELECT * FROM contas WHERE id=1 FOR UPDATE;  -- lock exclusivo em conta 1
-- ...
SELECT * FROM contas WHERE id=2 FOR UPDATE;  -- bloqueia espera por conta 2

-- Transação T2 (concorrente)
BEGIN;
SELECT * FROM contas WHERE id=2 FOR UPDATE;  -- lock em conta 2
-- ...
SELECT * FROM contas WHERE id=1 FOR UPDATE;  -- deadlock!
```

---

## 9. Ferramentas de Monitoramento

* **Linux**: `lsof`, `ps -eo state,pid,ppid,cmd`, `pstree`.
* **Java**: `jstack` e análise de *thread dump*.
* **DB**: `SHOW ENGINE INNODB STATUS;` (MySQL), `v$lock` (Oracle).

---

## 10. Conclusão

Deadlock é um problema crítico em sistemas concorrentes e distribuídos. A compreensão profunda de suas condições, técnicas de prevenção, evitação, detecção e recuperação é essencial para projetar software robusto e sistemas confiáveis.

---

## Exemplo executável: provocar e corrigir

O `timeout` permite ver o deadlock sem travar o programa. A correção é pegar os locks **sempre na mesma ordem**:

```python run
import threading

def transferir(origem, destino, em_ordem, barreira, resultado):
    primeiro, segundo = (origem, destino)
    if em_ordem:
        primeiro, segundo = sorted((origem, destino), key=lambda c: c['id'])
    with primeiro['lock']:
        if not em_ordem:
            barreira.wait()          # as duas threads já seguram um lock
        if segundo['lock'].acquire(timeout=0.3):
            segundo['lock'].release()
            resultado.append('ok')
        else:
            resultado.append('travou')
        if not em_ordem:
            barreira.wait()          # ninguém solta antes de os dois tentarem

def rodar(em_ordem):
    a, b = ({'id': i, 'lock': threading.Lock()} for i in (1, 2))
    barreira, resultado = threading.Barrier(2), []
    ts = [threading.Thread(target=transferir, args=(x, y, em_ordem, barreira, resultado))
          for x, y in ((a, b), (b, a))]
    [t.start() for t in ts]
    [t.join() for t in ts]
    return resultado

print(rodar(em_ordem=False))  # => ['travou', 'travou']
print(rodar(em_ordem=True))   # => ['ok', 'ok']
```

## Exemplo executável: o algoritmo do banqueiro

```python run
def ordem_segura(livre, alocado, maximo):
    livre, falta, ordem = list(livre), dict(maximo), []
    while falta:
        pronto = next((p for p in falta if all(
            m - a <= l for m, a, l in zip(maximo[p], alocado[p], livre))), None)
        if pronto is None:
            return None                       # estado inseguro
        livre = [l + a for l, a in zip(livre, alocado[pronto])]
        ordem.append(pronto)
        del falta[pronto]
    return ordem

maximo  = {'P0': (7, 5), 'P1': (3, 2), 'P2': (9, 0)}
alocado = {'P0': (0, 1), 'P1': (2, 0), 'P2': (3, 0)}
print(ordem_segura((5, 4), alocado, maximo))  # => ['P1', 'P0', 'P2']
print(ordem_segura((0, 1), alocado, maximo))  # => None
```

Inseguro não quer dizer que já travou, e sim que **pode** travar. Pouco usado fora da teoria, porque exige saber de antemão a demanda máxima de cada processo.

## No banco de dados

O PostgreSQL detecta o ciclo e aborta uma das transações com o erro `40P01`. Duas providências na aplicação:

1. Bloquear as linhas em ordem fixa: `SELECT ... WHERE id IN (1, 2) ORDER BY id FOR UPDATE`.
2. Repetir a transação **inteira** quando receber esse erro.

## Deadlock, livelock e starvation

| Problema | O que se vê |
| --- | --- |
| Deadlock | Todos parados, CPU ociosa |
| Livelock | Todos ativos, reagindo um ao outro, sem progresso |
| Starvation | Uns avançam, um nunca consegue o recurso |

## Referências

- [PostgreSQL: Deadlocks](https://www.postgresql.org/docs/current/explicit-locking.html#LOCKING-DEADLOCKS)
- [Python: `threading`](https://docs.python.org/3/library/threading.html)
- [Operating Systems: Three Easy Pieces, cap. 32 (bugs de concorrência)](https://pages.cs.wisc.edu/~remzi/OSTEP/threads-bugs.pdf)
- Veja também: [Concorrência](concurrency/concurrency.md), [Threads](../cpu/thread/thread.md)
