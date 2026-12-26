import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Circle } from 'lucide-react';
import type { Note } from '../types';
import { AREAS, areaOf, groupNotes, tint } from '../lib/areas';
import { backlinksOf, loadNote, notes } from '../lib/notes';
import { githubUrl, noteUrl } from '../lib/markdown';
import { restoreScroll } from '../lib/router';
import { rememberNote } from '../lib/progress';
import { Prose } from './Prose';

interface Heading {
  id: string;
  text: string;
  level: number;
}

function Tree({ note, done }: { note: Note; done: Set<string> }) {
  const current = areaOf(note);
  return (
    <nav className="tree" aria-label="Áreas de estudo">
      {AREAS.map((area) => {
        const own = notes.filter((n) => areaOf(n) === area);
        if (!own.length) return null;
        return (
          <details key={`${area.id}-${area === current}`} open={area === current} style={{ '--tint': tint(area) } as React.CSSProperties}>
            <summary><i aria-hidden />{area.name}</summary>
            {groupNotes(own).map((g) => (
              <div key={g.label}>
                {g.label && <p>{g.label}</p>}
                <ul>
                  {g.notes.map((n) => (
                    <li key={n.id}>
                      <a href={noteUrl(n)} aria-current={n.id === note.id ? 'page' : undefined}>
                        {n.short}
                        {done.has(n.id) && <Check aria-label="lida" />}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </details>
        );
      })}
    </nav>
  );
}

function Contents({ note, headings, active }: { note: Note; headings: Heading[]; active: string }) {
  const top = Math.min(...headings.map((h) => h.level));
  const at = headings.findIndex((h) => h.id === active);
  let open = at;
  while (open > 0 && headings[open].level > top) open--;
  let parent = -1;
  return (
    <ol>
      {headings.map((h, i) => {
        if (h.level === top) parent = i;
        else if (parent !== open || h.level > top + 1) return null; // subitens só da parte aberta
        return (
          <li key={h.id} className={h.level === top ? undefined : 'sub'}>
            <a href={noteUrl(note, h.id)} aria-current={h.id === active ? 'location' : undefined}>{h.text}</a>
          </li>
        );
      })}
    </ol>
  );
}

interface Props {
  note: Note;
  heading?: string;
  done: Set<string>;
  onToggle: (id: string) => void;
}

export default function NotePage({ note, heading, done, onToggle }: Props) {
  const [loaded, setLoaded] = useState<{ id: string; text: string } | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState('');
  const title = useRef<HTMLHeadingElement>(null);
  const area = areaOf(note);
  const content = loaded?.id === note.id ? loaded.text : null;

  useEffect(() => {
    let live = true;
    setError(false);
    loadNote(note.id).then(
      (text) => live && setLoaded({ id: note.id, text }),
      () => live && setError(true)
    );
    rememberNote(note.id);
    return () => { live = false; };
  }, [note.id, attempt]);

  useLayoutEffect(() => {
    if (content === null) return;
    const found = [...document.querySelectorAll<HTMLElement>('.prose h2, .prose h3, .prose h4')];
    setHeadings(found.map((el) => ({
      id: el.id,
      text: (el.textContent ?? '').replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').trim(),
      level: el.classList.contains('part') ? 1 : Number(el.tagName[1]),
    })));
    const spy = () => {
      let now = found[0]?.id ?? '';
      for (const el of found) {
        if (el.getBoundingClientRect().top > 140) break;
        now = el.id;
      }
      setActive(now);
    };
    spy();
    window.addEventListener('scroll', spy, { passive: true });
    return () => window.removeEventListener('scroll', spy);
  }, [content]);

  useLayoutEffect(() => {
    if (content !== null) restoreScroll(heading);
  }, [content, heading]);

  useEffect(() => title.current?.focus({ preventScroll: true }), [note.id]);

  const siblings = useMemo(() => groupNotes(notes.filter((n) => areaOf(n) === area)).flatMap((g) => g.notes), [area]);
  const index = siblings.indexOf(note);
  const [previous, next] = [siblings[index - 1], siblings[index + 1]];
  const backlinks = useMemo(() => backlinksOf(note.id), [note.id]);
  const isDone = done.has(note.id);

  return (
    <div className="reader" style={{ '--tint': tint(area) } as React.CSSProperties}>
      <aside className="reader-tree"><Tree note={note} done={done} /></aside>
      <main id="conteudo" className="reader-main">
        <header className="note-head">
          <p className="note-area"><a href={`#/area/${area.id}`}>{area.name}</a></p>
          <h1 ref={title} tabIndex={-1}>{note.title}</h1>
          <p className="note-meta">
            <span>{note.minutes} min de leitura</span>
            {note.tested > 0 && <span>{note.tested} {note.tested === 1 ? 'exemplo testado' : 'exemplos testados'}</span>}
            <a href={githubUrl(note.path)} target="_blank" rel="noopener noreferrer">Editar no GitHub</a>
          </p>
        </header>
        {headings.length > 2 && (
          <details className="note-contents" key={note.id}>
            <summary>Nesta nota</summary>
            <Contents note={note} headings={headings} active={active} />
          </details>
        )}
        {content !== null ? (
          <Prose note={note} content={content} />
        ) : error ? (
          <div className="notice" role="alert">
            <p>O texto desta nota não carregou. Confira a conexão e tente de novo.</p>
            <button type="button" className="button" onClick={() => setAttempt((n) => n + 1)}>Tentar de novo</button>
          </div>
        ) : (
          <div className="skeleton" aria-label="Carregando"><i /><i /><i /><i /></div>
        )}
        <footer className="note-foot">
          <button type="button" className="button" aria-pressed={isDone} onClick={() => onToggle(note.id)}>
            {isDone ? <Check aria-hidden /> : <Circle aria-hidden />}
            {isDone ? 'Lida' : 'Marcar como lida'}
          </button>
          {backlinks.length > 0 && (
            <section>
              <h2>Citada em</h2>
              <ul>{backlinks.map((n) => <li key={n.id}><a href={noteUrl(n)}>{n.short}</a></li>)}</ul>
            </section>
          )}
          <nav className="pager" aria-label="Notas vizinhas">
            {previous ? <a href={noteUrl(previous)}><span><ArrowLeft aria-hidden />Anterior</span>{previous.short}</a> : <span />}
            {next && <a href={noteUrl(next)} className="next"><span>Próxima<ArrowRight aria-hidden /></span>{next.short}</a>}
          </nav>
        </footer>
      </main>
      <aside className="reader-toc">
        {headings.length > 2 && <nav aria-label="Nesta nota"><p>Nesta nota</p><Contents note={note} headings={headings} active={active} /></nav>}
      </aside>
    </div>
  );
}
