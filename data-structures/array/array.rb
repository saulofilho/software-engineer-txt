# Dois números que somam o alvo: O(n) guardando o que já passou.
def two_sum(nums, target)
  seen = {}
  nums.each_with_index do |n, i|
    return [seen[target - n], i] if seen.key?(target - n)

    seen[n] = i
  end
  nil
end

# Rotação à direita sem array auxiliar: inverte tudo, depois cada parte.
def rotate!(nums, k)
  return nums if nums.empty?

  k %= nums.size
  reverse_range!(nums, 0, nums.size - 1)
  reverse_range!(nums, 0, k - 1)
  reverse_range!(nums, k, nums.size - 1)
end

def reverse_range!(nums, left, right)
  while left < right
    nums[left], nums[right] = nums[right], nums[left]
    left += 1
    right -= 1
  end
  nums
end

p two_sum([2, 7, 11, 15], 9)    # [0, 1]
p rotate!([1, 2, 3, 4, 5], 2)   # [4, 5, 1, 2, 3]
