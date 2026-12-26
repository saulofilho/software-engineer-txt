class UserRepository
  # A relação chega por parâmetro: dá para trocar em testes ou restringir a uma conta.
  def initialize(relation = User.all)
    @relation = relation
  end

  def active = @relation.where(active: true).to_a
  def find(id) = @relation.find(id)
end

UserRepository.new.active
UserRepository.new(current_account.users).find(1)
