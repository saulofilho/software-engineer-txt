# Padrões usados no Rails

Alguns vêm com o framework; outros a comunidade adotou para dividir models e controllers que cresceram. Cada um tem um exemplo em `.rb` nesta pasta.

## Qual usar

| Sintoma | Padrão |
| --- | --- |
| Controller com regra de negócio | [Service Object](service-objects.rb) |
| Consulta longa repetida | [Query Object](query-object.rb), ou antes um `scope` |
| Formulário que grava em várias tabelas | [Form Object](form-object.rb) |
| `if current_user.admin?` por toda parte | [Policy Object](policy-object.rb) |
| Formatação dentro do model | [Decorator](decorator.rb) ou [Presenter](presenter.rb) |
| Partial cheia de variáveis e condições | [ViewComponent](view-components.rb) |

## Os que vêm com o Rails

- **[MVC](mvc.rb):** a estrutura do framework. Veja [MVC](../../../../architectural-patterns/mvc/mvc.md).
- **[Active Record](active-record.rb):** cada objeto é uma linha da tabela e sabe se salvar. O padrão é de Martin Fowler; o Rails usa o nome.
- **[Observer](observer.rb):** saiu do Rails 4. Hoje se usam callbacks e `ActiveSupport::Notifications`. Veja [Callbacks e Observers](../observers-and-callbacks/observers-and-callbacks.md).

## Os que a comunidade adotou

- **[Service Object](service-objects.rb):** uma operação por classe. [Estudo completo](../../../../architectural-patterns/service-objects/service-objects.md).
- **[Query Object](query-object.rb):** dá nome a uma consulta. Devolva uma `Relation`, para poder encadear.
- **[Form Object](form-object.rb):** usa `ActiveModel` para validar uma tela que não corresponde a uma tabela.
- **[Policy Object](policy-object.rb):** responde "este usuário pode?". A gem **Pundit** segue essa convenção.
- **[Decorator](decorator.rb):** acrescenta métodos de apresentação a um registro. A gem **Draper** automatiza.
- **[Presenter](presenter.rb):** prepara os dados de uma **tela**, que podem vir de vários objetos. O decorator embrulha um só.
- **[ViewComponent](view-components.rb):** componente de interface em Ruby, testável isolado. É uma **gem criada pelo GitHub**, não parte do Rails. O Rails 6.1 adicionou o suporte a `render` de objetos.
- **[Repository](repository.rb):** pouco usado com ActiveRecord, que já faz esse papel. [Por quê](../../../../architectural-patterns/repository-pattern/repository-pattern.md).
- **[Factory](factory.rb):** no Rails quase sempre se refere a dados de teste, com **FactoryBot**.
- **[Singleton](singleton.rb):** `include Singleton` da biblioteca padrão. Use pouco: [por quê](../../../../design-patterns-ou-padroes-de-projeto/creational-patterns/singleton/singleton.md).

## Exemplo: policy sem gem

```ruby run
Usuario = Struct.new(:id, :admin)
Post = Struct.new(:autor_id, :publicado)

class PostPolicy
  def initialize(usuario, post) = (@usuario, @post = usuario, post)
  def ver? = @post.publicado || editar?
  def editar? = !@usuario.nil? && (@usuario.admin || @post.autor_id == @usuario.id)
end

rascunho = Post.new(1, false)
p PostPolicy.new(Usuario.new(1, false), rascunho).editar? # => true
p PostPolicy.new(Usuario.new(2, false), rascunho).ver?    # => false
p PostPolicy.new(nil, rascunho).ver?                      # => false
```

Um `false` esquecido aqui é falha de segurança: teste o usuário errado e o visitante, não só o caso feliz.

## Conselho

Comece com o Rails puro. Extraia um padrão quando houver **dor concreta** (arquivo difícil de mudar, teste lento), não por prevenção.

## Referências

- [Rails Guides](https://guides.rubyonrails.org/)
- [Pundit](https://github.com/varvet/pundit) · [ViewComponent](https://viewcomponent.org/) · [Draper](https://github.com/drapergem/draper)
