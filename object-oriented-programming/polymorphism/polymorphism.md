# Polymorphism (Polimorfismo)

Objetos diferentes respondem à **mesma mensagem**, cada um do seu jeito. Quem chama não precisa saber com quem está falando, e por isso não precisa de um `if` para cada tipo.

## O problema que resolve

```ruby
# Todo tipo novo obriga a mexer aqui, e em todo lugar que tem um case igual.
def frete(envio)
  case envio.tipo
  when "sedex" then 20 + envio.peso * 3
  when "pac" then 10 + envio.peso
  when "retirada" then 0
  end
end
```

## Com polimorfismo

```ruby run
Sedex    = Struct.new(:peso) { def frete = 20 + peso * 3 }
Pac      = Struct.new(:peso) { def frete = 10 + peso }
Retirada = Struct.new(:peso) { def frete = 0 }

envios = [Sedex.new(2), Pac.new(2), Retirada.new(2)]
p envios.map(&:frete) # => [26, 12, 0]
```

Um tipo novo é uma classe nova; o código que soma os fretes não muda. É o [Open/Closed](../../engineering-principles/solid/open-closed-principle.md) na prática.

## Tipos de polimorfismo

| Tipo | Ideia | Exemplo |
| --- | --- | --- |
| Subtipo | a subclasse redefine o método | `Dog < Animal` |
| *Duck typing* | basta ter o método | Ruby, Python |
| Interface | contrato explícito | `interface` em Java e C#, `Protocol` em Python |
| Paramétrico | o código serve para qualquer tipo | generics: `List<T>` |
| Ad hoc | mesmo nome, parâmetros diferentes | sobrecarga em Java e C# |

## Herança com contrato

```ruby run
class Animal
  def speak = raise(NotImplementedError, "#{self.class} precisa definir speak")
  def introduce = "Eu digo: #{speak}"
end

class Dog < Animal
  def speak = "Au!"
end

class Fish < Animal; end

puts Dog.new.introduce # => Eu digo: Au!
begin
  Fish.new.introduce
rescue NotImplementedError => e
  puts e.message # => Fish precisa definir speak
end
```

`NotImplementedError` não herda de `StandardError`, então um `rescue => e` comum **não** o captura.

## Contrato verificável em Python

```python run
from typing import Protocol

class Notifier(Protocol):
    def send(self, text: str) -> str: ...

class Email:
    def send(self, text: str) -> str:
        return f"email: {text}"

class Sms:
    def send(self, text: str) -> str:
        return f"sms: {text[:5]}"

def alert(channels: list[Notifier], text: str) -> list[str]:
    return [c.send(text) for c in channels]

print(alert([Email(), Sms()], "servidor caiu"))  # => ['email: servidor caiu', 'sms: servi']
```

`Email` não herda de nada: o verificador de tipos (mypy, pyright) confere só a forma.

## Quando não usar

- Dois casos que não vão crescer: um `if` é mais fácil de ler.
- As **operações** mudam mais que os tipos: veja [Visitor](../../design-patterns-ou-padroes-de-projeto/behavioral-patterns/visitor/visitor.md).

## Referências

- [Python: Protocol](https://typing.python.org/en/latest/spec/protocol.html)
- [Refactoring: Replace Conditional with Polymorphism](https://refactoring.guru/replace-conditional-with-polymorphism)
