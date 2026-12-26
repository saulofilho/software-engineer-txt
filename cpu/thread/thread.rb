# Produtor e consumidor com variável de condição: o que uma SizedQueue faz por dentro.
class BoundedBuffer
  def initialize(capacity)
    @items = []
    @capacity = capacity
    @lock = Mutex.new
    @not_full = ConditionVariable.new
    @not_empty = ConditionVariable.new
  end

  def put(item)
    @lock.synchronize do
      # while, não if: a thread pode acordar sem que a condição valha.
      @not_full.wait(@lock) while @items.size >= @capacity
      @items << item
      @not_empty.signal
    end
  end

  def take
    @lock.synchronize do
      @not_empty.wait(@lock) while @items.empty?
      item = @items.shift
      @not_full.signal
      item
    end
  end
end

buffer = BoundedBuffer.new(2)
producer = Thread.new { 1.upto(5) { |i| buffer.put(i) } }
consumer = Thread.new { Array.new(5) { buffer.take } }

producer.join
p consumer.value # [1, 2, 3, 4, 5]
