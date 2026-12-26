# TDD como ferramenta de design

TDD **não é uma arquitetura**, é um jeito de trabalhar. Está nesta pasta porque influencia a arquitetura: código difícil de testar quase sempre está acoplado demais. O ciclo completo e os exemplos estão em [Test-Driven Development](../../test/test-driven-development/test-driven-development.md).

## O teste reclama do design

| O teste está... | Provável causa | Saída |
| --- | --- | --- |
| Cheio de preparação | a classe precisa de coisas demais | dividir ([SRP](../../engineering-principles/solid/single-responsibility-principle.md)) |
| Cheio de *mocks* | a regra conversa com muita infraestrutura | [hexagonal](../hexagonal/hexagonal.md): lógica no centro |
| Quebrando a cada refatoração | testa como, não o quê | testar pela interface pública |
| Falhando às vezes | relógio, sorteio ou ordem escondidos | injetar a dependência |

## Exemplo: o relógio

Difícil de testar, porque a resposta depende de quando roda:

```ruby
def saudacao = Time.now.hour < 12 ? "Bom dia" : "Boa tarde"
```

Escrevendo o teste antes, a dependência aparece na assinatura:

```ruby run
def saudacao(agora: Time.now) = agora.hour < 12 ? "Bom dia" : "Boa tarde"

p saudacao(agora: Time.new(2026, 1, 1, 9))  # => "Bom dia"
p saudacao(agora: Time.new(2026, 1, 1, 12)) # => "Boa tarde"
```

## Núcleo funcional, casca imperativa

Uma arquitetura que nasce bem do TDD: **decisões** em funções puras, **efeitos** em uma casca fina.

```ruby run
# Núcleo: decide. Sem banco, sem e-mail. Testa-se com valores.
def avisos_de_vencimento(contas, hoje)
  contas.filter_map do |c|
    dias = c[:vence] - hoje
    { para: c[:email], texto: "vence em #{dias} dia(s)" } if (0..2).cover?(dias)
  end
end

contas = [{ email: "a@x.com", vence: 11 }, { email: "b@x.com", vence: 30 }]
avisos = avisos_de_vencimento(contas, 10)
p avisos.size         # => 1
p avisos.first[:texto] # => "vence em 1 dia(s)"

# Casca (não executada aqui): busca, chama o núcleo, envia.
#   avisos_de_vencimento(Conta.todas, Date.today).each { |a| Mailer.enviar(a) }
```

## Referências

- [Boundaries (Gary Bernhardt, vídeo)](https://www.destroyallsoftware.com/talks/boundaries)
- [Mocks Aren't Stubs (Martin Fowler)](https://martinfowler.com/articles/mocksArentStubs.html)
