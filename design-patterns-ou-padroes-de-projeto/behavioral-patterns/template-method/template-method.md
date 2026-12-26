# Template Method

A classe-mãe define o **esqueleto** do algoritmo; as filhas preenchem alguns passos, sem mudar a ordem.

**Você já usa:** `setup` / `test_*` / `teardown` do Minitest, `perform` do ActiveJob, ciclo de vida de componentes.

É o "princípio de Hollywood": *não nos ligue, nós ligamos para você*.

## Exemplo: importadores

```ruby run
class Importador
  def importar(texto) # o esqueleto: não sobrescreva
    linhas = ler(texto)
    validas = linhas.select { |l| valida?(l) }
    depois(validas)
    validas
  end

  private

  def ler(_texto) = raise(NotImplementedError, "#{self.class}#ler")
  def valida?(linha) = !linha.empty? # passo com padrão
  def depois(_linhas) = nil          # gancho opcional
end

class ImportadorCsv < Importador
  private

  def ler(texto) = texto.lines(chomp: true).map { |l| l.split(",") }
  def valida?(linha) = linha.size == 2
end

class ImportadorTexto < Importador
  private

  def ler(texto) = texto.lines(chomp: true)
  def depois(linhas) = puts("#{linhas.size} linhas")
end

p ImportadorCsv.new.importar("ana,10\nquebrada\nbia,20") # => [["ana", "10"], ["bia", "20"]]
ImportadorTexto.new.importar("um\n\ndois") # => 2 linhas
```

Três tipos de passo: **obrigatório** (levanta erro), **com padrão** e **gancho** vazio.

## Quando usar

- Vários processos com a mesma sequência e poucos passos diferentes.
- Frameworks: você controla o fluxo, o usuário preenche.

## Armadilhas

- Muitos passos abstratos tornam cada subclasse um quebra-cabeça.
- Filha que precisa pular um passo quebra o [LSP](../../../engineering-principles/solid/liskov-substitution-principle.md).
- Herança é ligação forte. Se os passos variam de forma independente, use [Strategy](../stategy/strategy.md).

## Referências

- [Refactoring Guru: Template Method](https://refactoring.guru/design-patterns/template-method)
