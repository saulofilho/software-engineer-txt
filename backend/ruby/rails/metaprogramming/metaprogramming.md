# Metaprogramação em Ruby

Código que **escreve ou altera código** enquanto roda. É o que faz `has_many :posts` criar dezenas de métodos e `find_by_email` existir sem ninguém ter escrito.

## Ferramentas

| Ferramenta | Faz |
| --- | --- |
| `define_method` | cria um método com nome dinâmico |
| `public_send(nome)` | chama um método pelo nome |
| `method_missing` | responde ao que não existe |
| `instance_variable_get/set` | lê e grava variável de instância |
| `Class.new`, `const_get` | cria e busca classes |
| `inherited`, `included` | ganchos: avisam quando a classe é herdada ou o módulo, incluído |
| `refine` / `using` | altera uma classe só neste arquivo |

## Criar uma mini-DSL

Um método de classe que define métodos de instância: é assim que `validates` funciona.

```ruby run
module Validavel
  def self.included(base) = base.extend(Macros)

  module Macros
    def regras = @regras ||= []

    def exige(*campos, msg: "é obrigatório")
      campos.each do |campo|
        attr_accessor campo
        regras << ->(obj) { "#{campo} #{msg}" if obj.public_send(campo).to_s.empty? }
      end
    end
  end

  def erros = self.class.regras.filter_map { |r| r.call(self) }
end

class Pessoa
  include Validavel
  exige :nome, :email
end

ana = Pessoa.new
ana.nome = "Ana"
p ana.erros # => ["email é obrigatório"]
```

## `method_missing`, do jeito certo

Duas obrigações: chamar `super` para o que você não trata e definir `respond_to_missing?`.

```ruby run
class Config
  def initialize(dados) = @dados = dados

  def method_missing(nome, *args)
    @dados.key?(nome) && args.empty? ? @dados[nome] : super
  end

  def respond_to_missing?(nome, privado = false) = @dados.key?(nome) || super
end

c = Config.new({ porta: 3000 })
p c.porta                # => 3000
p c.respond_to?(:porta)  # => true
begin
  c.prota
rescue NoMethodError
  puts "erro de digitação aparece" # => erro de digitação aparece
end
```

Sem o `super`, `c.prota` devolveria `nil`, e o erro surgiria longe dali. Se os nomes são conhecidos de antemão, prefira `define_method`: é mais rápido e aparece em `methods`.

## Singleton e refinements

```ruby run
# Método singleton: só deste objeto. Métodos de classe são isso: singletons da classe.
obj = Object.new
def obj.oi = "só eu tenho"
p obj.singleton_methods # => [:oi]

# Refinement: mexe em String apenas onde houver `using`.
module Grito
  refine(String) { def gritar = "#{upcase}!" }
end
using Grito
puts "olá".gritar # => OLÁ!
```

Refinement é a alternativa segura ao *monkey patch* global, que muda `String` para o programa inteiro, gems incluídas.

## Quando usar

Em bibliotecas e para remover repetição **estrutural** real. Em código de negócio, quase nunca: a busca por texto não acha `def total` se o nome foi montado em tempo de execução.

## Armadilhas

- **Segurança:** `send(params[:acao])` deixa o usuário chamar qualquer método, até privado. Use lista permitida e `public_send`.
- `eval` com texto de fora executa o que mandarem.
- `NoMethodError` com pilha confusa: registre em comentário o que é gerado.

## Arquivos

[metaprogramming.rb](metaprogramming.rb) · [method-missing.rb](../method-missing/method-missing.rb) · [refinements.rb](../refinements/refinements.rb) · [singleton-methods.rb](../singleton-methods/singleton-methods.rb)

## Referências

- [Ruby: refinements](https://docs.ruby-lang.org/en/3.4/syntax/refinements_rdoc.html)
- [Ruby: BasicObject#method_missing](https://docs.ruby-lang.org/en/3.4/BasicObject.html#method-i-method_missing)
