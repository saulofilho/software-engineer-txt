# Bash

O shell mais comum em servidores e em CI. Ótimo para **ligar programas**; passou de umas 100 linhas ou precisa de estrutura de dados, mude para Python ou Ruby.

![Bash](_assets/bash.jpg)

## Comece todo script assim

```bash
#!/usr/bin/env bash
set -euo pipefail
```

- `-e`: para no primeiro erro.
- `-u`: variável não definida é erro. Sem isso, `rm -rf "$PASTA/"` com `PASTA` vazia vira `rm -rf /`.
- `pipefail`: o pipeline falha se **qualquer** parte falhar.

O `-e` tem exceções: não vale dentro de `if`, nem antes de `&&` e `||`.

## Aspas

Sempre `"$variavel"`. Sem elas, o valor é quebrado em espaços e o `*` se expande.

```bash
arquivo="meu relatório.txt"
rm $arquivo      # tenta apagar "meu" e "relatório.txt"
rm -- "$arquivo" # certo; o -- protege de nomes que começam com hífen
```

## O básico

```bash
nome="${1:?uso: $0 NOME}"          # argumento obrigatório
porta="${PORT:-3000}"              # valor padrão
hoje="$(date +%F)"                 # saída de um comando

if [[ -f "$nome" && $porta -gt 1024 ]]; then echo "ok"; fi

for f in ./*.log; do
  [[ -e "$f" ]] || continue        # se não houver nenhum, o padrão fica literal
  gzip -- "$f"
done

while IFS= read -r linha; do       # ler linha a linha, sem estragar espaços
  printf '%s\n' "$linha"
done < entrada.txt
```

## Redirecionar

| Escrita | Efeito |
| --- | --- |
| `cmd > f` / `cmd >> f` | saída para o arquivo: troca / acrescenta |
| `cmd 2> f` | só os erros |
| `cmd > f 2>&1` | os dois (a ordem importa) |
| `a \| b` | saída de `a` entra em `b` |
| `diff <(a) <(b)` | saídas como se fossem arquivos |

## Combinar programas

As dez rotas com mais erro 500 em um log do NGINX:

```bash
awk '$9 == 500 { print $7 }' access.log | sort | uniq -c | sort -rn | head
```

| Ferramenta | Para |
| --- | --- |
| `grep -rn` / `rg` | procurar texto |
| `find . -name '*.log' -mtime +7` | procurar arquivos |
| `sed 's/a/b/g'` | substituir |
| `awk` | colunas e somas |
| `jq` | JSON |
| `xargs -0 -P4` | executar em paralelo |

## Script completo

```bash
#!/usr/bin/env bash
set -euo pipefail

tmp="$(mktemp -d)"
trap 'rm -rf -- "$tmp"' EXIT       # limpa mesmo se der erro

log() { printf '%s %s\n' "$(date +%T)" "$*" >&2; }

tentar() {                          # tentar 5 comando args...
  local max=$1 n=1; shift
  until "$@"; do
    (( n >= max )) && { log "desisti após $n"; return 1; }
    sleep $(( 2 ** n ))
    n=$(( n + 1 ))
  done
}

tentar 3 curl -fsS https://example.com/dados.json -o "$tmp/dados.json"
jq -e '.itens | length > 0' "$tmp/dados.json" > /dev/null
log "pronto"
```

`curl -f` faz erro HTTP virar falha; sem ele, uma página 500 seria salva como se fosse o dado.

## Armadilhas

- `cd pasta && rm -rf *`: use `cd pasta || exit 1`.
- Iterar em `$(ls)`: quebra com espaços. Use `./*`.
- `cmd | while read` roda em outro processo: variáveis alteradas lá dentro se perdem.
- **macOS** traz o bash 3.2 e versões BSD de `sed` e `date`, com opções diferentes das do Linux.
- Senha em argumento aparece no `ps`. Use variável de ambiente ou arquivo.

Passe o **ShellCheck** em tudo: ele acha quase todos os erros acima.

## Referências

- [ShellCheck](https://www.shellcheck.net/)
- [Manual do Bash](https://www.gnu.org/software/bash/manual/bash.html)
- [BashPitfalls](https://mywiki.wooledge.org/BashPitfalls)
- [explainshell](https://explainshell.com/)
