# Intercepta chamadas a métodos que não existem.
class Recorder
  attr_reader :calls

  def initialize = @calls = []

  # Só trata o que começa com record_; o resto segue o caminho normal.
  def method_missing(name, *args)
    return super unless name.start_with?("record_")

    @calls << [name.to_s.delete_prefix("record_"), args]
    self
  end

  # Par obrigatório: sem ele, respond_to? mentiria.
  def respond_to_missing?(name, include_private = false)
    name.start_with?("record_") || super
  end
end

r = Recorder.new
r.record_login("ana").record_logout
p r.calls                       # [["login", ["ana"]], ["logout", []]]
p r.respond_to?(:record_teste)  # true
begin
  r.typo
rescue NoMethodError => e
  puts e.class                  # NoMethodError
end
