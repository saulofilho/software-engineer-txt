# Rails Engine

Uma mini-aplicação Rails (models, controllers, views, rotas, migrations) que se **monta dentro** de outra. A própria `Rails::Application` herda de `Rails::Engine`.

**Você já usa:** Devise, Active Storage, Action Mailbox, Mission Control e o painel do Solid Queue são engines.

## Quando usar

- A mesma funcionalidade em vários apps: painel administrativo, blog, suporte.
- Dividir um monólito em módulos com fronteira visível, antes de pensar em [microsserviços](../../../../architectural-patterns/microservices/microservices.md).

**Não use** para um punhado de métodos (uma gem comum basta) nem para compartilhar um model só.

## Criar

```bash
bin/rails plugin new billing --mountable
```

| Tipo | Namespace | Para |
| --- | --- | --- |
| `--mountable` | isolado: `Billing::Invoice`, tabela `billing_invoices` | o caso normal |
| `--full` | misturado ao app | estender o app hospedeiro |

```ruby
# billing/lib/billing/engine.rb
module Billing
  class Engine < ::Rails::Engine
    isolate_namespace Billing
  end
end

# billing/config/routes.rb
Billing::Engine.routes.draw do
  resources :invoices, only: %i[index show]
end
```

## Montar

```ruby
# Gemfile do app
gem "billing", path: "engines/billing"

# config/routes.rb
mount Billing::Engine, at: "/billing"
```

```bash
bin/rails billing:install:migrations
bin/rails db:migrate
```

## A engine não deve conhecer o app

Se a engine escreve `User`, ela só funciona em apps com `User`. Deixe o hospedeiro informar:

```ruby
# engine
module Billing
  mattr_accessor :customer_class, default: "User"
  def self.customer = customer_class.constantize
end

# app: config/initializers/billing.rb
Billing.customer_class = "Account"
```

A classe vai como **texto** porque, no initializer, ela ainda pode não ter sido carregada, e em desenvolvimento é recarregada.

## Rotas dos dois lados

- Na view da engine, `invoices_path` é da **engine**. Para uma rota do app: `main_app.root_path`.
- No app, para uma rota da engine: `billing.invoices_path`.

## Armadilhas

- Dependência circular: o app conhece a engine, nunca o contrário.
- As migrations são **copiadas**. Ao atualizar a engine, rode a instalação de novo.
- Testes: a engine traz um app mínimo em `test/dummy`.
- Para fronteiras sem engine, veja a gem **Packwerk**, da Shopify.

## Referências

- [Rails: Getting Started with Engines](https://guides.rubyonrails.org/engines.html)
- [Packwerk](https://github.com/Shopify/packwerk)
