# Antes de aplicar KISS: uma hierarquia inteira para uma regra de uma linha.
module Before
  class AgePolicy
    def allowed?(_age) = raise(NotImplementedError)
  end

  class AdultPolicy < AgePolicy
    def allowed?(age) = age >= 18
  end

  class PolicyFactory
    def self.build(kind) = { adult: AdultPolicy }.fetch(kind).new
  end
end

# Depois de aplicar KISS
def adult?(age) = age >= 18

p Before::PolicyFactory.build(:adult).allowed?(20) # true
p adult?(20)                                       # true
