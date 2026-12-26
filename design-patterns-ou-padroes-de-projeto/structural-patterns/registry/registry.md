# Registry

Um ponto conhecido para **guardar e achar objetos por uma chave**. Não é do GoF: está em *Patterns of Enterprise Application Architecture*, de Martin Fowler.

- **Não cria** objetos (isso é das factories): guarda e devolve.
- **Não coordena** a conversa entre eles.

**Você já usa:** `Mime::Type.register` e os adaptadores do Rails, o registro de plugins de um editor, tabelas de rotas.

## Exemplo

```ruby run
class Registry
  def initialize = @items = {}

  def register(key, &factory)
    raise ArgumentError, "#{key} já registrado" if @items.key?(key)

    @items[key] = factory
  end

  def fetch(key)
    @items.fetch(key) { raise KeyError, "#{key}? conheço: #{@items.keys.join(", ")}" }.call
  end
end

exporters = Registry.new
exporters.register(:csv)  { ->(rows) { rows.map { |r| r.join(",") }.join(";") } }
exporters.register(:size) { ->(rows) { rows.size } }

p exporters.fetch(:csv).call([[1, 2], [3, 4]]) # => "1,2;3,4"
begin
  exporters.fetch(:pdf)
rescue KeyError => e
  puts e.message # => pdf? conheço: csv, size
end
```

Três cuidados no exemplo: recusa **chave repetida**, dá um **erro útil** e é uma **instância**, então cada teste cria o seu.

## Quando usar

- Extensões que se cadastram: plugins, formatos, tratadores por tipo de evento.
- Escolher a implementação por um nome vindo de configuração.

## Armadilhas

- Registro **global e mutável** é um [Singleton](../../creational-patterns/singleton/singleton.md) com outro nome: dependência escondida e testes que se contaminam.
- **Service Locator:** se toda classe busca o que precisa em `Registry.get(:x)`, ninguém vê as dependências. Prefira [injetar](../../../engineering-principles/solid/dependency-inversion-principle.md).
- **Ordem de carga:** buscar antes de o plugin se registrar.
- Com threads, registre tudo na partida e congele.

## Referências

- [Registry (Martin Fowler)](https://martinfowler.com/eaaCatalog/registry.html)
- [Inversion of Control e Service Locator (Martin Fowler)](https://martinfowler.com/articles/injection.html)
