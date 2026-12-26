# DDD (Domain-Driven Design)

Fazer o software falar a língua de quem entende do negócio. O nome vem do livro de Eric Evans (2003). Tem uma metade **estratégica** (como dividir o problema) e uma **tática** (como escrever o código). A primeira é a mais importante e a mais pulada.

## Estratégico

- **Linguagem ubíqua:** o termo do especialista é o nome da classe. Se ele diz "apólice", não existe `ContractData`.
- **Bounded context:** a fronteira em que uma palavra tem um só sentido. "Cliente" para Vendas (interesse, funil) não é "cliente" para Cobrança (CNPJ, inadimplência). São dois modelos, e está certo.
- **Context map:** como os contextos se relacionam. A **camada anticorrupção** traduz um modelo alheio para que ele não contamine o seu.
- **Subdomínios:** *core* (onde a empresa ganha; invista), *supporting* e *generic* (compre pronto).

## Tático

| Bloco | O que é | Exemplo |
| --- | --- | --- |
| **Value Object** | definido pelo valor, imutável | `Dinheiro`, `CPF`, `Periodo` |
| **Entity** | tem identidade que dura | `Pedido` nº 42 |
| **Aggregate** | grupo salvo junto, com uma raiz que protege as regras | `Pedido` + itens |
| **Repository** | guarda e busca agregados | `Pedidos` |
| **Domain Service** | regra que não cabe em um objeto só | transferência entre contas |
| **Domain Event** | algo que aconteceu | `PedidoPago` |

## Exemplo

```ruby run
Dinheiro = Data.define(:centavos) do # value object: imutável, igual por valor
  def self.reais(v) = new((v * 100).round)
  def +(outro) = with(centavos: centavos + outro.centavos)
  def to_s = format("R$ %.2f", centavos / 100.0)
end

class Pedido # raiz do agregado
  LIMITE = 3
  attr_reader :eventos

  def initialize(id) = (@id, @itens, @status, @eventos = id, [], :aberto, [])

  def adicionar(preco)
    raise "pedido já fechado" unless @status == :aberto
    raise "máximo de #{LIMITE} itens" if @itens.size >= LIMITE

    @itens << preco
  end

  def fechar
    raise "pedido vazio" if @itens.empty?

    @status = :fechado
    @eventos << [:pedido_fechado, @id]
  end

  def total = @itens.reduce(Dinheiro.new(0), :+)
end

pedido = Pedido.new(42)
pedido.adicionar(Dinheiro.reais(19.9))
pedido.adicionar(Dinheiro.reais(5))
pedido.fechar
puts pedido.total      # => R$ 24.90
p pedido.eventos       # => [[:pedido_fechado, 42]]
begin
  pedido.adicionar(Dinheiro.reais(1))
rescue => e
  puts e.message       # => pedido já fechado
end
```

Ninguém mexe em `itens` por fora: a raiz garante que um pedido inválido não exista.

## Regras para agregados

1. Mantenha-os **pequenos**.
2. Refira-se a outro agregado **pelo id**, não pelo objeto.
3. Uma transação altera **um** agregado. Entre eles, use eventos e aceite consistência eventual.

## Quando usar

Domínio com regras, exceções e especialistas: seguro, logística, crédito. **Em CRUD**, a parte tática é peso morto; a linguagem ubíqua ainda ajuda.

## Armadilhas

- **Modelo anêmico:** classes só com atributos e toda a regra em services.
- Fazer só o tático ("temos Repository, logo é DDD").
- Um modelo único de `Cliente` para a empresa inteira.

## Referências

- [DDD Reference (Eric Evans, PDF gratuito)](https://www.domainlanguage.com/ddd/reference/)
- [Bounded Context (Martin Fowler)](https://martinfowler.com/bliki/BoundedContext.html)
- [Anemic Domain Model (Martin Fowler)](https://martinfowler.com/bliki/AnemicDomainModel.html)
