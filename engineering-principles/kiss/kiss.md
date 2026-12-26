# KISS (Keep It Simple, Stupid)

A maioria dos sistemas funciona melhor simples do que complicada. A frase é atribuída a Kelly Johnson, engenheiro da Lockheed: o avião precisava ser consertável por um mecânico comum, em campo, com poucas ferramentas.

**Simples não é curto.** É ter poucas coisas para manter na cabeça ao mesmo tempo. Uma linha genial que ninguém entende é complexa.

## Exemplo: metaprogramação sem motivo

```ruby run
# Complexo: esconde os métodos do leitor, do editor e da busca.
class Complexo
  %i[name email].each do |campo|
    define_method(campo) { instance_variable_get("@#{campo}") }
    define_method("#{campo}=") { |v| instance_variable_set("@#{campo}", v) }
  end
end

# Simples: a linguagem já tem isso.
class Simples
  attr_accessor :name, :email
end

a, b = Complexo.new, Simples.new
a.name = b.name = "Ana"
p a.name == b.name # => true
```

## Exemplo: aninhado ou direto

```python run
def desconto_aninhado(cliente):
    if cliente["ativo"]:
        if cliente["compras"] > 10:
            if cliente["vip"]:
                return 20
            else:
                return 10
        else:
            return 0
    else:
        return 0

def desconto(cliente):
    if not cliente["ativo"] or cliente["compras"] <= 10:
        return 0
    return 20 if cliente["vip"] else 10

ana = {"ativo": True, "compras": 12, "vip": True}
print(desconto_aninhado(ana), desconto(ana))  # => 20 20
```

## Na arquitetura

| Antes de adotar | Tente |
| --- | --- |
| Microsserviços | monólito com módulos bem separados |
| Kafka | uma tabela de tarefas, ou [Sidekiq](../../queues/queues.md) |
| Kubernetes | uma VM ou um serviço gerenciado |
| Elasticsearch | busca textual do [PostgreSQL](../../database/postgres/postgres.md) |

Cada peça nova precisa ser implantada, monitorada, atualizada e entendida por quem está de plantão.

## Sinais de alerta

- Você precisa explicar o código toda vez.
- Uma interface com uma única implementação, "por via das dúvidas".
- Mudar um campo passa por seis arquivos.

## O limite

Einstein é citado como autor de "tão simples quanto possível, mas não mais simples". Ignorar fuso horário, concorrência ou falha de rede não é simplicidade: é um bug adiado. A complexidade **do problema** (essencial) fica; a que nós criamos (acidental) sai.

## Referências

- [Simple Made Easy (Rich Hickey, vídeo)](https://www.infoq.com/presentations/Simple-Made-Easy/)
- [Choose Boring Technology (Dan McKinley)](https://mcfunley.com/choose-boring-technology)
- Veja também: [DRY](../dry/dry.md), [YAGNI](../yagni/yagni.md)
