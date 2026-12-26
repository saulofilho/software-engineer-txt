# Guia Completo de Git

Este guia cobre, em nível avançado, tudo sobre Git: conceitos, arquitetura interna, comandos essenciais e avançados, workflows, boas práticas e manutenção.

---

## 1. O que é Git?

Git é um sistema de controle de versão distribuído criado por Linus Torvalds em 2005. Ele armazena snapshots do repositório, permitindo ramificações leves, histórico imutável e colaboração offline.

---

## 2. Arquitetura Interna

Git organiza dados em **objetos** imutáveis:

* **Blob**: conteúdo de arquivos.
* **Tree**: diretórios, mapeamento de nomes para blobs/trees.
* **Commit**: ponteiro para uma tree, metadados (autor, mensagem, pais).
* **Tag**: ponteiro anotado para um commit (opcional).

Cada objeto é armazenado em `.git/objects`, nomeado pelo hash SHA-1 (SHA-256 é opcional, em repositórios criados com `--object-format=sha256`).

---

## 3. Configuração Inicial e Metadados

```bash
# Configurações globais
git config --global user.name "Seu Nome"
git config --global user.email "seu@email.com"
# Editor e merge tool
git config --global core.editor vim
git config --global merge.tool meld
```

---

## 4. Fluxo de Trabalho Básico

```bash
git init                # inicializa repositório vazio
git clone <url>         # clona repositório remoto
# Modificações
git add <arquivo>       # etapa de staging
git commit -m "msg"    # cria novo commit
git push origin main    # envia commits ao remoto
git pull                # atualiza branch local
```

---

## 5. Branching e Tags

### Criar, listar e alternar branches

```bash
git branch             # lista branches locais
git branch feature/X   # cria branch
git switch feature/X   # muda para branch (antes: git checkout)
git switch -c feature/Y  # cria e já muda
```

### Mesclar e reconciliar

```bash
git merge feature/X    # merge direto
# conflito? editar arquivos, depois:
git add <resolvido>
git commit
```

### Tags

```bash
git tag v1.0          # tag leve
git tag -a v1.0 -m "Release 1.0"  # tag anotada
git push origin v1.0  # envia tag
```

---

## 6. Rebase e Cherry-Pick

### Rebase interactivo

```bash
git rebase -i HEAD~5  # reescreve últimos 5 commits: squash, edit, reword
```

### Cherry-pick

```bash
git cherry-pick <commit>  # traz commit específico para o branch atual
```

---

## 7. Stash e Reflog

* **Stash**: guarda mudanças não commitadas

```bash
git stash push -u -m "WIP"   # -u inclui arquivos novos
git stash list
git stash pop
```

* **Reflog**: histórico de HEAD, mesmo em rebases e resets

```bash
git reflog
git switch -c resgate HEAD@{3}  # cria branch no ponto antigo
```

---

## 8. Submódulos e Subtree

### Submódulos

```bash
git submodule add <url> path/to/sub
git submodule update --init --recursive
```

### Subtree (alternativa)

```bash
git subtree add --prefix=dir <url> main --squash
```

---

## 9. Hooks

Localizados em `.git/hooks`, permitem scripts em eventos:

* `pre-commit`: validações antes de commit.
* `pre-push`: testes antes de push.
* `post-merge`: ações após merge.

Exemplo `pre-commit` em bash:

```bash
#!/bin/sh
npm test || exit 1
```

---

## 10. Workflows Populares

* **Gitflow**: branches principais (`main`, `develop`) + feature/release/hotfix.
* **GitHub Flow**: `main` sempre pronta, PRs curtas em branches.
* **Trunk-Based Development**: branches curtas, trunk único, flags de recurso.

---

## 11. Comandos Avançados

* `git bisect`: busca binária para encontrar commit que introduziu bug.
* `git blame`: mostra autor e linha de código.
* `git archive`: empacota versões.
* `git gc`: compacta objetos. Roda sozinho; `--aggressive` raramente compensa.

---

## 12. Manutenção e Performance

* **Manutenção automática**: `git maintenance start` agenda as tarefas em segundo plano.
* **Shallow clone**: `git clone --depth 1`.
* **Prune**: `git remote prune origin` remove refs obsoletos.

---

## 13. Segurança e Acesso

* **Chaves SSH**: autenticação sem senha.
* **HTTPS com token**: usar Git credential manager.
* **Signed commits/tags**: `git commit -S`, `git tag -s`.

