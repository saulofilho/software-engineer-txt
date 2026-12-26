# Decorator

Acrescenta comportamento a um objeto **embrulhando-o** em outro com a mesma interface. Dá para empilhar vários, em qualquer ordem.

**Você já usa:** `GzipWriter` em volta de um arquivo, middlewares, componentes que embrulham outros em React.

## Problema

Cliente HTTP com log, com nova tentativa, com cache... Por herança, seriam classes como `ClienteComLogECacheERetry`.

## Exemplo

```ruby run
class Http
  def initialize(falhas) = @falhas = falhas
  def get(url)
    raise IOError, "timeout" if (@falhas -= 1) >= 0

    "corpo de #{url}"
  end
end

class ComRetry
  def initialize(http, vezes:) = (@http, @vezes = http, vezes)
  def get(url)
    tentativa = 0
    begin
      @http.get(url)
    rescue IOError
      (tentativa += 1) < @vezes ? retry : raise
    end
  end
end

class ComCache
  def initialize(http) = (@http, @cache = http, {})
  def get(url) = @cache[url] ||= @http.get(url)
end

http = ComCache.new(ComRetry.new(Http.new(2), vezes: 3))
puts http.get("/a") # => corpo de /a
```

A ordem importa: cache por fora evita até a tentativa; por dentro, seria inútil para as falhas.

## Atalho no Ruby

`SimpleDelegator` repassa tudo que você não redefinir. É a base das gems de apresentação, como Draper.

```ruby run
require "delegate"

Usuario = Struct.new(:nome, :email)

class UsuarioNaTela < SimpleDelegator
  def nome = "Sr(a). #{super}"
end

u = UsuarioNaTela.new(Usuario.new("Alice", "a@x.com"))
puts u.nome  # => Sr(a). Alice
puts u.email # => a@x.com
```

## O `@decorator` do Python

É sintaxe para embrulhar **funções**. Mesma ideia, outro mecanismo.

```python run
from functools import wraps

def registrar(func):
    @wraps(func)                       # preserva nome e docstring
    def embrulho(*args, **kwargs):
        resultado = func(*args, **kwargs)
        print(f"{func.__name__}{args} -> {resultado}")
        return resultado
    return embrulho

@registrar
def somar(a, b):
    return a + b

somar(2, 3)           # => somar(2, 3) -> 5
print(somar.__name__)  # => somar
```

## Armadilhas

- **Identidade:** o objeto embrulhado não é `==` nem `is_a?` o original em toda linguagem.
- Muitas camadas deixam a pilha de erros longa.
- Interface grande obriga a repassar tudo à mão, se não houver delegação automática.

**Parentes:** [Proxy](../proxy/proxy.md) tem a mesma forma, mas controla o acesso; [Adapter](../adapter/adapter.md) muda a interface.

## Referências

- [Refactoring Guru: Decorator](https://refactoring.guru/design-patterns/decorator)
- [Ruby: SimpleDelegator](https://docs.ruby-lang.org/en/3.4/SimpleDelegator.html)
