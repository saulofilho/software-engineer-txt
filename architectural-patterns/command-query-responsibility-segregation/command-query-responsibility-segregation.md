# CQRS (Command Query Responsibility Segregation)

Usa um modelo para **escrever** e outro para **ler**.

- **Command:** muda o estado. "Reservar assento". Pode ser recusado.
- **Query:** só lê. Nunca muda nada.

As duas pedem coisas opostas: a escrita quer regras e consistência; a leitura quer velocidade e dados já juntos para a tela.

## Níveis

1. **Só no código:** classes separadas, mesmo banco. Resolve a maioria dos casos.
2. **Modelos de leitura próprios:** *view* materializada ou tabela desnormalizada.
3. **Bancos separados:** escrita no PostgreSQL, leitura no Elasticsearch, sincronizados por eventos.

## Exemplo

```ruby run
class Loja
  def initialize = (@eventos, @assinantes = [], [])
  def assinar(proj) = @assinantes << proj

  # Command: valida e registra. Não devolve dados de tela.
  def vender(produto, qtd)
    raise ArgumentError, "quantidade inválida" unless qtd.positive?

    evento = { produto: produto, qtd: qtd }
    @eventos << evento
    @assinantes.each { |a| a.aplicar(evento) }
  end
end

# Modelo de leitura: já no formato da pergunta "quais os mais vendidos?"
class MaisVendidos
  def initialize = @totais = Hash.new(0)
  def aplicar(e) = @totais[e[:produto]] += e[:qtd]
  def top(n) = @totais.max_by(n) { |_, q| q }
end

loja = Loja.new
ranking = MaisVendidos.new
loja.assinar(ranking)
loja.vender("café", 2)
loja.vender("chá", 5)
loja.vender("café", 4)
p ranking.top(1) # => [["café", 6]]
```

## CQRS e Event Sourcing

São coisas diferentes que combinam. **Event Sourcing** guarda a sequência de eventos como fonte da verdade, e o estado atual é calculado a partir dela. Dá para usar CQRS sem isso, e costuma ser melhor começar assim.

## Quando usar

- Leitura e escrita com volumes muito diferentes.
- Telas que juntam muitos agregados e ficam lentas.

**Evite no sistema inteiro:** aplique só na parte que precisa. Martin Fowler avisa que, para a maioria dos sistemas, ele adiciona complexidade arriscada.

## Armadilhas

- **Consistência eventual (nível 3):** o usuário salva, volta para a lista e não vê a mudança. Mostre o dado que ele acabou de enviar, ou leia do lado da escrita logo depois.
- **Reconstrução:** a projeção terá bugs. Planeje como refazê-la do zero.
- **Evento repetido:** a projeção precisa ser idempotente (o exemplo acima não é).

## Referências

- [CQRS (Martin Fowler)](https://martinfowler.com/bliki/CQRS.html)
- [Azure: padrão CQRS](https://learn.microsoft.com/azure/architecture/patterns/cqrs)
- [Event Sourcing (Martin Fowler)](https://martinfowler.com/eaaDev/EventSourcing.html)
