def repeat(n)
  n.times { yield }
end

repeat(3) { puts "Hello!" }

# Uso clássico: abrir, entregar ao bloco e fechar mesmo se der erro (como File.open).
def with_resource(name)
  puts "abre #{name}"
  yield name.upcase
ensure
  puts "fecha #{name}"
end

with_resource("arquivo") { |r| puts "usa #{r}" }
# abre arquivo
# usa ARQUIVO
# fecha arquivo

# &block transforma o bloco em objeto, para guardar ou repassar.
def later(&block) = block

p later { |x| x * 2 }.call(21) # 42
