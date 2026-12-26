# Service Objects

Uma classe Ruby comum para **uma operação de negócio**: `FecharPedido`, `ImportarClientes`. Tira do controller e do model a coreografia que envolve vários objetos.

## Quando criar

- A ação mexe em mais de um model.
- Fala com serviço externo.
- É chamada de mais de um lugar (tela, API, job).

**Não crie** para embrulhar um `save`: `CreateUser.call(params)` que só faz `User.create(params)` é ruído.

## Exemplo

```ruby run
Resultado = Data.define(:ok, :valor, :erro) do
  def self.sucesso(valor) = new(ok: true, valor: valor, erro: nil)
  def self.falha(erro) = new(ok: false, valor: nil, erro: erro)
end

class FecharPedido
  def self.call(...) = new(...).call

  def initialize(itens:, gateway:, estoque:)
    @itens, @gateway, @estoque = itens, gateway, estoque
  end

  def call
    return Resultado.falha(:vazio) if @itens.empty?
    return Resultado.falha(:sem_estoque) unless @itens.all? { |i| @estoque.fetch(i, 0).positive? }
    return Resultado.falha(:recusado) unless @gateway.call(@itens.size * 10)

    @itens.each { |i| @estoque[i] -= 1 }
    Resultado.sucesso(@itens.size * 10)
  end
end

estoque = { "livro" => 1 }
aprova = ->(_valor) { true }

r = FecharPedido.call(itens: ["livro"], gateway: aprova, estoque: estoque)
p [r.ok, r.valor] # => [true, 10]
r = FecharPedido.call(itens: ["livro"], gateway: aprova, estoque: estoque)
p [r.ok, r.erro]  # => [false, :sem_estoque]
```

O controller fica só com a tradução para HTTP:

```ruby
def create
  resultado = FecharPedido.call(itens: carrinho.itens, gateway: Gateway, estoque: Estoque)
  if resultado.ok
    redirect_to pedido_path, notice: "Pedido fechado"
  else
    redirect_to carrinho_path, alert: t("pedido.erros.#{resultado.erro}")
  end
end
```

## Convenções que ajudam

- Nome de **verbo**, um método público (`call`).
- Receba dependências por parâmetro: o teste passa uma lambda, sem *mock*.
- Escolha **uma** forma de avisar falha (resultado ou exceção) e use em todos. Resultado para o esperado (cartão recusado); exceção para o inesperado (banco fora).

## Armadilhas

- **Service chamando service** em cadeia esconde o fluxo e as transações.
- **Chamada externa dentro da transação** segura bloqueios. Cobre fora dela.
- `app/services` com 200 arquivos soltos: agrupe por assunto (`Pedidos::Fechar`).
- Models viram sacos de dados. Regra que só depende do próprio objeto fica nele.

## Referências

- [Interactor Pattern](../interactor-pattern/interactor-pattern.md), a versão com contexto compartilhado
- [Service objects no GitLab (diretrizes)](https://docs.gitlab.com/development/reusing_abstractions/)
