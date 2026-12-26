# Interface Segregation Principle (ISP)

Nenhum cliente deve depender de métodos que não usa. Várias interfaces pequenas, pensadas para quem as consome, são melhores que uma grande.

## Antes

```csharp
interface IMultifuncional {
    void Imprimir(Documento d);
    void Digitalizar(Documento d);
    void EnviarFax(Documento d);
}

class ImpressoraSimples : IMultifuncional {
    public void Imprimir(Documento d) { /* ok */ }
    public void Digitalizar(Documento d) => throw new NotSupportedException();
    public void EnviarFax(Documento d) => throw new NotSupportedException();
}
```

A impressora simples mente sobre o que sabe fazer (o que também quebra o [LSP](liskov-substitution-principle.md)), e uma mudança no fax a obriga a recompilar.

## Depois

```csharp
interface IImpressora { void Imprimir(Documento d); }
interface IScanner    { void Digitalizar(Documento d); }

class ImpressoraSimples : IImpressora { /* só imprime */ }
class Multifuncional : IImpressora, IScanner { /* os dois */ }

// Pede só o que usa.
void ImprimirRelatorio(IImpressora impressora, Documento d) => impressora.Imprimir(d);
```

## Em linguagens dinâmicas

Ruby não tem `interface`, mas o princípio vale: **dependa de poucas mensagens**. Módulos pequenos agrupam cada capacidade.

```ruby run
module Imprime
  def imprimir(doc) = "imprimindo #{doc}"
end

module Digitaliza
  def digitalizar(doc) = "digitalizando #{doc}"
end

class ImpressoraSimples
  include Imprime
end

class Multifuncional
  include Imprime
  include Digitaliza
end

puts Multifuncional.new.digitalizar("nota")        # => digitalizando nota
puts ImpressoraSimples.new.respond_to?(:digitalizar) # => false
```

O mesmo raciocínio serve para argumentos: passe o `email`, não o `usuario` inteiro, se o método só usa o e-mail.

## Relação com os outros

- [SRP](single-responsibility-principle.md) olha para **quem implementa**; ISP olha para **quem usa**.
- Interfaces do tamanho certo facilitam o [DIP](dependency-inversion-principle.md).

## Exagero

Uma interface por método, sem consumidor diferente para cada uma, só espalha nomes. Separe quando houver clientes distintos.

## Referências

- [Microsoft: interfaces em C#](https://learn.microsoft.com/dotnet/csharp/fundamentals/types/interfaces)
- [SOLID, visão geral](solid.md)
