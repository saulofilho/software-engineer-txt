greet = ->(name) { puts "Hello, #{name}!" }
greet.call("Alice")

# Três formas de chamar
double = ->(x) { x * 2 }
p [double.call(4), double.(4), double[4]] # [8, 8, 8]

# Composição: um pipeline de transformações
clean = ->(s) { s.strip }
slug = clean >> :downcase.to_proc >> ->(s) { s.gsub(/\s+/, "-") }
p slug.call("  Olá Mundo Ruby ") # "olá-mundo-ruby"
