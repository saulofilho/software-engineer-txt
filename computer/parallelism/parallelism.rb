# Threads: concorrência. No CRuby o GVL deixa só uma thread executar Ruby por vez,
# mas ela solta a trava durante I/O (rede, disco, sleep).
threads = 5.times.map { |i| Thread.new { "Thread #{i}" } }
puts threads.map(&:value)

# fork: paralelismo real, com um processo (e uma memória) por filho.
# O pipe devolve o resultado ao pai.
def parallel_map(items)
  pipes = items.map do |item|
    reader, writer = IO.pipe
    fork do
      reader.close
      writer.write(Marshal.dump(yield(item)))
      writer.close
      exit!(0)
    end
    writer.close
    reader
  end
  results = pipes.map { |r| Marshal.load(r.read) }
  Process.waitall
  results
end

puts parallel_map([1, 2, 3]) { |n| n * n }.inspect # [1, 4, 9]
