# Deploy

Levar uma versão nova até os usuários, sem interromper o serviço e com caminho de volta.

**Deploy não é release.** Deploy põe o código em produção; release liga a novidade para as pessoas. Separar os dois, com *feature flags*, tira a maior parte do medo.

## Estratégias

| Estratégia | Como | Volta atrás | Custo |
| --- | --- | --- | --- |
| **Recreate** | para a velha, sobe a nova | lenta, com queda | nenhum |
| **Rolling** | troca aos poucos | minutos | pouco |
| **Blue/green** | dois ambientes; muda o tráfego | segundos | dobro por um tempo |
| **Canary** | 1% → 10% → 100%, medindo | segundos | exige boas métricas |
| **Shadow** | copia o tráfego, ignora a resposta | não se aplica | cuidado com efeitos |

## Esteira

```text
commit ─► lint e testes ─► imagem ─► homologação ─► produção (canário) ─► 100%
                             │                          │
                    a mesma imagem em todos      métrica piorou? volta sozinho
```

**Construa uma vez** e promova a mesma imagem. O que muda entre ambientes é a configuração.

```yaml
# .github/workflows/deploy.yml
name: deploy
on:
  push: { branches: [main] }
concurrency: { group: producao, cancel-in-progress: false }
permissions: { contents: read, id-token: write, packages: write }
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment: production            # pode exigir aprovação
    steps:
      - uses: actions/checkout@v4
      - run: make test
      - run: docker build -t ghcr.io/empresa/api:${{ github.sha }} .
      - run: echo "${{ secrets.GITHUB_TOKEN }}" | docker login ghcr.io -u ${{ github.actor }} --password-stdin
      - run: docker push ghcr.io/empresa/api:${{ github.sha }}
      - run: ./scripts/release.sh ${{ github.sha }}
```

`id-token: write` permite entrar na nuvem por **OIDC**, sem guardar chave.

## Banco sem parar: expandir e contrair

Durante o deploy, a versão velha e a nova rodam **juntas**. Renomear `nome` para `nome_completo` de uma vez quebra uma delas. Em passos:

1. Adicionar `nome_completo` (vazia).
2. Publicar código que **grava nas duas** e lê da velha.
3. Copiar os dados antigos, em lotes.
4. Publicar código que lê da nova.
5. Em outro dia, parar de gravar na velha e removê-la.

Cada passo pode ser desfeito sozinho. No PostgreSQL, crie índices com `CONCURRENTLY` e defina `lock_timeout`.

## Exemplo: decisão do canário

```python run
def decidir(estavel, canario, minimo=500, tolerancia=1.5):
    """Cada lado é (requisições, erros)."""
    if canario[0] < minimo:
        return "esperar"                           # pouca amostra
    taxa = lambda lado: lado[1] / lado[0]
    base = max(taxa(estavel), 0.001)               # evita comparar com zero
    return "promover" if taxa(canario) <= base * tolerancia else "voltar"

print(decidir((10_000, 20), (100, 5)))   # => esperar
print(decidir((10_000, 20), (1000, 2)))  # => promover
print(decidir((10_000, 20), (1000, 9)))  # => voltar
```

## Desligar com educação

Ao receber `SIGTERM`: pare de aceitar requisições, termine as que estão em andamento, feche conexões, saia. Sem isso, todo deploy gera alguns erros 502.

## Lista antes de publicar

- [ ] Sei como voltar, e já testei
- [ ] A migration funciona com o código velho e com o novo
- [ ] Há *health check* que reflete a realidade
- [ ] Alguém olha as métricas depois
- [ ] Mudança pequena

## Medir: DORA

Frequência de deploy, tempo do commit à produção, taxa de falha e tempo de recuperação. Os times que publicam mais vezes também costumam falhar menos: lotes menores são mais fáceis de entender e desfazer.

## Armadilhas

- Rollback do código não desfaz a **migration**.
- Flags antigas acumulam: marque a data de remoção.
- "Funciona em homologação", com dez linhas no banco.

## Referências

- [DORA: capacidades](https://dora.dev/capabilities/)
- [Parallel Change (Martin Fowler)](https://martinfowler.com/bliki/ParallelChange.html)
- [strong_migrations: migrations seguras no Rails](https://github.com/ankane/strong_migrations)
- [GitHub Actions: OIDC](https://docs.github.com/actions/concepts/security/openid-connect)
