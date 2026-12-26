import { useCallback, useState } from 'react';

const KEY = 'atlas:lidas';
const LAST = 'atlas:ultima';

function read(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // armazenamento bloqueado: o site funciona sem lembrar
  }
}

function write(key: string, value: string) {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    /* idem */
  }
}

export const lastNote = () => read(LAST);
export const rememberNote = (id: string) => write(LAST, id);

export function useRead() {
  const [done, setDone] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(read(KEY) ?? '[]') as string[]);
    } catch {
      return new Set();
    }
  });
  const toggle = useCallback((id: string) => {
    setDone((old) => {
      const next = new Set(old);
      if (!next.delete(id)) next.add(id);
      write(KEY, JSON.stringify([...next]));
      return next;
    });
  }, []);
  return { done, toggle };
}
