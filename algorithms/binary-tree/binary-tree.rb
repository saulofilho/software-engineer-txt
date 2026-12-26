Node = Struct.new(:value, :left, :right)

def preorder(node) = node ? [node.value] + preorder(node.left) + preorder(node.right) : []
def inorder(node) = node ? inorder(node.left) + [node.value] + inorder(node.right) : []
def postorder(node) = node ? postorder(node.left) + postorder(node.right) + [node.value] : []

# Nível a nível: a fila guarda exatamente os nós do nível atual.
def levels(root)
  result = []
  queue = [root].compact
  until queue.empty?
    result << queue.map(&:value)
    queue = queue.flat_map { |n| [n.left, n.right] }.compact
  end
  result
end

root = Node.new("F",
                Node.new("B", Node.new("A"), Node.new("D")),
                Node.new("G", nil, Node.new("I")))

p preorder(root)  # ["F", "B", "A", "D", "G", "I"]
p inorder(root)   # ["A", "B", "D", "F", "G", "I"]
p postorder(root) # ["A", "D", "B", "I", "G", "F"]
p levels(root)    # [["F"], ["B", "G"], ["A", "D", "I"]]
