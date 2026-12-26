# Atlas

O site que publica as notas deste repositório: índice, busca, leitura e o mapa das conexões.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # gera dist/
npm run preview   # serve dist/ em /software-engineer-txt/
```

## Como funciona

`scripts/ingest-notes.mjs` lê todos os `.md` do repositório antes de cada build e gera um índice leve (entra no JavaScript), um arquivo por nota (carregado ao abrir) e o texto da busca (carregado na primeira busca). Nada disso vai para o Git.

| Arquivo | O que define |
| --- | --- |
| `src/lib/areas.ts` | As áreas, suas cores e as trilhas de estudo |
| `src/lib/layout.ts` | O desenho do mapa |
| `src/lib/markdown.ts` | Links entre notas, imagens e âncoras |
| `src/index.css` | Todo o visual; as cores e fontes estão no topo |

Uma pasta nova no repositório aparece sozinha. Para dar área a ela, inclua o nome em `folders`, em `areas.ts`.

## Links entre notas

Use o link relativo comum do Markdown, que também funciona no GitHub: `[JWT](../auth/jwt/jwt.md)`. O atalho `[[Título da nota]]` funciona só no site. Os dois viram conexões no mapa.

## Endereços

`#/nota/<id>` abre uma nota, `#/nota/<id>/<titulo>` vai direto a uma seção, `#/area/<id>` abre o índice naquela área e `#/mapa` abre o mapa. As notas marcadas como lidas ficam só no navegador de quem lê.

## Publicação

O push na `main` publica no GitHub Pages por `.github/workflows/wiki-pages.yml`.
