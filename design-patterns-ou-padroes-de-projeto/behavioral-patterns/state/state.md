# State

O objeto muda de comportamento quando seu **estado interno** muda, como se trocasse de classe. Cada estado vira um objeto com as regras daquela fase.

**Você já usa:** pedido (criado, pago, enviado), conexão TCP, player (tocando, pausado).

## Problema

O mesmo `case status` aparece em `pagar`, `enviar`, `cancelar`... Um estado novo obriga a mexer em todos.

## Exemplo

```ruby run
class Estado
  def initialize(pedido) = @pedido = pedido
  def pagar = invalido(:pagar)
  def enviar = invalido(:enviar)
  def cancelar = invalido(:cancelar)

  private

  def invalido(acao) = raise("não dá para #{acao} em #{self.class}")
end

class Criado < Estado
  def pagar = @pedido.ir_para(Pago)
  def cancelar = @pedido.ir_para(Cancelado)
end

class Pago < Estado
  def enviar = @pedido.ir_para(Enviado)
  def cancelar = @pedido.ir_para(Cancelado) # aqui entraria o estorno
end

class Enviado < Estado; end
class Cancelado < Estado; end

class Pedido
  def initialize = ir_para(Criado)
  def ir_para(estado) = @estado = estado.new(self)
  def status = @estado.class.name
  %i[pagar enviar cancelar].each { |a| define_method(a) { @estado.public_send(a) } }
end

pedido = Pedido.new
pedido.pagar
pedido.enviar
puts pedido.status # => Enviado
begin
  pedido.cancelar
rescue => e
  puts e.message # => não dá para cancelar em Enviado
end
```

O padrão é **proibir**: só o que um estado declara é permitido.

## Quando usar

- Três ou mais estados com regras diferentes por ação.

**Para fluxos simples**, uma tabela de transições é mais curta e dá para ler inteira:

```ruby run
TRANSICOES = {
  criado: { pagar: :pago, cancelar: :cancelado },
  pago: { enviar: :enviado, cancelar: :cancelado }
}.freeze

p TRANSICOES.dig(:criado, :pagar)    # => :pago
p TRANSICOES.dig(:enviado, :cancelar) # => nil
```

## Armadilhas

- **Concorrência:** duas requisições leem "criado" e as duas pagam. Proteja no banco: `UPDATE ... WHERE status = 'criado'` e confira as linhas afetadas.
- Vários booleanos (`pago`, `enviado`, `cancelado`) permitem combinações impossíveis. Um campo só evita.

**Parentes:** a estrutura é igual à do [Strategy](../stategy/strategy.md), mas lá o cliente escolhe e as estratégias não se conhecem; aqui os estados trocam uns aos outros. Veja [máquinas de estado](../../../computer/maquinas-de-estado-state-machines/maquinas-de-estado-state-machines.md).

## Referências

- [Refactoring Guru: State](https://refactoring.guru/design-patterns/state)
- [AASM, máquina de estados em Ruby](https://github.com/aasm/aasm)
