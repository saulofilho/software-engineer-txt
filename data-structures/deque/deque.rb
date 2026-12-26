# Palíndromo com deque: compara as pontas e avança para o meio.
def palindrome?(text)
  chars = text.downcase.scan(/\p{Alnum}/)
  while chars.size > 1
    return false unless chars.shift == chars.pop
  end
  true
end

p palindrome?("Socorram-me, subi no onibus em Marrocos") # true
p palindrome?("deque")                                   # false
