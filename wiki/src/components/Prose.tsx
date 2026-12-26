import { memo, useMemo, useRef, useState, type ReactNode } from 'react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { common } from 'lowlight';
import dart from 'highlight.js/lib/languages/dart';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import erb from 'highlight.js/lib/languages/erb';
import gherkin from 'highlight.js/lib/languages/gherkin';
import http from 'highlight.js/lib/languages/http';
import nginx from 'highlight.js/lib/languages/nginx';
import powershell from 'highlight.js/lib/languages/powershell';
import type { Note } from '../types';
import { expandWikiLinks, rehypeHeadingIds, resolveImage, resolveLink } from '../lib/markdown';

const languages = { ...common, dart, dockerfile, erb, gherkin, http, nginx, powershell };
const LABELS: Record<string, string> = { csharp: 'C#', js: 'JavaScript', ts: 'TypeScript', jsx: 'JSX', sql: 'SQL', yaml: 'YAML', json: 'JSON', erb: 'ERB', html: 'HTML', hcl: 'Terraform', text: 'Texto', py: 'Python', sh: 'Shell', bash: 'Shell', http: 'HTTP', nginx: 'NGINX', ini: 'INI' };

function Code({ lang, tested, children }: { lang: string; tested: boolean; children: ReactNode }) {
  const ref = useRef<HTMLPreElement>(null);
  const [state, setState] = useState('Copiar');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ref.current?.textContent ?? '');
      setState('Copiado');
    } catch {
      setState('Não deu para copiar');
    }
    window.setTimeout(() => setState('Copiar'), 1600);
  };
  const label = LABELS[lang] ?? lang.charAt(0).toUpperCase() + lang.slice(1);
  return (
    <figure className="code">
      <figcaption>
        <span>{label || 'Código'}</span>
        {tested && <span className="tested" title="O scripts/check.mjs executa este exemplo e confere a saída">Exemplo testado</span>}
        <button type="button" onClick={copy} aria-live="polite">{state}</button>
      </figcaption>
      <pre ref={ref} tabIndex={0}>{children}</pre>
    </figure>
  );
}

export const Prose = memo(function Prose({ note, content }: { note: Note; content: string }) {
  const text = useMemo(() => expandWikiLinks(content), [content]);
  return (
    <div className="prose">
      <Markdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHeadingIds, [rehypeHighlight, { languages }]]}
        components={{
          // O título da página é o único h1; os do texto descem um nível para leitores de tela.
          h1: ({ id, children }) => <h2 id={id} className="part">{children}</h2>,
          pre: ({ node, children }) => {
            const code = node?.children[0];
            if (code?.type !== 'element') return <pre>{children}</pre>;
            const names = [code.properties.className].flat().map(String);
            const lang = names.find((c) => c.startsWith('language-'))?.slice(9) ?? '';
            const meta = (code.data as { meta?: string } | undefined)?.meta ?? '';
            return <Code lang={lang} tested={/\brun\b/.test(meta)}>{children}</Code>;
          },
          a: ({ href, children }) => {
            // expandWikiLinks escreve caminhos a partir da raiz, com barra inicial.
            const url = href ? resolveLink(href.replace(/^\/(?!\/)/, '../'.repeat(20)), note) : undefined;
            return url?.startsWith('#')
              ? <a href={url}>{children}</a>
              : <a href={url} target="_blank" rel="noopener noreferrer" className="external">{children}</a>;
          },
          img: ({ src, alt }) => <img src={typeof src === 'string' ? resolveImage(src, note) : undefined} alt={alt ?? ''} loading="lazy" />,
          table: ({ children }) => <div className="table" tabIndex={0} role="region" aria-label="Tabela"><table>{children}</table></div>,
        }}
      >
        {text}
      </Markdown>
    </div>
  );
});
