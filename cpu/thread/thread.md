# Threads

Uma linha de execução dentro de um **processo**. Threads do mesmo processo compartilham a memória; cada uma tem sua própria [pilha](../../data-structures/stack/stack.md).

| | Processo | Thread | Fiber / corrotina |
| --- | --- | --- | --- |
| Memória | isolada | compartilhada | compartilhada |
| Criar | caro | médio | barato |
| Quem troca | sistema operacional | sistema operacional | o próprio código |
| Se quebra | só ele | pode levar o processo | pode levar a thread |
| Quantas | dezenas | centenas | dezenas de milhares |

## Ciclo de vida

```text
criada ─► pronta ⇄ executando ─► terminada
             ▲         │
             └ esperando (I/O, trava, sleep)
```

Cada troca (*context switch*) custa alguns microssegundos e esfria o cache da CPU. Por isso mais threads nem sempre é mais rápido.

## Exemplo: criar e colher

```ruby run
threads = %w[a b c].map { |nome| Thread.new(nome) { |n| n.upcase } }
p threads.map(&:value) # => ["A", "B", "C"]

t = Thread.new { raise "falhou" }
t.report_on_exception = false
begin
  t.join # a exceção reaparece aqui; sem join, passaria despercebida
rescue => e
  puts e.message # => falhou
end
```

## Exemplo: mutex

```ruby run
class Conta
  attr_reader :saldo

  def initialize(saldo) = (@saldo, @trava = saldo, Mutex.new)

  def sacar(valor)
    @trava.synchronize do # verificar e debitar formam uma operação só
      return false if @saldo < valor

      lido = @saldo
      Thread.pass # convida outra thread a entrar: a trava impede
      @saldo = lido - valor
      true
    end
  end
end

conta = Conta.new(100)
ok = Array.new(20) { Thread.new { conta.sacar(10) } }.count(&:value)
p [ok, conta.saldo] # => [10, 0]
```

Sem a trava, mais de 10 saques poderiam ser aprovados.

## Ferramentas de sincronização

- **Mutex:** um de cada vez.
- **Semáforo:** até N de cada vez.
- **Read-write lock:** muitos leitores ou um escritor.
- **Variável de condição:** esperar até algo mudar.
- **[Fila](../../data-structures/queue/queue.md) bloqueante:** quase sempre a forma mais segura de passar dados.

## Quantas threads?

- **CPU:** número de núcleos.
- **I/O:** núcleos × (1 + espera ÷ cálculo). Com 90 ms de espera e 10 ms de cálculo, em 4 núcleos: 40.

No Puma, `threads 3, 3` é o padrão do Rails atual: mais threads por processo aumentam a disputa pelo GVL.

## Armadilhas

- **Ordem das travas:** se A pega 1 e depois 2, e B pega 2 e depois 1, há [deadlock](../../computer/deadlocks.md). Use sempre a mesma ordem.
- **Segurar a trava durante I/O** transforma tudo em fila.
- **Memoização em objeto global** (`@@cache ||= ...`) entre requisições.
- `Timeout.timeout` do Ruby interrompe em qualquer ponto e pode corromper estado. Prefira o timeout da própria biblioteca.
- Contêiner com 0,5 CPU ainda enxerga todos os núcleos da máquina: configure à mão.

## Referências

- [Ruby: Thread](https://docs.ruby-lang.org/en/3.4/Thread.html)
- [Python: threading](https://docs.python.org/3/library/threading.html)
- [Concorrência](../../computer/concurrency/concurrency.md) · [thread.rb](thread.rb)
