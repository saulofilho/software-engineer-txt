# Chain of Responsibility

Passa um pedido por uma **corrente de tratadores**. Cada um decide: trato, repasso, ou os dois. Quem envia não sabe quem vai responder.

**Você já usa:** middlewares do Rack, Express e ASP.NET; eventos do DOM subindo pela página.

## Problema

Um método com verificações em sequência (autenticação, limite, permissão), que cresce a cada regra e não deixa reordenar nem reaproveitar.

## Exemplo: middlewares

```ruby run
class Handler
  def initialize(nxt = nil) = @next = nxt
  def call(req) = @next ? @next.call(req) : "200 OK"
end

class Auth < Handler
  def call(req) = req[:user] ? super : "401 sem login"
end

class RateLimit < Handler
  def call(req) = req[:hits] > 100 ? "429 devagar" : super
end

app = RateLimit.new(Auth.new) # a ordem é decidida na montagem
puts app.call(user: "ana", hits: 3)   # => 200 OK
puts app.call(user: nil, hits: 3)     # => 401 sem login
puts app.call(user: "ana", hits: 500) # => 429 devagar
```

## Quando usar

- Várias regras independentes, em ordem configurável.
- O conjunto de tratadores muda em tempo de execução.

**Evite** se sempre há exatamente um tratador conhecido: um `case` ou um hash basta.

## Armadilhas

- Um pedido pode chegar ao fim **sem ninguém tratar**. Defina o final da corrente.
- A ordem importa: limitar antes de autenticar protege o banco de senhas; depois, permite limite por usuário.

**Parentes:** [Decorator](../../structural-patterns/decorator/decorator.md) também encadeia, mas não interrompe o fluxo por contrato. [Command](../command/command.md) pode ser o pedido que percorre a corrente.

## Referências

- [Refactoring Guru: Chain of Responsibility](https://refactoring.guru/design-patterns/chain-of-responsibility)
- [Rack: especificação](https://github.com/rack/rack/blob/main/SPEC.rdoc)
