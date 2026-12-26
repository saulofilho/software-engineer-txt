say_hello = Proc.new { puts "Hello, world!" }
say_hello.call

# Procs perdoam a quantidade de argumentos.
pair = proc { |a, b| [a, b] }
p pair.call(1)          # [1, nil]
p pair.call(1, 2, 3)    # [1, 2]

# Respondem a ===, então servem em um case.
big = proc { |n| n > 100 }
case 150
when big then puts "grande" # grande
end
