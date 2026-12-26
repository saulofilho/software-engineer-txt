# Arquitetura Hexagonal (Ports and Adapters)

A regra de negócio fica no centro e **não conhece** banco, web nem fila. O mundo externo se liga a ela por **portas** (contratos) e **adaptadores** (implementações). Proposta por Alistair Cockburn em 2005. O hexágono é só um desenho com espaço para várias portas; seis lados não significam nada.

```text
   HTTP ─┐                          ┌─ PostgreSQL
   CLI  ─┼─► porta ─► NEGÓCIO ─► porta ─┼─ e-mail
  testes ┘   entrada          saída └─ memória (testes)
```

- **Porta de entrada (*driving*):** o que o sistema oferece. Ex.: `SacarDinheiro#call`.
- **Porta de saída (*driven*):** o que o sistema precisa. Ex.: "algo que ache e salve contas".
- **Regra de ouro:** a dependência aponta para dentro.

## Exemplo

```ruby run
# --- Negócio: nenhuma referência a framework ---
Conta = Struct.new(:id, :saldo) do
  def sacar(valor)
    raise ArgumentError, "saldo insuficiente" if valor > saldo

    self.saldo -= valor
  end
end

class SacarDinheiro # porta de entrada
  def initialize(contas:, avisos:) = (@contas, @avisos = contas, avisos)

  def call(id, valor)
    conta = @contas.achar(id)
    conta.sacar(valor)
    @contas.salvar(conta)
    @avisos.enviar("saque de #{valor}")
    conta.saldo
  end
end

# --- Adaptadores de saída ---
class ContasEmMemoria
  def initialize(*contas) = @dados = contas.to_h { |c| [c.id, c] }
  def achar(id) = @dados.fetch(id)
  def salvar(conta) = @dados[conta.id] = conta
end

class AvisosNoTerminal
  def enviar(texto) = puts(texto)
end

# --- Montagem: o único lugar que conhece todos ---
sacar = SacarDinheiro.new(contas: ContasEmMemoria.new(Conta.new(1, 100)), avisos: AvisosNoTerminal.new)
p sacar.call(1, 30)
# => saque de 30
# => 70
```

Em produção, `ContasEmMemoria` dá lugar a um adaptador com ActiveRecord, e `SacarDinheiro` não muda uma linha.

## Quando vale a pena

- Regras complexas, que vivem mais que o framework.
- Várias entradas (API, fila, CLI) ou fornecedores que podem mudar.
- Testes rápidos das regras, sem banco.

**Não vale** em CRUD simples: você escreve três camadas que só repassam dados. Veja [DDD + Hexagonal: sempre vale a pena?](../_test/ddd-hexagonal.md)

## Armadilhas

- **Porta que vaza:** devolver `ActiveRecord::Relation` pela porta traz o banco para dentro.
- **Modelo triplicado:** entidade, registro e DTO idênticos. Aceite o custo só onde a separação protege algo.
- **Transação** é um detalhe do banco que atravessa o caso de uso. Decida cedo quem abre: uma [Unit of Work](../../design-patterns-ou-padroes-de-projeto/behavioral-patterns/unit-of-work/unit-of-work.md) como porta resolve.
- Trocar de banco quase nunca acontece. O ganho real é **testar** e **entender** a regra isolada.

## Parentes

[Clean Architecture](../clean-architecture/clean-architecture.md) e Onion têm a mesma regra de dependência, com mais camadas nomeadas. A base é o [DIP](../../engineering-principles/solid/dependency-inversion-principle.md).

## Referências

- [Hexagonal Architecture (Alistair Cockburn)](https://alistair.cockburn.us/hexagonal-architecture)
- [AWS: padrão hexagonal](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/hexagonal-architecture.html)