---

## 14. Integração com CI/CD

* **GitHub Actions**, **GitLab CI**, **Jenkins**: gatilhos em push, PR, tags.
* Exemplo de pipeline simples (GitHub Actions):

```yaml
on: [push]
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npm test
```

---

## 15. Boas Práticas

1. Commits pequenos e atômicos.
2. Mensagens claras (Imperative mood).
3. Revisão de código via PR.
4. Proteção de branches principais (status checks).
5. Uso criterioso de force-push (somente em branches de feature).

---

## Conclusão

Dominar Git envolve entender suas estruturas internas e fluxos de trabalho, além de boas práticas que garantem histórico limpo e colaboração eficaz.

---

## Como desfazer

| Quero desfazer | Comando | Perde trabalho? |
| --- | --- | --- |
| `git add` | `git restore --staged arquivo` | Não |
| Mudança não commitada no arquivo | `git restore arquivo` | **Sim** |
| Último commit, mantendo as mudanças | `git reset --soft HEAD~1` | Não |
| Mensagem do último commit (não enviado) | `git commit --amend` | Não |
| Commit já enviado | `git revert <sha>` | Não: cria o commit inverso |
| Branch apagada ou `reset --hard` errado | `git reflog` e `git switch -c resgate <sha>` | Recupera o que foi commitado |

Mudança que nunca foi para um commit, stash ou `add` não está no Git. O reflog não a traz de volta.

## Exemplo: achar o commit culpado sozinho

```bash
git bisect start
git bisect bad HEAD
git bisect good v1.4.0
git bisect run npm test    # 0 = bom, 125 = pular, outro código = ruim
git bisect reset
```

São `log₂(n)` testes: cerca de 10 para mil commits.

## Exemplo: ver os objetos por dentro

```bash
mkdir estudo && cd estudo && git init -q
echo "olá" > a.txt && git add a.txt && git commit -qm "primeiro"

git cat-file -t HEAD           # commit
git cat-file -p HEAD           # tree, autor, mensagem
git cat-file -p 'HEAD^{tree}'  # 100644 blob <sha>  a.txt
git cat-file -p HEAD:a.txt     # olá
```

Um branch é só um arquivo com 40 caracteres: `git rev-parse main`. Por isso criar branch é instantâneo.

## Exemplo executável: o SHA de um arquivo

```python run
import hashlib

def blob_sha(conteudo: bytes) -> str:
    return hashlib.sha1(b'blob %d\0' % len(conteudo) + conteudo).hexdigest()

print(blob_sha(b'hello\n'))  # => ce013625030ba8dba906f756967f9e9ca394464a
print(blob_sha(b''))         # => e69de29bb2d1d6434b8b29ae775ad8c2e48c5391
```

Confira com `echo hello | git hash-object --stdin`. O nome depende só do conteúdo: dois arquivos iguais ocupam um objeto.

## Merge ou rebase?

- **Merge** preserva a história como aconteceu.
- **Rebase** reescreve os commits sobre outra base e deixa a linha reta. Cada commit ganha outro SHA.
- Regra segura: rebase só em commits que ninguém mais usou.
- Depois do rebase, envie com `git push --force-with-lease`. Ele recusa se o remoto tiver mudanças que você não viu; o `--force` simples as apaga.

## Vários branches abertos ao mesmo tempo

```bash
git worktree add ../projeto-hotfix main
```

Outra pasta, mesmo repositório: dá para corrigir uma urgência sem mexer no que está pela metade.

## Armadilhas

- **Senha ou chave commitada**: considere vazada e troque. Reescrever a história (`git filter-repo`) vem depois.
- **`.gitignore` não tira o que já está versionado**: use `git rm --cached arquivo`.
- **`git pull` criando merges à toa**: `git config --global pull.rebase true` ou `pull.ff only`.
- **Arquivo grande**: fica na história para sempre. Use Git LFS.
- **`git add .` sem olhar**: prefira `git add -p`, que mostra pedaço por pedaço.

## Referências

- [Pro Git (livro, em português)](https://git-scm.com/book/pt-br/v2)
- [Git: referência dos comandos](https://git-scm.com/docs)
- [GitHub Docs: remover dados sensíveis](https://docs.github.com/pt/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [Oh Shit, Git!?! (em português)](https://ohshitgit.com/pt_BR)
- Veja também: [Versionamento](../computer/versionamento-software/versionamento.md)
