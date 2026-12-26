import { useEffect, useMemo, useRef, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import type { Note } from '../types';
import { areaOf, tint } from '../lib/areas';
import { fold, loadSearch, notes } from '../lib/notes';
import { noteUrl } from '../lib/markdown';

interface Hit {
  note: Note;
  score: number;
  snippet: [string, string, string] | null;
}

type Texts = Awaited<ReturnType<typeof loadSearch>>;

function find(query: string, texts: Texts | null): Hit[] {
  const terms = fold(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const hits: Hit[] = [];
  for (const note of notes) {
    const short = fold(note.short);
    const names = `${fold(note.title)} ${fold(areaOf(note).name)} ${note.path.toLowerCase()}`;
    const body = texts?.get(note.id);
    let score = short === terms.join(' ') ? 100 : 0;
    let first = -1;
    let length = 0;
    const all = terms.every((t) => {
      if (short.startsWith(t)) score += 40;
      else if (short.includes(t)) score += 25;
      else if (names.includes(t)) score += 12;
      const at = body?.folded.indexOf(t) ?? -1;
      if (at >= 0) {
        score += 1 + Math.min(6, body!.folded.split(t).length / 4);
        if (first < 0) [first, length] = [at, t.length];
      }
      return at >= 0 || short.includes(t) || names.includes(t);
    });
    if (!all) continue;
    const text = body?.text ?? '';
    hits.push({
      note,
      score,
      snippet: first < 0 ? null : [
        (first > 40 ? '…' : '') + text.slice(Math.max(0, first - 40), first),
        text.slice(first, first + length),
        text.slice(first + length, first + length + 90) + '…',
      ],
    });
  }
  return hits.sort((a, b) => b.score - a.score).slice(0, 24);
}

export function Search({ open, onClose }: { open: boolean; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const [texts, setTexts] = useState<Texts | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      el.querySelector('input')?.select();
      loadSearch().then((t) => { setTexts(t); setFailed(false); }, () => setFailed(true));
    } else if (!open && el.open) el.close();
  }, [open]);

  const hits = useMemo(() => find(query, texts), [query, texts]);
  useEffect(() => setActive(0), [query]);
  useEffect(() => {
    list.current?.children[active]?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const go = (note: Note) => {
    window.location.hash = noteUrl(note);
    onClose();
  };

  return (
    <dialog ref={dialog} className="search" aria-label="Buscar nos estudos" onClose={onClose}
      onClick={(e) => e.target === dialog.current && onClose()}>
      <div className="search-box">
        <label className="search-field">
          <SearchIcon aria-hidden />
          <input
            type="search" value={query} placeholder="Buscar por título ou conteúdo" autoComplete="off" spellCheck={false}
            role="combobox" aria-expanded={hits.length > 0} aria-controls="search-hits" aria-label="Buscar"
            aria-activedescendant={hits[active] ? `hit-${hits[active].note.id}` : undefined}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                e.preventDefault();
                if (hits.length) setActive((i) => (i + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length);
              } else if (e.key === 'Enter' && hits[active]) {
                e.preventDefault();
                go(hits[active].note);
              }
            }}
          />
          <button type="button" className="key" onClick={onClose}>Esc</button>
        </label>
        <ul ref={list} id="search-hits" role="listbox" aria-label="Resultados">
          {hits.map(({ note, snippet }, i) => (
            <li key={note.id} id={`hit-${note.id}`} role="option" aria-selected={i === active}
              style={{ '--tint': tint(areaOf(note)) } as React.CSSProperties}
              onPointerMove={() => setActive(i)} onClick={() => go(note)}>
              <span className="hit-title">{note.short}</span>
              <span className="hit-area">{areaOf(note).name}</span>
              {snippet && <span className="hit-text">{snippet[0]}<mark>{snippet[1]}</mark>{snippet[2]}</span>}
            </li>
          ))}
        </ul>
        <p className="search-note" role="status">
          {failed
            ? 'O texto das notas não carregou. A busca está só nos títulos; feche e abra para tentar de novo.'
            : !query.trim()
              ? 'Experimente “n+1”, “idempotência” ou “kafka”.'
              : hits.length
                ? `${hits.length === 24 ? 'Primeiros 24' : hits.length} ${hits.length === 1 ? 'resultado' : 'resultados'}`
                : `Nada encontrado para “${query.trim()}”. Tente uma palavra só, ou o termo em inglês.`}
        </p>
      </div>
    </dialog>
  );
}
