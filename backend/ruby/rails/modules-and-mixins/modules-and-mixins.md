# Módulos e Mixins

Um **módulo** agrupa métodos e constantes, mas não gera instâncias. Tem dois usos:

1. **Namespace:** `Billing::Invoice` não conflita com `Tax::Invoice`.
2. **Mixin:** empresta comportamento a várias classes, sem herança.

## Três formas de misturar

| Palavra | Onde os métodos entram |
| --- | --- |
| `include` | instâncias, **depois** da classe na busca |
| `prepend` | instâncias, **antes** da classe (consegue embrulhar) |
| `extend` | no próprio objeto; em uma classe, viram métodos de classe |

```ruby run
module Registro
  def salvar = "log > #{super}"
end

class Base
  def salvar = "salvo"
end

class ComPrepend < Base
  prepend Registro
  def salvar = "filho > #{super}"
end

class ComInclude < Base
  include Registro
  def salvar = "filho > #{super}"
end

puts ComPrepend.new.salvar # => log > filho > salvo
puts ComInclude.new.salvar # => filho > log > salvo
p ComPrepend.ancestors.first(3) # => [Registro, ComPrepend, Base]
```

`ancestors` mostra a ordem exata em que o Ruby procura um método. É a primeira coisa a olhar quando "o método errado" é chamado.

## Mixin com contrato

`Comparable` e `Enumerable` são o modelo: você define **um** método e ganha dezenas.

```ruby run
class Versao
  include Comparable
  attr_reader :partes

  def initialize(texto) = @partes = texto.split(".").map(&:to_i)
  def <=>(outra) = partes <=> outra.partes
  def to_s = partes.join(".")
end

lista = %w[1.10.0 1.9.2 2.0.0].map { |t| Versao.new(t) }
puts lista.min                                    # => 1.9.2
p Versao.new("1.10.0") > Versao.new("1.9.2")      # => true
p Versao.new("1.5.0").between?(lista[1], lista[2]) # => false
```

Como texto, `"1.10.0" < "1.9.2"`. O módulo resolve com uma linha de `<=>`.

## Quando usar

- Várias classes **sem parentesco** partilham uma capacidade.
- No Rails, [concerns](../concerns/concerns.md) são mixins com açúcar para callbacks e métodos de classe.

**Prefira um objeto separado** quando o módulo precisa de estado próprio ou só existe para encurtar uma classe gigante.

## Armadilhas

- Dois módulos com o mesmo método: vence o **último** incluído, sem aviso.
- Variável de instância em mixin pode colidir com a da classe.
- Incluir vários módulos esconde de onde vem cada método. Pergunte ao Ruby: `obj.method(:salvar).owner`.

## Referências

- [Ruby: Module](https://docs.ruby-lang.org/en/3.4/Module.html)
- [modules-and-mixins.rb](modules-and-mixins.rb) · [duck-typing.rb](../duck-typing/duck-typing.rb)
