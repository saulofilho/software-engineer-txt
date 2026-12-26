# Factory Method

A classe-mãe declara **um método que cria**, e a subclasse decide o que criar. O resto do código da mãe usa o produto pela interface comum.

## Três coisas chamadas "factory"

| Nome | O que é |
| --- | --- |
| **Simple Factory** | um método com `case` que escolhe a classe. Não é do GoF, e é a mais usada |
| **Factory Method** | o método de criação é sobrescrito por subclasses |
| **[Abstract Factory](../abstract-factory/abstract-factory.md)** | um objeto que cria uma família |

Os arquivos `factory-method.rb`, `.py` e `.cs` desta pasta mostram a *Simple Factory*.

## Exemplo: Factory Method

```ruby run
class Logistica
  def planejar(carga)
    transporte = criar_transporte # não sabe qual será
    "#{carga}: #{transporte.entregar}"
  end

  def criar_transporte = raise(NotImplementedError)
end

Caminhao = Class.new { def entregar = "por estrada" }
Navio    = Class.new { def entregar = "por mar" }

class LogisticaRodoviaria < Logistica
  def criar_transporte = Caminhao.new
end

class LogisticaMaritima < Logistica
  def criar_transporte = Navio.new
end

puts LogisticaRodoviaria.new.planejar("soja") # => soja: por estrada
puts LogisticaMaritima.new.planejar("soja")   # => soja: por mar
```

## Exemplo: Simple Factory com registro

```python run
class Json:
    def dump(self, d): return "json"

class Csv:
    def dump(self, d): return "csv"

FORMATOS = {".json": Json, ".csv": Csv}

def exportador_para(arquivo):
    for sufixo, classe in FORMATOS.items():
        if arquivo.endswith(sufixo):
            return classe()
    raise ValueError(f"formato desconhecido: {arquivo}")

print(exportador_para("vendas.csv").dump([]))  # => csv
```

O importante é que **todos os produtos respondam à mesma mensagem** (`dump`). Se quem recebe precisa conferir o tipo para saber que método chamar, a fábrica não ajudou.

## Quando usar

- O tipo só se conhece em tempo de execução (extensão do arquivo, configuração).
- Criar exige passos que não devem se espalhar.
- Um framework precisa que o usuário forneça suas classes.

**Evite** embrulhar um `new` simples.

## Armadilhas

- `Object.const_get(params[:tipo]).new` deixa o usuário instanciar qualquer classe. Use uma lista permitida, como acima.

## Referências

- [Refactoring Guru: Factory Method](https://refactoring.guru/design-patterns/factory-method)
- [Comparação entre factories](https://refactoring.guru/design-patterns/factory-comparison)
