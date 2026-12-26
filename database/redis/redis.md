# Redis

Banco em memória que guarda **estruturas de dados** por chave. Responde em menos de um milissegundo. Serve de cache, sessão, fila, contador, ranking e trava.

Em 2024 o Redis deixou a licença BSD, e a comunidade criou o **Valkey**, compatível, usado hoje por AWS e Google. Em 2025, o Redis 8 voltou a oferecer uma licença livre (AGPL).

## Tipos e para que servem

| Tipo | Comandos | Uso |
| --- | --- | --- |
| String | `SET`, `GET`, `INCR` | cache, contador |
| Hash | `HSET`, `HGETALL` | objeto com campos |
| List | `LPUSH`, `BRPOP` | fila simples |
| Set | `SADD`, `SINTER` | únicos, amigos em comum |
| Sorted set | `ZADD`, `ZRANGE` | ranking, agenda |
| Stream | `XADD`, `XREADGROUP` | fila com confirmação |
| HyperLogLog | `PFADD`, `PFCOUNT` | contar únicos com 12 KB e ~0,8% de erro |

## Exemplos

```text
SET sessao:abc '{"user":1}' EX 3600        # expira em 1 hora
INCR visitas:2026-12-26                     # atômico
ZADD ranking 950 ana 870 bia
ZRANGE ranking 0 9 REV WITHSCORES           # dez primeiros
SET trava:relatorio 9f1c NX PX 30000        # só grava se não existir
```

### Limite de requisições

```python
def permitido(redis, usuario, limite=100, janela=60):
    chave = f"rate:{usuario}:{int(time.time()) // janela}"
    with redis.pipeline(transaction=True) as p:     # as duas juntas, senão a chave pode ficar eterna
        total, _ = p.incr(chave).expire(chave, janela * 2).execute()
    return total <= limite
```

A mesma lógica, sem servidor:

```python run
from collections import Counter

class RateLimit:
    def __init__(self, limite, janela):
        self.limite, self.janela, self.contagem = limite, janela, Counter()

    def permitido(self, usuario, agora):
        chave = (usuario, agora // self.janela)
        self.contagem[chave] += 1
        return self.contagem[chave] <= self.limite

r = RateLimit(limite=2, janela=60)
print([r.permitido("ana", t) for t in (0, 10, 20, 61)])  # => [True, True, False, True]
```

Janela fixa tem um defeito: aceita o dobro na virada (2 no segundo 59 e 2 no 60). *Token bucket* ou janela deslizante corrigem.

### Soltar a trava com segurança

Só quem pegou pode soltar: a sua pode ter expirado e outro já estar com ela. Comparar e apagar precisa ser uma operação só, em Lua:

```lua
if redis.call("GET", KEYS[1]) == ARGV[1] then
  return redis.call("DEL", KEYS[1])
end
return 0
```

## Persistência

| Modo | Como | Perda possível |
| --- | --- | --- |
| RDB | foto periódica | minutos |
| AOF `everysec` | registro de comandos | ~1 segundo |
| Nenhum | só memória | tudo (bom para cache puro) |

## Disponibilidade

- **Réplica + Sentinel:** troca o primário sozinho.
- **Cluster:** divide as chaves em 16.384 slots. Operação com várias chaves exige que estejam no mesmo slot: use `{ }`, como em `user:{42}:nome`.
- A replicação é **assíncrona**: um failover pode perder escritas confirmadas.

## Armadilhas

- **`KEYS *` trava o servidor**, que executa comandos em uma thread só. Use `SCAN`.
- **Sem `maxmemory-policy`**, ao encher ele recusa gravações. Para cache, `allkeys-lru` ou `allkeys-lfu`.
- **Cache e fila na mesma instância:** a política de despejo apaga jobs. Separe.
- **Chave gigante** demora a ler e a apagar. Divida, e use `UNLINK`.
- **Exposto na internet** sem senha: é invadido em minutos.
- Cada comando é uma ida à rede: agrupe com **pipeline**.

## Referências

- [Redis: documentação](https://redis.io/docs/latest/)
- [Valkey](https://valkey.io/)
- [Travas distribuídas (Martin Kleppmann)](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)
- [Cache](../../cache/cache.md) · [Redis em mensageria](../../architectural-patterns/queue-fila-mensageria/redis.md)
