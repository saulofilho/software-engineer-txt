// Lê os .md do repositório e gera:
//   src/generated/notes.json   índice leve, entra no bundle
//   public/data/<id>.md        o texto de cada nota, carregado ao abrir
//   public/data/search.json    texto puro, carregado ao abrir a busca
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const WIKI_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REPO_ROOT = path.resolve(WIKI_ROOT, '..');
const OUT_FILE = path.join(WIKI_ROOT, 'src', 'generated', 'notes.json');
const DATA_DIR = path.join(WIKI_ROOT, 'public', 'data');

const SKIP_DIRS = new Set(['.git', 'wiki', 'node_modules', '.tools', 'dist', '_assets', 'scripts']);
const FENCE = /^( *)```[\s\S]*?^ *```.*$/gm;

function slugify(text) {
  return (
    text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '') || 'note'
  );
}

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name) || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(full);
  }
  return files;
}

// Código não conta como link: `[[ -f arquivo ]]` em bash não é uma nota.
const stripCode = (s) => s.replace(FENCE, '').replace(/`[^`\n]*`/g, '');
const stripEmoji = (s) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '').replace(/\s+/g, ' ').trim();

/** Nome curto para listas: "Guia Completo de Redmine" vira "Redmine". */
function shortTitle(title) {
  const s = title
    .replace(/^Guia (?:Completo|Avançado)?\s*(?:d[eoa]s?\s+)?/i, '')
    .replace(/^(?:Princípios|Padrão|Notação|Metodologias|Sistemas de|Modelos de) (?=SOLID|Pub|Big)/, '')
    .replace(/ - Banco de Dados.*$/, '')
    .replace(/ \([^)]*\)$/, (m) => (m.length > 12 ? '' : m));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function plainText(content) {
  return content
    .replace(/^ *```.*$/gm, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[*_`#>|]+|:?-{3,}:?/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function firstParagraph(body) {
  const para = body
    .replace(FENCE, '')
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .find((p) => p && !/^([#>|*\-!<]|\d+\.)/.test(p) || /^\*\*[^*]+\*\*\s+\S/.test(p));
  const text = plainText(para ?? '');
  return text.length > 190 ? `${text.slice(0, 187).replace(/\s+\S*$/, '')}…` : text;
}

fs.rmSync(DATA_DIR, { recursive: true, force: true });
fs.mkdirSync(DATA_DIR, { recursive: true });

const raw = walk(REPO_ROOT)
  .map((full) => path.relative(REPO_ROOT, full).replace(/\\/g, '/'))
  .filter((rel) => rel !== 'README.md')
  .map((rel) => {
    const content = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8').trim();
    const fallback = path.basename(rel, '.md').replace(/-/g, ' ');
    const heading = content.replace(FENCE, '').match(/^#\s+(.+)$/m);
    const fullTitle = heading ? heading[1].replace(/[*_`]/g, '').trim() : fallback;
    // O título vai para o cabeçalho da página; não se repete no texto.
    const body = (heading ? content.replace(heading[0], '') : content).trim();
    return { id: slugify(rel.replace(/\.md$/, '')), path: rel, fullTitle, title: stripEmoji(fullTitle), body };
  });

const byPath = new Map(raw.map((n) => [n.path, n.id]));
const byTitle = new Map(raw.flatMap((n) => [[n.fullTitle.toLowerCase(), n.id], [n.title.toLowerCase(), n.id]]));

// As trilhas citam caminhos: um arquivo movido precisa quebrar o build, não sumir da página.
const areas = fs.readFileSync(path.join(WIKI_ROOT, 'src', 'lib', 'areas.ts'), 'utf8');
const lost = [...areas.matchAll(/'([^'\s]+\.md)'/g)].map((m) => m[1]).filter((p) => !byPath.has(p));
if (lost.length) throw new Error(`Trilha aponta para nota que não existe: ${lost.join(', ')}`);

const search = {};
const notes = raw.map((n) => {
  const prose = stripCode(n.body);
  const links = new Set();
  for (const [, title] of prose.matchAll(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g)) links.add(byTitle.get(title.trim().toLowerCase()));
  for (const [, target] of prose.matchAll(/\]\(((?!https?:)[^)\s]+\.md)(?:#[^)\s]*)?\)/g))
    links.add(byPath.get(path.posix.normalize(path.posix.join(path.posix.dirname(n.path), decodeURIComponent(target)))));
  links.delete(undefined);
  links.delete(n.id);

  const text = plainText(n.body);
  search[n.id] = text;
  fs.writeFileSync(path.join(DATA_DIR, `${n.id}.md`), n.body || `_(Nota vazia: \`${n.path}\`)_`);
  return {
    id: n.id,
    title: n.title,
    short: shortTitle(n.title),
    path: n.path,
    excerpt: firstParagraph(n.body),
    minutes: Math.max(1, Math.round(text.split(' ').length / 200)),
    tested: (n.body.match(/^```\w+ run$/gm) || []).length,
    links: [...links],
  };
});
// Dois nomes curtos iguais confundem na busca: o que foi encurtado diz que é o guia.
for (const n of notes)
  if (n.short !== n.title && notes.some((o) => o !== n && o.short === n.short)) n.short = `${n.short}: guia completo`;
notes.sort((a, b) => a.short.localeCompare(b.short, 'pt-BR'));

fs.writeFileSync(path.join(DATA_DIR, 'search.json'), JSON.stringify(search));
fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify({ version: Date.now().toString(36), notes }));
console.log(`${notes.length} notas no índice`);
