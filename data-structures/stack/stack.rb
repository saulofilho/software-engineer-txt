# Calculadora em notação polonesa reversa: "3 4 + 2 *" = (3 + 4) * 2
def rpn(expression)
  stack = []
  expression.split.each do |token|
    if %w[+ - * /].include?(token)
      right = stack.pop # a ordem importa em - e /
      left = stack.pop
      raise ArgumentError, "faltam operandos" if left.nil?

      stack.push(left.public_send(token, right))
    else
      stack.push(Float(token))
    end
  end
  raise ArgumentError, "sobraram operandos" unless stack.size == 1

  stack.first
end

p rpn("3 4 + 2 *") # 14.0
p rpn("10 4 -")    # 6.0
