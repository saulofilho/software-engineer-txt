import { useLayoutEffect } from 'react';
import { ArrowRight, Check, Search } from 'lucide-react';
import { AREAS, areaOf, groupNotes, tint, TRAILS } from '../lib/areas';
import { byId, byPath, notes } from '../lib/notes';
import { noteUrl } from '../lib/markdown';
import { lastNote } from '../lib/progress';
import { restoreScroll } from '../lib/router';
import AtlasMap from './AtlasMap';

const tested = notes.reduce((sum, n) => sum + n.tested, 0);

export function Home({ area, done, onSearch }: { area?: string; done: Set<string>; onSearch: () => void }) {
  useLayoutEffect(() => restoreScroll(undefined, area), [area]);
  const last = byId.get(lastNote() ?? '');
  return (
    <main id="conteudo">
      <section className="hero">
        <div className="hero-map"><AtlasMap /></div>
        <div className="hero-text">
          <h1>Engenharia de software, mapeada.</h1>
          <p>{notes.length} notas de estudo ligadas entre si, com {tested} exemplos executados e conferidos.</p>
          <button type="button" className="hero-search" onClick={onSearch}>
            <Search aria-hidden /><span>O que você quer estudar?</span><kbd>/</kbd>
          </button>
          {last && <a className="resume" href={noteUrl(last)}>Continuar em <b>{last.short}</b><ArrowRight aria-hidden /></a>}
        </div>
      </section>

      <section className="trails" aria-labelledby="trilhas">
        <h2 id="trilhas">Trilhas</h2>
        <div>
          {TRAILS.map((trail) => (
            <article key={trail.name}>
              <h3>{trail.name}</h3>
              <p>{trail.about}</p>
              <ol>
                {trail.paths.map((p) => byPath.get(p)).filter((n) => n !== undefined).map((n) => (
                  <li key={n.id} className={done.has(n.id) ? 'is-done' : undefined}>
                    <a href={noteUrl(n)}>{n.short}{done.has(n.id) && <Check aria-label="lida" />}</a>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      </section>

      <section className="index" aria-labelledby="indice">
        <h2 id="indice">Índice</h2>
        {AREAS.map((area) => {
          const own = notes.filter((n) => areaOf(n) === area);
          if (!own.length) return null;
          const read = own.filter((n) => done.has(n.id)).length;
          return (
            <article key={area.id} id={area.id} style={{ '--tint': tint(area) } as React.CSSProperties}>
              <header>
                <h3>{area.name}</h3>
                <p>{area.about}</p>
                <p className="count">{read ? `${read} de ${own.length} lidas` : `${own.length} notas`}</p>
              </header>
              <div className="index-notes">
                {groupNotes(own).map((g) => (
                  <div key={g.label}>
                    {g.label && <h4>{g.label}</h4>}
                    <ul>
                      {g.notes.map((n) => (
                        <li key={n.id}><a href={noteUrl(n)} title={n.excerpt || undefined}>{n.short}{done.has(n.id) && <Check aria-label="lida" />}</a></li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}
