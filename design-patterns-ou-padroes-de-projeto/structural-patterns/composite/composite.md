# Composite

Monta objetos em **árvore** e trata uma folha e um galho da mesma forma.

**Você já usa:** DOM, componentes React, pastas e arquivos, menus, regras "E / OU" de filtros.

## Problema

Para calcular o preço de uma caixa que tem produtos e outras caixas, o código pergunta o tipo de cada coisa em cada nível.

## Exemplo: caixas dentro de caixas

```ruby run
Produto = Struct.new(:nome, :preco) do
  def contar = 1
end

class Caixa
  def initialize(*conteudo, embalagem: 0) = (@conteudo, @embalagem = conteudo, embalagem)
  def preco = @embalagem + @conteudo.sum(&:preco)
  def contar = @conteudo.sum(&:contar)
end

pedido = Caixa.new(
  Produto.new("livro", 40),
  Caixa.new(Produto.new("fone", 100), Produto.new("cabo", 20), embalagem: 5)
)
p pedido.preco  # => 165
p pedido.contar # => 3
```

`Caixa#preco` não pergunta se cada item é produto ou caixa.

## Exemplo: regras combináveis

```ruby run
Regra = Struct.new(:teste) { def ok?(u) = teste.call(u) }
Todas = Struct.new(:regras) { def ok?(u) = regras.all? { |r| r.ok?(u) } }
Alguma = Struct.new(:regras) { def ok?(u) = regras.any? { |r| r.ok?(u) } }

admin = Regra.new(->(u) { u[:papel] == "admin" })
dono  = Regra.new(->(u) { u[:dono] })
ativo = Regra.new(->(u) { u[:ativo] })

pode_editar = Todas.new([ativo, Alguma.new([admin, dono])])
p pode_editar.ok?({ papel: "leitor", dono: true, ativo: true })  # => true
p pode_editar.ok?({ papel: "admin", dono: false, ativo: false }) # => false
```

## Decisão: onde fica `add`?

- Em todos (**transparência**): interface única, mas a folha precisa recusar.
- Só no galho (**segurança**): a folha não mente, mas quem monta precisa saber o tipo. Costuma ser a melhor.

## Armadilhas

- **Ciclos:** uma caixa dentro dela mesma gera recursão infinita.
- Recalcular a árvore toda a cada leitura. Guarde o resultado e invalide ao mudar.
- Buscar filho por filho no banco. Veja [árvores em banco relacional](../../../data-structures/tree/tree.md).

**Parentes:** [Iterator](../../behavioral-patterns/iterator/iterator.md) percorre; [Visitor](../../behavioral-patterns/visitor/visitor.md) opera; [Decorator](../decorator/decorator.md) é como um galho de um filho só.

## Referências

- [Refactoring Guru: Composite](https://refactoring.guru/design-patterns/composite)
