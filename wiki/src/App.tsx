import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { Search as SearchIcon } from 'lucide-react';
import { Home } from './components/Home';
import { MapPage } from './components/MapPage';
import { Search } from './components/Search';
import { byId } from './lib/notes';
import { useRead } from './lib/progress';
import { useRoute } from './lib/router';

const NotePage = lazy(() => import('./components/NotePage'));

export default function App() {
  const route = useRoute();
  const { done, toggle } = useRead();
  const [searching, setSearching] = useState(false);
  const close = useCallback(() => setSearching(false), []);
  const note = route.view === 'note' ? byId.get(route.id) : undefined;

  useEffect(() => {
    document.title = note ? `${note.short} · Software Engineer Atlas` : 'Software Engineer Atlas';
  }, [note]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLElement && e.target.closest('input, textarea, select');
      if ((e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
        e.preventDefault();
        setSearching(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <button type="button" className="skip" onClick={() => {
        const main = document.getElementById('conteudo');
        main?.setAttribute('tabindex', '-1');
        main?.focus();
      }}>Ir para o conteúdo</button>
      <header className="bar">
        <a href="#/" className="brand">
          <svg viewBox="0 0 32 32" aria-hidden><use href={`${import.meta.env.BASE_URL}favicon.svg#mark`} /></svg>
          <span>Software Engineer <b>Atlas</b></span>
        </a>
        <nav aria-label="Principal">
          <a href="#/" aria-current={route.view === 'home' ? 'page' : undefined}>Índice</a>
          <a href="#/mapa" aria-current={route.view === 'map' ? 'page' : undefined}>Mapa</a>
          <a href="https://github.com/saulofilho/software-engineer-txt" target="_blank" rel="noopener noreferrer">GitHub</a>
        </nav>
        <button type="button" className="bar-search" onClick={() => setSearching(true)} aria-label="Buscar">
          <SearchIcon aria-hidden /><span>Buscar</span><kbd>{/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘K' : 'Ctrl K'}</kbd>
        </button>
      </header>
      {route.view === 'map' ? (
        <MapPage />
      ) : note ? (
        <Suspense fallback={<main className="blank" />}>
          <NotePage note={note} heading={route.view === 'note' ? route.heading : undefined} done={done} onToggle={toggle} />
        </Suspense>
      ) : route.view === 'note' ? (
        <main id="conteudo" className="notice blank">
          <h1>Esta nota não existe mais</h1>
          <p>O endereço pode ter mudado. Procure pelo assunto ou volte ao índice.</p>
          <button type="button" className="button" onClick={() => setSearching(true)}>Buscar</button> <a className="button" href="#/">Ver o índice</a>
        </main>
      ) : (
        <Home area={route.view === 'home' ? route.area : undefined} done={done} onSearch={() => setSearching(true)} />
      )}
      <Search open={searching} onClose={close} />
    </>
  );
}
