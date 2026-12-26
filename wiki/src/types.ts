export interface Note {
  id: string;
  title: string;
  /** Nome curto, para listas e mapa. */
  short: string;
  path: string;
  excerpt: string;
  minutes: number;
  /** Quantos exemplos são executados pelo scripts/check.mjs. */
  tested: number;
  links: string[];
}

export type Route =
  | { view: 'home'; area?: string }
  | { view: 'map' }
  | { view: 'note'; id: string; heading?: string };
