# Registra as mudanças e grava todas de uma vez, desfazendo tudo se uma falhar.
class UnitOfWork
  def initialize
    @operations = []
  end

  # Cada operação sabe se executar e se desfazer.
  def register(undo:, &operation)
    @operations << [operation, undo]
    self
  end

  def commit
    done = []
    @operations.each do |operation, undo|
      operation.call
      done << undo
    end
    true
  rescue StandardError
    done.reverse_each(&:call)
    false
  end
end

users = []
profiles = []

ok = UnitOfWork.new
               .register(undo: -> { users.pop }) { users << "Ana" }
               .register(undo: -> { profiles.pop }) { profiles << "perfil da Ana" }
               .commit
p [ok, users, profiles] # [true, ["Ana"], ["perfil da Ana"]]

ok = UnitOfWork.new
               .register(undo: -> { users.pop }) { users << "Bia" }
               .register(undo: -> {}) { raise "banco fora do ar" }
               .commit
p [ok, users] # [false, ["Ana"]]
