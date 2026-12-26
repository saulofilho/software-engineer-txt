# Facade

Uma **porta única e simples** para um conjunto complicado de classes.

**Você já usa:** `Rails.logger`, `requests.get(url)` (por trás há pool, TLS, redirecionamento), o SDK de um serviço.

## Problema

Converter um vídeo exige abrir o arquivo, achar o codec, extrair o áudio, remixar e salvar. Cada tela que converte repete a sequência e conhece cinco classes.

## Exemplo

```ruby run
# Subsistema: várias peças, uma ordem certa.
Estoque   = Class.new { def reservar(sku) = "reservado #{sku}" }
Pagamento = Class.new { def cobrar(valor) = "cobrado #{valor}" }
Entrega   = Class.new { def agendar(sku) = "entrega de #{sku}" }

# Fachada: a operação que o resto do sistema quer.
class Loja
  def initialize(estoque: Estoque.new, pagamento: Pagamento.new, entrega: Entrega.new)
    @estoque, @pagamento, @entrega = estoque, pagamento, entrega
  end

  def comprar(sku, valor)
    [@estoque.reservar(sku), @pagamento.cobrar(valor), @entrega.agendar(sku)]
  end
end

puts Loja.new.comprar("livro", 40)
# => reservado livro
# => cobrado 40
# => entrega de livro
```

## Quando usar

- Uma sequência se repete em vários lugares.
- Definir a **entrada oficial** de um módulo, escondendo o resto. É o que mantém um monólito organizado.

A fachada não proíbe o acesso direto: quem precisa de detalhe ainda pode usar as peças.

## Armadilhas

- **Classe-deus:** se ela cresce sem parar, divida por assunto.
- Fachada que só repassa uma chamada não simplifica nada.
- Regra de negócio importante escondida nela: a fachada coordena, não decide.

**Parentes:** [Adapter](../adapter/adapter.md) converte uma interface; [Mediator](../../behavioral-patterns/mediator/mediator.md) coordena objetos que sabem dele. No backend, um *service object* ou um [API gateway](../../../architectural-patterns/microservices/microservices.md) faz papel parecido.

## Referências

- [Refactoring Guru: Facade](https://refactoring.guru/design-patterns/facade)
