# Fila com duas pilhas: cada item é movido no máximo uma vez, então O(1) amortizado.
class TwoStackQueue
  def initialize
    @inbox = []
    @outbox = []
  end

  def enqueue(item)
    @inbox.push(item)
    self
  end

  def dequeue
    @outbox.push(@inbox.pop) until @inbox.empty? if @outbox.empty?
    @outbox.pop
  end
end

# Fila circular de tamanho fixo: ao encher, descarta o mais antigo.
class RingBuffer
  def initialize(capacity)
    @items = Array.new(capacity)
    @start = 0
    @size = 0
  end

  def <<(item)
    @items[(@start + @size) % @items.size] = item
    if @size == @items.size
      @start = (@start + 1) % @items.size
    else
      @size += 1
    end
    self
  end

  def to_a = Array.new(@size) { |i| @items[(@start + i) % @items.size] }
end

q = TwoStackQueue.new.enqueue(1).enqueue(2)
p q.dequeue                                 # 1
q.enqueue(3)
p [q.dequeue, q.dequeue, q.dequeue]         # [2, 3, nil]
p (RingBuffer.new(3) << 1 << 2 << 3 << 4).to_a # [2, 3, 4]
