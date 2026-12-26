# Concorrência

Lidar com **várias coisas em andamento** ao mesmo tempo, ainda que só uma avance por vez. [Paralelismo](../parallelism/parallelism.md) é **executar** várias no mesmo instante, em núcleos diferentes.

> Um cozinheiro com três panelas é concorrência. Três cozinheiros são paralelismo.

![Concorrência e paralelismo](../_assets/concurrency-parallelism.gif)

## Qual modelo usar

O que o programa espera?

| Gargalo | Modelo | Exemplo |
| --- | --- | --- |
| **I/O** (rede, disco) | threads ou async | 200 chamadas de API |
| **CPU** (cálculo) | processos | redimensionar imagens |

Em CRuby e CPython, uma trava global (GVL, GIL) deixa só uma thread executar código da linguagem por vez. Ela é **solta durante I/O**. O Python tem uma versão oficial sem GIL (*free-threaded*), instalada à parte.

## Modelos

- **[Threads](../../cpu/thread/thread.md):** memória compartilhada, precisam de trava.
- **Event loop / async:** uma thread só, que troca de tarefa a cada espera. JavaScript, `asyncio`, Fibers do Ruby.
- **Atores:** cada um com seu estado, conversam por mensagem. Erlang, Elixir, `Ractor`.
- **CSP:** rotinas leves ligadas por canais. Go.

## A condição de corrida

`saldo -= 1` são **três** passos: ler, calcular, gravar. Se outro entra no meio, uma das mudanças se perde. Aqui a ordem ruim é forçada, para acontecer sempre:

```python run
saldo = 100

def sacar(valor):            # um saque que "dorme" entre ler e gravar
    global saldo
    lido = saldo
    yield
    saldo = lido - valor

ana, bia = sacar(30), sacar(50)
next(ana)                    # Ana lê 100
next(bia)                    # Bia lê 100
for saque in (ana, bia):
    next(saque, None)        # Ana grava 70; Bia grava 50
print(saldo)  # => 50
```

Saíram 80, e o saldo caiu 50.

## Soluções

1. **Não compartilhar:** cada tarefa com seu dado; junta-se no fim.
2. **Imutabilidade.**
3. **Trava** (mutex) em volta do trecho crítico.
4. **Operação atômica:** `UPDATE contas SET saldo = saldo - 30 WHERE id = 1 AND saldo >= 30`.
5. **Fila** com um único consumidor.

## Exemplo: 5 esperas em paralelo, com limite

```python run
import asyncio, time

async def buscar(i, limite):
    async with limite:               # no máximo 5 de cada vez
        await asyncio.sleep(0.05)    # faz o papel da rede
        return i * i

async def main():
    limite = asyncio.Semaphore(5)
    inicio = time.perf_counter()
    async with asyncio.TaskGroup() as tg:     # se uma falha, cancela as outras
        tarefas = [tg.create_task(buscar(i, limite)) for i in range(10)]
    print([t.result() for t in tarefas])
    print(time.perf_counter() - inicio < 0.4)  # em sequência seriam 0,5 s

asyncio.run(main())
# => [0, 1, 4, 9, 16, 25, 36, 49, 64, 81]
# => True
```

O limite protege quem está do outro lado: sem ele, 10 mil tarefas viram 10 mil conexões.

## Problemas clássicos

| Problema | O que é |
| --- | --- |
| Condição de corrida | o resultado depende da ordem |
| [Deadlock](../deadlocks.md) | cada um espera o outro para sempre |
| Starvation | alguém nunca é atendido |
| Livelock | todos reagem, ninguém avança |

## No banco

Duas requisições em servidores diferentes não compartilham mutex. Use o banco: `SELECT ... FOR UPDATE`, *optimistic locking* (coluna de versão) ou índice único.

## Armadilhas

- **"Checar e depois agir":** `unless exists? then create` cria dois. O índice único é quem garante.
- Função bloqueante (`time.sleep`, `requests`) dentro de async congela **todas** as tarefas.
- Teste que passa mil vezes não prova ausência de corrida.

## Referências

- [Concurrency is not parallelism (Rob Pike)](https://go.dev/blog/waza-talk)
- [Python: asyncio](https://docs.python.org/3/library/asyncio.html)
- [concurrency.rb](concurrency.rb)
