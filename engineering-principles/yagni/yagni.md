# YAGNI (You Aren't Gonna Need It)

Não construa algo porque *talvez* precise. Construa quando precisar de fato. Vem do Extreme Programming, de Kent Beck e Ron Jeffries.

## Os quatro custos de antecipar

Martin Fowler separa assim o preço de uma função que ninguém pediu:

1. **Construir:** o tempo gasto agora.
2. **Atrasar:** o que era necessário saiu depois.
3. **Carregar:** todo o resto fica mais difícil de mudar com ela ali.
4. **Consertar:** quando a necessidade chega, costuma ser diferente do imaginado.

## Exemplo

```ruby run
# Antecipado: formatos, idioma e estratégia que ninguém usa.
class RelatorioFlexivel
  def initialize(formato: :csv, idioma: :pt, compressor: nil, destino: nil)
    @formato, @idioma, @compressor, @destino = formato, idioma, compressor, destino
  end

  def gerar(linhas)
    case @formato
    when :csv then linhas.map { |l| l.join(",") }.join("\n")
    when :pdf, :xlsx then raise NotImplementedError # "depois a gente faz"
    end
  end
end

# O que foi pedido.
def relatorio_csv(linhas) = linhas.map { |l| l.join(",") }.join("\n")

dados = [["Ana", 10]]
p relatorio_csv(dados)                      # => "Ana,10"
p RelatorioFlexivel.new.gerar(dados)        # => "Ana,10"
```

Quando o PDF for pedido de verdade, a segunda versão é a mais fácil de mudar: não há suposições para desfazer.

## O que YAGNI não autoriza

- **Pular testes, nomes bons e refatoração.** YAGNI só é barato porque o código é fácil de mudar.
- **Ignorar decisões caras de reverter.** Pense antes em: formato de dados persistidos, API pública, isolamento entre clientes (*multitenancy*), segurança e trilha de auditoria.

A pergunta que separa os casos: *quanto custa adicionar isto depois?* Se for quase o mesmo que agora, espere.

## Referências

- [Yagni (Martin Fowler)](https://martinfowler.com/bliki/Yagni.html)
- Veja também: [KISS](../kiss/kiss.md), [DRY](../dry/dry.md)
