# Concerns

Um **concern** é um [módulo](../modules-and-mixins/modules-and-mixins.md) com `ActiveSupport::Concern`, usado para compartilhar comportamento entre models ou controllers. Fica em `app/models/concerns` ou `app/controllers/concerns`.

## O que o `ActiveSupport::Concern` resolve

- `included do ... end` roda no contexto da classe: aceita `has_many`, `scope`, `validates`.
- `class_methods do ... end` define métodos de classe.
- Se um concern inclui outro, a ordem se resolve sozinha.

## Em models: arquivar em vez de apagar

```ruby
# app/models/concerns/archivable.rb
module Archivable
  extend ActiveSupport::Concern

  included do
    scope :archived, -> { where.not(archived_at: nil) }
    scope :active, -> { where(archived_at: nil) }
  end

  class_methods do
    def archive_older_than(date) = active.where(created_at: ...date).update_all(archived_at: Time.current)
  end

  def archive! = update!(archived_at: Time.current)
  def archived? = archived_at.present?
end

class Post < ApplicationRecord
  include Archivable
end

Post.active
Post.archive_older_than(1.year.ago)
```

É um bom concern: tem **nome de capacidade**, serve a vários models e depende de uma única coluna.

## Em controllers: autenticação

```ruby
# app/controllers/concerns/authenticatable.rb
module Authenticatable
  extend ActiveSupport::Concern

  included do
    before_action :require_login
    helper_method :current_user
  end

  class_methods do
    def allow_guests(**options) = skip_before_action(:require_login, **options)
  end

  private

  def current_user = @current_user ||= User.find_by(id: session[:user_id])
  def require_login = current_user || redirect_to(login_path)
end

class PostsController < ApplicationController
  include Authenticatable
  allow_guests only: %i[index show]
end
```

## A mesma coisa em Ruby puro

```ruby run
module Arquivavel
  def self.included(base) = base.extend(Classe) # o que o Concern faz por você

  module Classe
    def ativos(lista) = lista.reject(&:arquivado?)
  end

  def arquivar = @arquivado = true
  def arquivado? = !!@arquivado
end

class Post
  include Arquivavel
end

a, b = Post.new, Post.new
a.arquivar
p a.arquivado?              # => true
p Post.ativos([a, b]) == [b] # => true
```

## Quando não usar

- **Para encurtar um model gigante:** `UserPart1`, `UserPart2`. O objeto continua com 200 métodos, agora espalhados.
- Quando só um model usa e há um conceito próprio ali: crie um [objeto](../class-standalone/class-standalone.md).

## Armadilhas

- Dependência escondida: o concern chama `email`, mas nada diz que a classe precisa ter. Documente ou levante erro.
- Dois concerns com o mesmo método ou callback se atropelam em silêncio.
- Teste o concern uma vez, com exemplos compartilhados, nas classes que o incluem.

## Referências

- [ActiveSupport::Concern](https://api.rubyonrails.org/classes/ActiveSupport/Concern.html)
- [Put chubby models on a diet with concerns (DHH)](https://signalvnoise.com/posts/3372-put-chubby-models-on-a-diet-with-concerns)
