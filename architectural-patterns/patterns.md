# Sete padrões de arquitetura em resumo

Mapa rápido, com link para o estudo de cada um. Para a comparação longa, veja [Arquiteturas de Software](software-architectures.md).

| Padrão | Ideia | Ganha | Paga |
| --- | --- | --- | --- |
| **Camadas (n-tier)** | apresentação → negócio → persistência → banco | fácil de entender | mudança simples atravessa todas |
| **[Microsserviços](microservices/microservices.md)** | serviços pequenos, cada um com seu dado | publicação independente | rede, operação, consistência |
| **Monólito** | uma unidade só | simples de criar, testar e publicar | exige disciplina ao crescer |
| **[Orientada a eventos](event-driven-architecture/event-driven-architecture.md)** | reagir a fatos por um broker | baixo acoplamento, absorve picos | difícil de seguir o fluxo |
| **[MVC](mvc/mvc.md)** | controller recebe, model decide, view mostra | padrão conhecido na web | incha com regra de negócio |
| **[SOA](service-oriented-architecture/service-oriented-architecture-soa.md)** | serviços da empresa ligados por um barramento | integra legados | barramento vira gargalo |
| **Primário-réplica** (antes *master-slave*) | um escreve, os outros copiam | leitura escala, há reserva | réplica atrasada |

## Como escolher

1. **Um time, produto novo:** monólito em camadas ou MVC.
2. **Regra de negócio pesada:** [hexagonal](hexagonal/hexagonal.md) ou [clean](clean-architecture/clean-architecture.md), ainda em um monólito.
3. **Muitos interessados no mesmo fato, ou picos:** eventos.
4. **Muitos times se atrapalhando:** microsserviços.

Eles se combinam: um microsserviço pode ser hexagonal por dentro, usar MVC na borda e publicar eventos.

## Primário-réplica: ler o que acabou de escrever

A réplica costuma atrasar alguns milissegundos. O usuário salva o perfil, a página seguinte lê da réplica e mostra o antigo.

```ruby run
class Banco
  def initialize = (@primario, @replica, @ultima_escrita = {}, {}, {})

  def escrever(usuario, valor, agora)
    @primario[usuario] = valor
    @ultima_escrita[usuario] = agora
  end

  def replicar = @replica = @primario.dup

  # Quem escreveu há pouco lê do primário.
  def ler(usuario, agora)
    recente = @ultima_escrita[usuario] && agora - @ultima_escrita[usuario] < 2
    (recente ? @primario : @replica)[usuario]
  end
end

b = Banco.new
b.escrever(:ana, "v1", 0)
b.replicar
b.escrever(:ana, "v2", 10)
p b.ler(:ana, 11) # => "v2"
p b.ler(:ana, 13) # => "v1"
```

Na segunda leitura a réplica ainda não recebeu a mudança: a janela de 2 segundos foi curta demais. O Rails usa essa mesma técnica, e o tempo é configurável.

## Referências

- [Azure: estilos de arquitetura](https://learn.microsoft.com/azure/architecture/guide/architecture-styles/)
- [Rails: vários bancos de dados](https://guides.rubyonrails.org/active_record_multiple_databases.html)
