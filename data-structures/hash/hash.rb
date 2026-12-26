# Primeiro caractere que não se repete, em O(n): conta, depois procura.
def first_unique(text)
  counts = text.each_char.tally
  text.each_char.find { |c| counts[c] == 1 }
end

# Cruzar duas listas por id (hash join): O(n + m) em vez de O(n * m).
def join_by_id(users, orders)
  by_id = users.to_h { |u| [u[:id], u] }
  orders.map { |o| { user: by_id.fetch(o[:user_id])[:name], total: o[:total] } }
end

p first_unique("abacabad") # "c"
p join_by_id([{ id: 1, name: "Ana" }], [{ user_id: 1, total: 30 }]) # [{:user=>"Ana", :total=>30}]
