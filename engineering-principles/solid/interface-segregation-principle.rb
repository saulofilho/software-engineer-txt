# Antes de aplicar ISP: Fish herda fly, que não faz sentido para ele.
module Before
  class Animal
    def swim = "nadando"
    def fly = "voando"
  end

  class Fish < Animal
    def fly = raise(NotImplementedError, "peixe não voa")
  end
end

# Depois de aplicar ISP: cada capacidade é um módulo, e a classe inclui só as suas.
# (include exige um module; com class o Ruby levanta TypeError.)
module Swimmable
  def swim = "nadando"
end

module Flyable
  def fly = "voando"
end

class Fish
  include Swimmable
end

class Duck
  include Swimmable
  include Flyable
end

puts Fish.new.swim              # nadando
puts Duck.new.fly               # voando
puts Fish.new.respond_to?(:fly) # false
