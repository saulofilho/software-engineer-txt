import bundle from '../generated/notes.json';
import type { Note } from '../types';

export const notes = bundle.notes as Note[];
export const byId = new Map(notes.map((n) => [n.id, n]));
export const byPath = new Map(notes.map((n) => [n.path, n]));

const dataUrl = (file: string) => `${import.meta.env.BASE_URL}data/${file}?v=${bundle.version}`;

const cache = new Map<string, Promise<string>>();

/** Texto de uma nota. Um erro de rede não fica guardado: dá para tentar de novo. */
export function loadNote(id: string): Promise<string> {
  let text = cache.get(id);
  if (!text) {
    text = fetch(dataUrl(`${id}.md`)).then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.text();
    });
    text.catch(() => cache.delete(id));
    cache.set(id, text);
  }
  return text;
}

export const backlinksOf = (id: string) => notes.filter((n) => n.links.includes(id));

/** Minúsculas e sem acento, mantendo o comprimento: os índices valem no texto original. */
export const fold = (s: string) =>
  s.replace(/[^\u0000-\u007f]/g, (c) => c.normalize('NFD')[0]).toLowerCase();

let texts: Promise<Map<string, { text: string; folded: string }>> | null = null;
export function loadSearch() {
  texts ??= fetch(dataUrl('search.json'))
    .then((r) => {
      if (!r.ok) throw new Error(`HTTP ${r.status}`);
      return r.json() as Promise<Record<string, string>>;
    })
    .then((all) => new Map(Object.entries(all).map(([id, text]) => [id, { text, folded: fold(text) }])))
    .catch((e) => {
      texts = null;
      throw e;
    });
  return texts;
}
