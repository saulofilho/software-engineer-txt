# Pool de threads: N workers dividem uma fila de trabalho.
# Vale para I/O; para cálculo pesado, use processos (ver parallelism.rb).
class Pool
  def self.map(items, size:)
    queue = Queue.new
    items.each_with_index { |item, i| queue << [item, i] }
    queue.close # pop devolve nil quando a fila fechada esvazia

    results = Array.new(items.size)
    workers = Array.new(size) do
      Thread.new do
        while (job = queue.pop)
          item, i = job
          results[i] = yield(item) # cada thread escreve em um índice só seu
        end
      end
    end
    workers.each(&:join) # join também repassa exceções da thread
    results
  end
end

start = Process.clock_gettime(Process::CLOCK_MONOTONIC)
p Pool.map([1, 2, 3, 4, 5, 6], size: 3) { |n| sleep 0.05; n * 10 } # [10, 20, 30, 40, 50, 60]
elapsed = Process.clock_gettime(Process::CLOCK_MONOTONIC) - start
puts elapsed < 0.25 # true (em sequência seriam 0,3 s)
