import type { Note } from '../types';
import { byPath, notes } from './notes';

const REPO = 'saulofilho/software-engineer-txt';
export const githubUrl = (path: string) => `https://github.com/${REPO}/blob/main/${encodeURI(path).replace(/#/g, '%23')}`;
export const noteUrl = (note: Note, heading?: string) =>
  `#/nota/${note.id}${heading ? `/${encodeURIComponent(heading)}` : ''}`;

function resolvePath(from: string, target: string): string {
  const parts = from.split('/').slice(0, -1);
  for (const piece of target.split('/')) {
    if (piece === '..') parts.pop();
    else if (piece && piece !== '.') parts.push(piece);
  }
  return parts.join('/');
}

/** Link do Markdown → nota no atlas, título da própria nota ou arquivo no GitHub. */
export function resolveLink(href: string, note: Note): string {
  if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(href)) return href;
  const [file, anchor] = href.split('#');
  const heading = anchor && decodeURIComponent(anchor);
  if (!file) return noteUrl(note, heading);
  const path = resolvePath(note.path, decodeURIComponent(file));
  const target = byPath.get(path);
  return target ? noteUrl(target, heading) : githubUrl(path);
}

export const resolveImage = (src: string, note: Note) =>
  /^(https?:|data:)/.test(src)
    ? src
    : `https://raw.githubusercontent.com/${REPO}/main/${resolvePath(note.path, src)}`;

/** [[Título]] e [[Título|texto]] viram links; blocos e trechos de código ficam intactos. */
export function expandWikiLinks(content: string): string {
  const byTitle = new Map(notes.map((n) => [n.title.toLowerCase(), n]));
  return content
    .split(/(^ *```[\s\S]*?^ *```[^\n]*$|`[^`\n]+`)/gm)
    .map((part, i) =>
      i % 2
        ? part
        : part.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_m, title: string, alias?: string) => {
            const target = byTitle.get(title.trim().toLowerCase());
            const label = (alias ?? title).trim();
            return target ? `[${label}](/${target.path})` : label;
          })
    )
    .join('');
}

interface HastNode {
  type: string;
  tagName?: string;
  value?: string;
  properties?: Record<string, unknown>;
  children?: HastNode[];
}

const textOf = (n: HastNode): string => n.value ?? (n.children ?? []).map(textOf).join('');

/** Dá a cada título um id no formato do GitHub, com sufixo quando se repete. */
export function rehypeHeadingIds() {
  return (tree: HastNode) => {
    const seen = new Map<string, number>();
    const visit = (node: HastNode) => {
      if (/^h[1-6]$/.test(node.tagName ?? '')) {
        const base = textOf(node)
          .toLowerCase()
          .replace(/[^\p{L}\p{N}\s_-]/gu, '')
          .trim()
          .replace(/\s/g, '-');
        const n = seen.get(base) ?? 0;
        seen.set(base, n + 1);
        node.properties = { ...node.properties, id: n ? `${base}-${n}` : base };
      }
      node.children?.forEach(visit);
    };
    visit(tree);
  };
}
