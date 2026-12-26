# Abstract Factory

Cria **famílias** de objetos que combinam entre si, sem que o cliente conheça as classes concretas.

**Você já usa:** temas de interface, *drivers* de banco (a mesma fábrica entrega conexão, comando e leitor compatíveis; em .NET, `DbProviderFactory`).

## Problema

Botão claro com menu escuro. Se cada objeto é criado em separado, nada impede a mistura.

## Exemplo: nuvens

A fila e o armazenamento precisam ser do mesmo provedor.

```ruby run
class Aws
  def fila = "SQS"
  def arquivos = "S3"
end

class Gcp
  def fila = "Pub/Sub"
  def arquivos = "Cloud Storage"
end

class Local # família para os testes
  def fila = "array"
  def arquivos = "pasta tmp"
end

class Exportacao
  def initialize(nuvem) = @nuvem = nuvem
  def descrever = "grava em #{@nuvem.arquivos}, avisa por #{@nuvem.fila}"
end

NUVENS = { "aws" => Aws, "gcp" => Gcp, "local" => Local }.freeze
puts Exportacao.new(NUVENS.fetch("gcp").new).descrever
# => grava em Cloud Storage, avisa por Pub/Sub
```

A escolha acontece **uma vez**, no início do programa.

## Factory Method ou Abstract Factory?

| | [Factory Method](../factory-method/factory-method.md) | Abstract Factory |
| --- | --- | --- |
| Cria | um produto | uma família |
| Varia por | herança (subclasse) | composição (objeto fábrica) |

## Quando usar

- Existem conjuntos que não podem se misturar.
- Você troca o conjunto inteiro: plataforma, tema, ambiente de teste.

## Armadilhas

- Produto novo (`banco`) obriga a mexer em **todas** as fábricas.
- Com uma família só, é cerimônia: veja [YAGNI](../../../engineering-principles/yagni/yagni.md).

## Referências

- [Refactoring Guru: Abstract Factory](https://refactoring.guru/design-patterns/abstract-factory)
