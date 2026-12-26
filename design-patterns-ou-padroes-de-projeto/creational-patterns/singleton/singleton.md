# Singleton

Garante **uma única instância** de uma classe e um ponto global para chegar a ela. É o padrão mais fácil de escrever e o mais criticado.

## Exemplo

```ruby run
require "singleton"

class Config
  include Singleton
  attr_accessor :ambiente
end

Config.instance.ambiente = "teste"
p Config.instance.ambiente              # => "teste"
p Config.instance.equal?(Config.instance) # => true
begin
  Config.new
rescue NoMethodError
  puts "new é privado" # => new é privado
end
```

O módulo da biblioteca padrão já cuida da criação segura entre threads.

Em Python, um **módulo** já é um singleton: é carregado uma vez e fica em cache. Prefira isso a sobrescrever `__new__`.

## O problema

O Singleton junta duas decisões: *existe um só* (razoável) e *qualquer um alcança* (variável global).

- **Dependência escondida:** a assinatura do método não conta que ele usa `Config`.
- **Testes se contaminam:** o estado de um vaza para o próximo.
- **"Um só" muda:** um banco vira dois; um cliente vira vários.

## Alternativa: um só, mas injetado

```ruby run
class Relatorio
  def initialize(config:) = @config = config
  def titulo = "[#{@config[:ambiente]}] vendas"
end

config = { ambiente: "produção" }.freeze # criada uma vez, na partida
puts Relatorio.new(config: config).titulo                 # => [produção] vendas
puts Relatorio.new(config: { ambiente: "teste" }).titulo  # => [teste] vendas
```

Containers de injeção chamam isso de *escopo singleton*: uma instância, sem acesso global.

## Quando ainda faz sentido

- Log, métricas e configuração imutável.
- Recurso de fato único no processo, como um *pool* de conexões.

## Armadilhas

- É um por **processo**, não por sistema. Com 4 processos do Puma, há 4 instâncias. Para algo único no cluster, use o banco ou uma trava distribuída.
- Criação sob demanda, feita à mão, tem corrida entre threads.
- Estado mutável em servidor com threads vaza dados entre requisições.

## Referências

- [Refactoring Guru: Singleton](https://refactoring.guru/design-patterns/singleton)
- [Ruby: Singleton](https://docs.ruby-lang.org/en/3.4/Singleton.html)
- [Inversão de dependência](../../../engineering-principles/solid/dependency-inversion-principle.md)
