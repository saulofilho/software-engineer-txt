# FizzBuzz com pattern matching: seleção dentro de repetição.
def fizzbuzz(n)
  (1..n).map do |i|
    case [i % 3, i % 5]
    in [0, 0] then "FizzBuzz"
    in [0, _] then "Fizz"
    in [_, 0] then "Buzz"
    else i
    end
  end
end

# Dois ponteiros: um laço só, mesmo olhando pares de elementos.
def pair_with_sum(sorted, target)
  left = 0
  right = sorted.size - 1
  while left < right
    sum = sorted[left] + sorted[right]
    return [sorted[left], sorted[right]] if sum == target

    sum < target ? left += 1 : right -= 1
  end
end

p fizzbuzz(5)                       # [1, 2, "Fizz", 4, "Buzz"]
p pair_with_sum([1, 3, 4, 8, 11], 12) # [1, 11]
