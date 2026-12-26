# Clean Architecture

Organiza o código em círculos. Quanto mais ao centro, mais importante e mais estável. Proposta por Robert C. Martin em 2012, juntando ideias da [hexagonal](../hexagonal/hexagonal.md), da Onion e outras.

**Regra da dependência:** o código de um círculo só conhece os de dentro. Nunca os de fora.

| Círculo (de dentro para fora) | Contém | Muda quando |
| --- | --- | --- |
| **Entities** | regras que existiriam sem software | o negócio muda |
| **Use Cases** | o que o sistema faz por alguém | um processo muda |
| **Interface Adapters** | controllers, presenters, repositórios | o formato muda |
| **Frameworks & Drivers** | web, banco, bibliotecas | a tecnologia muda |

## Exemplo

```ruby run
# Entity
Emprestimo = Struct.new(:livro, :dias) do
  def multa = [dias - 14, 0].max * 2
end

# Use Case: recebe e devolve dados simples
class DevolverLivro
  def initialize(repo:) = @repo = repo

  def call(livro:)
    emprestimo = @repo.buscar(livro)
    return { ok: false, motivo: :nao_emprestado } unless emprestimo

    @repo.remover(livro)
    { ok: true, multa: emprestimo.multa }
  end
end

# Interface Adapters
class RepoMemoria
  def initialize(lista) = @lista = lista
  def buscar(livro) = @lista.find { |e| e.livro == livro }
  def remover(livro) = @lista.reject! { |e| e.livro == livro }
end

class PresenterTexto
  def render(r) = r[:ok] ? "Devolvido. Multa: R$ #{r[:multa]}" : "Erro: #{r[:motivo]}"
end

caso = DevolverLivro.new(repo: RepoMemoria.new([Emprestimo.new("Duna", 17)]))
puts PresenterTexto.new.render(caso.call(livro: "Duna")) # => Devolvido. Multa: R$ 6
puts PresenterTexto.new.render(caso.call(livro: "Duna")) # => Erro: nao_emprestado
```

O caso de uso pode ser chamado por uma tela, por um job ou por um teste.

## Pastas que gritam o assunto

Martin fala em *screaming architecture*: a estrutura deveria dizer "biblioteca", não "Rails".

```text
app/
  emprestimos/          em vez de   controllers/
    devolver_livro.rb               models/
    emprestimo.rb                   services/
  catalogo/
```

## Quando vale a pena

Sistemas de vida longa, com regras próprias e mais de uma interface. **Para um CRUD**, MVC com alguns [service objects](../service-objects/service-objects.md) entrega antes e é mais fácil de ler.

## Armadilhas

- Copiar as quatro camadas em todo recurso, inclusive onde não há regra.
- Anotações do ORM dentro da entidade: a dependência aponta para fora.
- Confundir com DDD: DDD trata de **entender e modelar** o domínio; Clean, da **direção das dependências**. Combinam, mas são independentes.

## Referências

- [The Clean Architecture (Robert C. Martin)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)
- [Screaming Architecture](https://blog.cleancoder.com/uncle-bob/2011/09/30/Screaming-Architecture.html)
