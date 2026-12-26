# Hash Table

Associa chaves a valores. Uma **função de hash** transforma a chave em número, e o número diz em qual posição (*bucket*) de um array interno o par fica. Buscar uma chave deixa de ser "procurar" e vira "calcular onde está".

Nomes por linguagem: `Hash` (Ruby), `dict` (Python), `Map` (JavaScript), `HashMap` (Java), `Dictionary` (C#).

| Operação | Média | Pior caso |
| --- | --- | --- |
| Buscar, inserir, remover | O(1) | O(n), se muitas chaves colidirem |
| Percorrer | O(n) | O(n) |

## Colisões

Duas chaves diferentes podem cair no mesmo bucket. As soluções clássicas:

- **Encadeamento:** cada bucket guarda uma lista de pares.
- **Endereçamento aberto:** se o lugar está ocupado, tenta o próximo segundo uma regra. É o que `dict` do CPython e `Hash` do Ruby usam.

Quando a ocupação (*load factor*) passa de um limite, a tabela cresce e redistribui tudo.

## Exemplo: uma tabela mínima

```ruby run
class TinyHash
  def initialize(size = 4)
    @buckets = Array.new(size) { [] }
    @count = 0
  end

  def []=(key, value)
    grow if @count >= @buckets.size
    pair = bucket(key).find { |k, _| k.eql?(key) }
    if pair
      pair[1] = value
    else
      bucket(key) << [key, value]
      @count += 1
    end
  end

  def [](key)
    bucket(key).find { |k, _| k.eql?(key) }&.last
  end

  private

  def bucket(key) = @buckets[key.hash % @buckets.size]

  def grow
    pairs = @buckets.flatten(1)
    @buckets = Array.new(@buckets.size * 2) { [] }
    pairs.each { |k, v| bucket(k) << [k, v] }
  end
end

h = TinyHash.new
10.times { |i| h["k#{i}"] = i * i }
p h["k7"]    # => 49
p h["nada"]  # => nil
```

## Quando usar

- Buscar por identificador, contar ocorrências, agrupar, guardar resultado ([memoização](../../recursion/memoization/memoization.md)).

**Evite** quando precisar de faixa ("todos entre 10 e 20") ou do menor elemento: hash não guarda ordem de valor. Para isso, [árvore](../tree/tree.md) ou [heap](../../algorithms/heaps.md).

```ruby run
palavras = %w[ama roma amor sol los]
grupos = palavras.group_by { |w| w.chars.sort.join }
p grupos.values.select { |g| g.size > 1 } # => [["roma", "amor"], ["sol", "los"]]
```

## Armadilhas

- **Chave mutável:** se a chave muda depois de inserida, o hash dela muda e o valor "some". Ruby copia e congela chaves String por isso; com Array, o problema existe.
- **Igualdade própria:** um objeto usado como chave precisa de `eql?` e `hash` coerentes (Ruby), `__eq__` e `__hash__` (Python), `equals` e `hashCode` (Java).
- **Valor padrão compartilhado:** `Hash.new([])` usa um único array para todas as chaves. Escreva `Hash.new { |h, k| h[k] = [] }`.
- **Ordem:** Ruby e Python (3.7+) preservam a ordem de inserção; `HashMap` do Java não promete ordem.

```ruby run
chave = [1, 2]
h = { chave => "achei" }
chave << 3
p h[[1, 2, 3]] # => nil
h.rehash
p h[[1, 2, 3]] # => "achei"
```

## Referências

- [Ruby: Hash](https://docs.ruby-lang.org/en/3.4/Hash.html)
- [Python: implementação do dict](https://docs.python.org/3/faq/design.html#how-are-dictionaries-implemented-in-cpython)
