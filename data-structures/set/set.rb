require "set"

# Maior sequência de números consecutivos em O(n).
# Só começa a contar de quem não tem antecessor, então cada número é visto poucas vezes.
def longest_streak(nums)
  set = nums.to_set
  set.reject { |n| set.include?(n - 1) }.map do |first|
    last = first
    last += 1 while set.include?(last + 1)
    last - first + 1
  end.max || 0
end

p longest_streak([100, 4, 200, 1, 3, 2]) # 4 (1, 2, 3, 4)
