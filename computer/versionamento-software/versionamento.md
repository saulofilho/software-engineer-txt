# Guia Completo de Versionamento de Software

Este guia aborda, em nível avançado, as **práticas e padrões de versionamento de software**, incluindo esquemas, ferramentas, automação, controle de compatibilidade e boas práticas para projetos de todos os tamanhos.

---

## 1. Por que versionar?

* **Comunicação clara**: indica mudanças, compatibilidade e evolução.
* **Gerenciamento de dependências**: projetos consumidores sabem quais versões usar.
* **Reprodutibilidade**: permite reproduzir artefatos exatos no passado.
* **Automação de release**: pipelines de CI/CD trabalham com tags e números de versão.

---

## 2. Esquemas de Versionamento Comuns

| Esquema                                | Descrição                                           | Vantagens                                     | Desvantagens                     |
| -------------------------------------- | --------------------------------------------------- | --------------------------------------------- | -------------------------------- |
| **SemVer** (MAJOR.MINOR.PATCH)         | MAJOR: breaking; MINOR: features; PATCH: correções. | Compatibilidade semântica, amplamente adotado | Pode exigir disciplina rígida    |
| **Date-based** (YYYY.MM.DD or YYYY.MM) | Versão baseada em data de release.                  | Informação temporal, fácil de organizar       | Não indica magnitude de mudanças |
| **Sequential** (v1, v2, v3…)           | Incremento simples a cada release.                  | Simples de implementar                        | Não comunica tipo de mudança     |
| **CalVer** (YY.MM.REV ou YYYY.MM.REV)  | Combina data com revisão incremental.               | Contexto temporal + controle de release       | Pode ficar complexo              |
| **Commit SHA**                         | Usa hash de commit Git (ex: ab12cd34).              | Altíssima precisão, inambíguo                 | Pouca legibilidade               |

---

## 3. Versionamento Semântico (SemVer)

### 3.1 Formato

```text
MAJOR.MINOR.PATCH[-PRÉ-LANÇAMENTO][+METADADOS]
```

* **MAJOR**: alterações incompatíveis de API.
* **MINOR**: funcionalidades compatíveis adicionadas.
* **PATCH**: correções de bugs compatíveis.
* **Pré-lançamento**: `-alpha.1`, `-beta.2`, `-rc.1`.
* **Metadados**: `+build.123`, `+20250612` (não afeta precedência).

### 3.2 Regras de Precedência

1. Compara-se MAJOR primeiro, como **número** (`10` > `9`).
2. Empatou? Compara-se MINOR.
3. Empatou? Compara-se PATCH.
4. Pré-lançamentos têm precedência menor que release final.
5. Metadados são ignorados para precedência.

### 3.3 Exemplos

* `1.0.0` → primeira versão estável.
* `1.1.0` → adiciona recurso novo compatível.
* `1.1.1` → corrige bug sem alterar API.
* `2.0.0` → altera API de forma incompatível.
* `2.0.0-alpha.1` → versão alpha antes do 2.0.0.

---

## 4. Fluxo de Release Automatizado

1. Definir versão inicial no `CHANGELOG.md` e no manifest (`package.json`, `pom.xml`, etc.).
2. Desenvolver novos recursos em branches: `feature/...`, `bugfix/...`.
3. Criar Pull Request/Merge Request para `main`/`master`.
4. CI executa testes e valida lint antes de merge.
5. Ao merge, CI detecta tipo de mudança (semiautomático com convenções de commits ou ferramentas como Conventional Commits) e incrementa versão.
6. CI gera tag Git (`vMAJOR.MINOR.PATCH`) e publica artefato (npm, Docker, pacotes NuGet).
7. Atualizar `CHANGELOG.md` automaticamente (com `semantic-release`, `release-please` ou `release-it`).

---

## 5. Convenções de Commit

* **Conventional Commits**:

  * `feat(scope): descrição breve` → incrementa MINOR.
  * `fix(scope): descrição breve` → incrementa PATCH.
  * `BREAKING CHANGE: descrição` ou `feat!: ...` → incrementa MAJOR.
* Ferramentas: `commitlint`, `husky` para validação local de commits.

---

## 6. Ferramentas e Integrações

| Ferramenta         | Finalidade                                 | Ecossistema     |
| ------------------ | ------------------------------------------ | --------------- |
| `semantic-release` | Automação completa de release SemVer       | Node.js         |
| `release-please`   | Abre um PR de release com versão e changelog | Várias linguagens |
| `release-it`       | CLI genérica para versionamento & release  | Node.js         |
| `bump-my-version`  | Bump de versões em arquivos (sucessor do `bump2version`) | Python |
| `cargo-release`    | Automatiza releases em Rust                | Rust            |
| GitHub Actions     | Workflows CI/CD para releases              | GitHub          |
| GitLab CI/CD       | Pipelines para publish e versionamento     | GitLab          |

---

## 7. Gerenciamento de Branches

