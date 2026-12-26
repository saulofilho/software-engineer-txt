# Bridge

Separa uma **abstração** (o que se faz) da sua **implementação** (como se faz), para as duas crescerem sozinhas.

**Você já usa:** JDBC e ODBC: uma API de consulta de um lado, drivers do outro.

## Problema: explosão de subclasses

Dois eixos de variação com herança dão multiplicação:

```text
AlertaEmail   AlertaSms   AlertaSlack
ResumoEmail   ResumoSms   ResumoSlack     3 tipos × 3 canais = 9 classes
ConviteEmail  ConviteSms  ConviteSlack
```

Com Bridge vira soma: 3 + 3 = 6. O décimo canal custa uma classe, não três.

## Exemplo

```ruby run
# Implementação: como entregar
Email = Class.new { def enviar(t) = "email<#{t}>" }
Slack = Class.new { def enviar(t) = "slack<#{t}>" }

# Abstração: o que comunicar. Guarda a implementação: essa é a "ponte".
class Mensagem
  def initialize(canal) = @canal = canal
end

class Alerta < Mensagem
  def disparar(texto) = @canal.enviar("URGENTE: #{texto}")
end

class Resumo < Mensagem
  def disparar(itens) = @canal.enviar("#{itens.size} novidades")
end

puts Alerta.new(Slack.new).disparar("disco cheio") # => slack<URGENTE: disco cheio>
puts Resumo.new(Email.new).disparar([1, 2, 3])     # => email<3 novidades>
```

## Quando usar

- Duas dimensões que variam de forma independente (forma × cor, relatório × formato, dispositivo × controle).

**Com um eixo só** é apenas [Strategy](../../behavioral-patterns/stategy/strategy.md).

## Diferenças

- **[Adapter](../adapter/adapter.md)** conserta depois, com peças que já existiam. **Bridge** é planejado antes.
- **Strategy** troca um algoritmo; **Bridge** organiza duas hierarquias. O código fica parecido, a intenção não.

## Referências

- [Refactoring Guru: Bridge](https://refactoring.guru/design-patterns/bridge)
