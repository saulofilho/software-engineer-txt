# Cache

Guardar o resultado de algo caro perto de quem usa. Troca **atualidade** por **velocidade**.

![Sistemas de cache](_assets/cache-systems.jpg)

## Onde

```text
navegador ─► CDN ─► proxy ─► aplicação (memória) ─► Redis ─► banco (buffer)
 0 ms        10 ms            0,001 ms              1 ms      5+ ms
```

*(Ordens de grandeza.)* Quanto mais perto do usuário, mais rápido e mais difícil de invalidar.

## Estratégias

| Estratégia | Como | Atenção |
| --- | --- | --- |
| **Cache-aside** | a aplicação lê do cache; se falta, busca e grava | a mais comum |
| **Read-through** | o próprio cache busca | menos código, menos controle |
| **Write-through** | grava nos dois | escrita mais lenta |
| **Write-behind** | grava no cache; o banco depois | pode perder dados |

## Exemplo: cache-aside com validade

```ruby run
class Cache
  def initialize(relogio) = (@dados, @relogio = {}, relogio)

  def fetch(chave, ttl:)
    valor, expira = @dados[chave]
    return valor if expira && expira > @relogio.call

    novo = yield
    @dados[chave] = [novo, @relogio.call + ttl]
    novo
  end

  def delete(chave) = @dados.delete(chave)
end

agora = 0
consultas = 0
cache = Cache.new(-> { agora })
ler = -> { cache.fetch("produto:1", ttl: 60) { consultas += 1; "Livro" } }

3.times { ler.call }
p consultas # => 1
agora = 61
ler.call
p consultas # => 2
cache.delete("produto:1") # o produto mudou
ler.call
p consultas # => 3
```

No Rails: `Rails.cache.fetch(["produto", produto], expires_in: 1.hour) { ... }`. A chave inclui o `updated_at`: quando o registro muda, a chave muda, e não há o que invalidar.

## Três acidentes

- **Stampede:** a chave popular expira e mil requisições recalculam juntas. Solução: trava, ou servir o velho enquanto um renova (`race_condition_ttl` no Rails, `stale-while-revalidate` no HTTP).
- **Penetração:** pedem ids que não existem, e nada fica em cache. Guarde também o "não existe", por pouco tempo.
- **Avalanche:** tudo expira junto. Some um tempo aleatório ao TTL.

## HTTP

| Cabeçalho | Efeito |
| --- | --- |
| `Cache-Control: public, max-age=31536000, immutable` | arquivos com hash no nome |
| `Cache-Control: no-cache` | guarda, mas **pergunta antes de usar** |
| `Cache-Control: no-store` | não guarda (dados sensíveis) |
| `private` | só o navegador, nunca a CDN |
| `ETag` + `If-None-Match` | resposta 304, sem corpo, se nada mudou |

## Quem sai quando enche

**LRU** (menos recente), **LFU** (menos usado), **TTL** (mais perto de vencer). No Redis, defina `maxmemory` **e** `maxmemory-policy`: o padrão é recusar gravações.

## Quando não usar

- Antes de medir: talvez falte só um índice.
- Dado que precisa estar certo agora: saldo, estoque na hora da compra.
- Taxa de acerto baixa: você paga duas buscas.

## Armadilhas

- **Vazar dados entre usuários:** chave sem o id do usuário ou da conta. É o pior erro possível aqui.
- **Apagar antes de confirmar no banco:** outra requisição regrava o velho. Invalide depois do commit.
- Cache escondendo uma consulta de 10 s: no dia em que esvaziar, o sistema cai.
- Mudou o formato do valor? Mude a chave (`v2:produto:1`).

## Referências

- [MDN: cache HTTP](https://developer.mozilla.org/pt-BR/docs/Web/HTTP/Guides/Caching)
- [Rails: Caching](https://guides.rubyonrails.org/caching_with_rails.html)
- [AWS: boas práticas de cache](https://aws.amazon.com/caching/best-practices/)
- [Redis neste repositório](../database/redis/redis.md)
