# Trie: árvore de prefixos, base do autocompletar.
class Trie
  def initialize
    @root = {}
  end

  def insert(word)
    node = word.each_char.reduce(@root) { |n, c| n[c] ||= {} }
    node[:end] = true
    self
  end

  def suggest(prefix)
    node = prefix.each_char.reduce(@root) { |n, c| n && n[c] }
    node ? collect(node, prefix) : []
  end

  private

  def collect(node, word)
    node.flat_map { |key, child| key == :end ? [word] : collect(child, word + key) }
  end
end

trie = %w[carro carta casa dado].reduce(Trie.new) { |t, w| t.insert(w) }
p trie.suggest("car") # ["carro", "carta"]
p trie.suggest("x")   # []
