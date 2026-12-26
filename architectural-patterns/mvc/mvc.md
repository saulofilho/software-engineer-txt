# MVC (Model-View-Controller)

Divide a aplicação em três papéis:

- **Model:** dados e regras de negócio.
- **View:** o que o usuário vê (HTML, JSON).
- **Controller:** recebe a requisição, chama o model e escolhe a view.

Nasceu no Smalltalk, no fim dos anos 1970, para interfaces de desktop. A versão da web (Rails, Django, Laravel, Spring MVC) é uma adaptação: a view não observa o model, porque cada requisição é independente.

```text
requisição ─► rota ─► controller ─► model ─► banco
                          │           │
resposta ◄──── view ◄─────┴── dados ◄─┘
```

## Exemplo sem framework

```ruby run
class Tarefa # model: sabe a regra, não sabe de tela
  attr_reader :titulo

  def initialize(titulo) = @titulo = titulo.to_s.strip
  def valida? = !titulo.empty?
end

class TarefaView # view: sabe mostrar, não decide
  def criada(t) = "<li>#{t.titulo}</li>"
  def erro = "<p>Título é obrigatório</p>"
end

class TarefasController # controller: liga os dois
  def initialize(repo) = (@repo, @view = repo, TarefaView.new)

  def create(params)
    tarefa = Tarefa.new(params[:titulo])
    return [422, @view.erro] unless tarefa.valida?

    @repo << tarefa
    [201, @view.criada(tarefa)]
  end
end

app = TarefasController.new([])
p app.create({ titulo: " estudar " }) # => [201, "<li>estudar</li>"]
p app.create({ titulo: "" })          # => [422, "<p>Título é obrigatório</p>"]
```

## Em Rails

```ruby
class TasksController < ApplicationController
  def create
    @task = current_user.tasks.build(params.expect(task: [:title]))
    if @task.save
      redirect_to @task
    else
      render :new, status: :unprocessable_content
    end
  end
end
```

(`params.expect` é do Rails 8. Antes: `params.require(:task).permit(:title)`.)

## Problemas comuns

| Sintoma | Causa | Saída |
| --- | --- | --- |
| Controller gordo | regra de negócio nele | [service object](../service-objects/service-objects.md) |
| Model gordo | tudo sobre "usuário" em uma classe | dividir por assunto; [concerns](../../backend/ruby/rails/concerns/concerns.md) com cuidado |
| Consulta na view | `user.posts.count` dentro do laço | carregar antes, com `includes` |

## Quando usar

É o começo certo para aplicações web com telas e CRUD. Quando a regra de negócio cresce mais que as telas, isole-a com a ideia da [hexagonal](../hexagonal/hexagonal.md), sem abandonar o MVC na borda.

## Parentes

- **MVP / MVVM:** a view conversa com um intermediário que guarda o estado da tela. Comum em mobile e em front-ends reativos.

## Referências

- [Rails: Action Controller](https://guides.rubyonrails.org/action_controller_overview.html)
- [GUI Architectures (Martin Fowler)](https://martinfowler.com/eaaDev/uiArchs.html)
