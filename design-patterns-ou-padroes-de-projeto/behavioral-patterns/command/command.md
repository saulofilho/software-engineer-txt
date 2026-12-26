# Command

Transforma um pedido em **objeto**. Com isso dá para guardar, enfileirar, registrar, repetir e desfazer.

**Você já usa:** jobs do Sidekiq (o nome da classe e os argumentos vão para o Redis), migrations do Rails (`up` e `down`), Ctrl+Z.

## Problema

O botão, o atalho de teclado e o menu fazem a mesma ação, e a lógica está copiada nos três. E ninguém consegue desfazer.

## Exemplo: desfazer e refazer

```ruby run
class Inserir
  def initialize(texto, trecho) = (@texto, @trecho = texto, trecho)
  def executar = @texto << @trecho
  def desfazer = @texto.slice!(-@trecho.size..)
end

class Historico
  def initialize = (@feitos, @desfeitos = [], [])

  def executar(cmd)
    cmd.executar
    @feitos.push(cmd)
    @desfeitos.clear # uma ação nova apaga o que se podia refazer
  end

  def desfazer
    cmd = @feitos.pop or return
    cmd.desfazer
    @desfeitos.push(cmd)
  end

  def refazer
    cmd = @desfeitos.pop or return
    cmd.executar
    @feitos.push(cmd)
  end
end

texto = +""
h = Historico.new
h.executar(Inserir.new(texto, "Olá"))
h.executar(Inserir.new(texto, ", mundo"))
puts texto # => Olá, mundo
h.desfazer
puts texto # => Olá
h.refazer
puts texto # => Olá, mundo
```

## Quando usar

- Desfazer, filas, agendamento, auditoria ("quem fez o quê").
- Repetir a operação em caso de falha.

**Evite** se a ação só roda uma vez, na hora. Em Ruby e JavaScript, uma lambda já é um Command sem o `desfazer`.

## Armadilhas

- Na fila, guarde **ids**, não objetos: o registro pode mudar antes de o job rodar.
- Se o comando pode ser repetido, ele precisa ser **idempotente**.
- Nem tudo se desfaz: um e-mail enviado pede uma ação compensatória.

**Parentes:** [Memento](../memento/memento.md) desfaz guardando o estado inteiro; [Strategy](../stategy/strategy.md) também embrulha comportamento, mas para trocar o *como*, não para registrar o *quê*.

## Referências

- [Refactoring Guru: Command](https://refactoring.guru/design-patterns/command)
- [Sidekiq: boas práticas](https://github.com/sidekiq/sidekiq/wiki/Best-Practices)
