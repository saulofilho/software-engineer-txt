# Classe própria iterável: definindo each, include Enumerable dá o resto.
class Countdown
  include Enumerable

  def initialize(from) = @from = from

  def each
    return to_enum(:each) { @from } unless block_given?

    @from.downto(1) { |n| yield n }
  end
end

c = Countdown.new(5)
p c.to_a                 # [5, 4, 3, 2, 1]
p c.select(&:odd?)       # [5, 3, 1]
p c.each_slice(2).to_a   # [[5, 4], [3, 2], [1]]

# Iterador externo: você controla quando pedir o próximo.
e = c.each
p e.next                 # 5
p e.peek                 # 4 (olha sem avançar)
p e.next                 # 4
p e.size                 # 5
