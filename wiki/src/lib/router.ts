import { useEffect, useState } from 'react';
import type { Route } from '../types';

function parse(): Route {
  const [view, id, heading] = window.location.hash.replace(/^#\/?/, '').split('/');
  if (view === 'mapa') return { view: 'map' };
  if (view === 'nota' && id) return { view: 'note', id, heading: heading && decodeURIComponent(heading) };
  return view === 'area' ? { view: 'home', area: id } : { view: 'home' };
}

/** Rota na âncora da URL: cada nota tem endereço e o "voltar" devolve à mesma altura. */
export function useRoute(): Route {
  const [route, setRoute] = useState(parse);
  useEffect(() => {
    window.history.scrollRestoration = 'manual';
    let timer = 0;
    const save = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => window.history.replaceState({ y: window.scrollY }, ''), 120);
    };
    const change = () => {
      window.clearTimeout(timer);
      setRoute(parse());
    };
    window.addEventListener('hashchange', change);
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('hashchange', change);
      window.removeEventListener('scroll', save);
    };
  }, []);
  return route;
}

export function restoreScroll(heading?: string, area?: string) {
  const y = (window.history.state as { y?: number } | null)?.y;
  const clean = (s: string) => s.replace(/^-+|-+$/g, '');
  const target = area ? document.getElementById(area) : heading &&
    [...document.querySelectorAll<HTMLElement>('.prose [id]')].find((el) => clean(el.id) === clean(heading));
  if (y !== undefined) window.scrollTo(0, y);
  else if (target) target.scrollIntoView();
  else window.scrollTo(0, 0);
}
