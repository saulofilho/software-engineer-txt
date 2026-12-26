# Proxy

Um **substituto** com a mesma interface, que controla o acesso ao objeto real: decide quando criar, quem pode usar, o que guardar.

**Você já usa:** associações do ActiveRecord (só consultam quando você lê), `Proxy` do JavaScript, NGINX como proxy reverso.

## Tipos

| Tipo | Faz |
| --- | --- |
| Virtual | adia a criação de algo caro (*lazy loading*) |
| De proteção | confere permissão antes |
| Remoto | representa um objeto em outra máquina (cliente gRPC) |
| De cache | devolve a resposta guardada |
| De registro | anota cada uso |

## Exemplo: virtual e de proteção

```ruby run
class Relatorio
  def initialize = puts("carregando...") # caro
  def ler = "dados"
end

class RelatorioPreguicoso
  def ler = (@real ||= Relatorio.new).ler
end

class RelatorioProtegido
  def initialize(alvo, papel) = (@alvo, @papel = alvo, papel)
  def ler
    raise SecurityError, "sem permissão" unless @papel == :admin

    @alvo.ler
  end
end

rel = RelatorioPreguicoso.new
begin
  RelatorioProtegido.new(rel, :leitor).ler
rescue SecurityError => e
  puts e.message # => sem permissão
end
puts RelatorioProtegido.new(rel, :admin).ler
# => carregando...
# => dados
```

O visitante sem permissão nem chegou a provocar o carregamento.

## Exemplo: `Proxy` nativo do JavaScript

```js run
const config = new Proxy({ porta: 3000 }, {
  get(alvo, chave) {
    if (!(chave in alvo)) throw new Error(`config "${String(chave)}" não existe`);
    return alvo[chave];
  },
});

console.log(config.porta); // => 3000
try {
  config.prota;            // erro de digitação vira erro visível
} catch (e) {
  console.log(e.message);  // => config "prota" não existe
}
```

## Armadilhas

- **Custo escondido:** uma linha que parece leitura de memória faz uma consulta ou chamada de rede. O N+1 nasce aí.
- **Proxy remoto não é local:** falha, demora e pode repetir. A interface igual não muda isso.
- Cache no proxy precisa de regra de validade.

**Parentes:** [Decorator](../decorator/decorator.md) tem a mesma forma, mas acrescenta; o proxy controla, e muitas vezes ele mesmo cria o objeto real.

## Referências

- [Refactoring Guru: Proxy](https://refactoring.guru/design-patterns/proxy)
- [MDN: Proxy](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Proxy)