* **GitFlow**:

  * Branches principais: `main`, `develop`.
  * Branches de suporte: `feature`, `release`, `hotfix`.
  * Integrações definem como e quando atualizar versões.

* **Trunk-Based Development**:

  * Branch única `main` ou `trunk`.
  * Releases feitos via tags e feature toggles.

---

## 8. Versionamento de API

* **URLs versionadas**: `/v1/users`, `/v2/users`.
* **Header versioning**: `Accept: application/vnd.myapp.v1+json`.
* **Query parameter**: `?version=1`.
* **Evolução da API**:

  * Adotar depreciação antes de remoção.
  * Manter compatibilidade por versão definida.

---

## 9. Boas Práticas

1. **Documentar claramente** o esquema de versionamento no README ou guia de contribuição.
2. **Manter CHANGELOG.md** atualizado com seções de `Added`, `Changed`, `Fixed`, `Removed`, `Deprecated`.
3. **Automatizar** o máximo possível (bump de versão, changelog, tags).
4. **Garantir compatibilidade** conforme as regras SemVer ou o esquema adotado.
5. **Comunicar** breaking changes de forma destacada.
6. **Testar pacotes** publicados em ambientes de staging antes do release final.

---

## 10. Conclusão

Adotar um esquema de versionamento consistente e automatizado é crucial para escalabilidade, colaboração e confiabilidade de projetos de software. Seja SemVer, CalVer ou outro, discipline-se em seguir regras claras, documentar mudanças e usar ferramentas adequadas para liberar software com confiança.

---

## Exemplo executável: comparar versões

Comparar como texto dá errado (`"10" < "9"`), e o pré-lançamento vem **antes** da versão final:

```js run
function parse(v) {
  const [semBuild] = v.split('+');
  const i = semBuild.indexOf('-');
  const nucleo = i < 0 ? semBuild : semBuild.slice(0, i);
  return { n: nucleo.split('.').map(Number), pre: i < 0 ? [] : semBuild.slice(i + 1).split('.') };
}

function compara(a, b) {
  const x = parse(a), y = parse(b);
  for (let i = 0; i < 3; i++) if (x.n[i] !== y.n[i]) return x.n[i] - y.n[i];
  if (!x.pre.length || !y.pre.length) return y.pre.length - x.pre.length;
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i], q = y.pre[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    if (p === q) continue;
    const pn = /^\d+$/.test(p), qn = /^\d+$/.test(q);
    if (pn && qn) return Number(p) - Number(q);
    if (pn !== qn) return pn ? -1 : 1; // número vem antes de texto
    return p < q ? -1 : 1;
  }
  return 0;
}

const versoes = ['1.10.0', '1.9.0', '1.0.0', '1.0.0-rc.1', '1.0.0-alpha.2', '1.0.0-alpha.10'];
console.log(versoes.sort(compara).join(' < '));
// => 1.0.0-alpha.2 < 1.0.0-alpha.10 < 1.0.0-rc.1 < 1.0.0 < 1.9.0 < 1.10.0
console.log(compara('1.0.0+linux', '1.0.0+mac')); // => 0
```

## Faixas de versão

| Escrito em | Aceita |
| --- | --- |
| `^1.4.2` (npm) | `>=1.4.2` e `<2.0.0` |
| `^0.4.2` (npm) | `>=0.4.2` e `<0.5.0`: em `0.x`, o MINOR pode quebrar |
| `~1.4.2` (npm) | `>=1.4.2` e `<1.5.0` |
| `~> 1.4` (RubyGems) | `>=1.4` e `<2.0` |
| `~> 1.4.2` (RubyGems) | `>=1.4.2` e `<1.5.0` |

A faixa diz o que é **permitido**; o lockfile (`package-lock.json`, `Gemfile.lock`) diz o que foi **instalado**. Versione o lockfile da aplicação e use `npm ci` na CI.

## É breaking change?

| Mudança | Versão |
| --- | --- |
| Remover ou renomear campo da resposta | MAJOR |
| Novo campo **obrigatório** na requisição | MAJOR |
| Novo campo opcional, novo endpoint | MINOR |
| Corrigir bug do qual alguém pode depender | PATCH, com aviso no changelog |
| Exigir uma versão mais nova da linguagem | Em geral MAJOR; deixe a regra escrita |

## Armadilhas

- **Republicar a mesma versão** com outro conteúdo. Publicou errado? Lance a próxima.
- **Ficar em `0.x` para sempre** com gente usando em produção.
- **Tag `latest` em imagem Docker de produção**: não dá para saber o que está rodando.
- **Changelog que copia as mensagens de commit**: escreva para quem usa, não para quem fez.

## Referências

- [Semantic Versioning 2.0.0](https://semver.org/lang/pt-BR/)
- [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
- [Conventional Commits](https://www.conventionalcommits.org/pt-br/v1.0.0/)
- [CalVer](https://calver.org/)
- Veja também: [Git](../../git/git.md), [APIs](../../apis/apis.md)
