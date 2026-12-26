# Builder

Monta um objeto complexo **passo a passo** e só o entrega quando está completo e válido.

**Você já usa:** `User.where(...).order(...).limit(10)`, `StringBuilder`, Dockerfile em estágios.

## Problema

`new Pizza("G", true, false, null, true, null)`: ninguém sabe o que é cada argumento. Chama-se *construtor telescópico*.

Em Ruby, Python, Kotlin e C#, **parâmetros nomeados** já resolvem a maioria dos casos. O Builder compensa quando há passos, ordem ou validação entre as partes.

## Exemplo

```ruby run
class Consulta
  def initialize(tabela, partes = {}) = (@tabela, @partes = tabela, partes)

  # Cada passo devolve um builder NOVO: consultas podem ser reaproveitadas.
  def onde(cond) = com(onde: [*@partes[:onde], cond])
  def ordem(col) = com(ordem: col)
  def limite(n) = com(limite: Integer(n))

  def to_sql
    raise ArgumentError, "limite sem ordem é imprevisível" if @partes[:limite] && !@partes[:ordem]

    sql = "SELECT * FROM #{@tabela}"
    sql += " WHERE #{@partes[:onde].join(" AND ")}" if @partes[:onde]
    sql += " ORDER BY #{@partes[:ordem]}" if @partes[:ordem]
    sql += " LIMIT #{@partes[:limite]}" if @partes[:limite]
    sql
  end

  private

  def com(mudanca) = self.class.new(@tabela, @partes.merge(mudanca))
end

ativos = Consulta.new("users").onde("ativo")
puts ativos.ordem("nome").limite(5).to_sql # => SELECT * FROM users WHERE ativo ORDER BY nome LIMIT 5
puts ativos.to_sql                         # => SELECT * FROM users WHERE ativo
begin
  ativos.limite(5).to_sql
rescue ArgumentError => e
  puts e.message # => limite sem ordem é imprevisível
end
```

(O exemplo monta SQL só para mostrar o padrão. Com dados de usuário, use parâmetros, nunca interpolação.)

## Builder em testes

*Test data builder*: `um_pedido.pago.com_itens(3).build` mostra só o que importa ao teste. FactoryBot segue essa linha com *traits*.

## Armadilhas

- **Builder mutável reaproveitado** carrega configuração de um uso para outro. Devolver uma cópia evita.
- Objeto pela metade: valide no passo final, não antes.

**Parentes:** [Abstract Factory](../abstract-factory/abstract-factory.md) entrega na hora; Builder, no fim dos passos.

## Referências

- [Refactoring Guru: Builder](https://refactoring.guru/design-patterns/builder)
- [FactoryBot](https://thoughtbot.github.io/factory_bot/)
