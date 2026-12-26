import type { Note } from '../types';

export interface Area {
  id: string;
  name: string;
  about: string;
  hue: number;
  folders: string[];
}

/** As 32 pastas do repositório, reunidas em áreas. Pasta nova sem área cai em "Outros". */
export const AREAS: Area[] = [
  { id: 'algoritmos', name: 'Algoritmos e estruturas', about: 'Busca, recursão, árvores e o custo de cada escolha', hue: 90, folders: ['algorithms', 'data-structures', 'recursion'] },
  { id: 'padroes', name: 'Princípios e padrões', about: 'SOLID, DRY, KISS e os padrões de projeto', hue: 58, folders: ['engineering-principles', 'design-patterns-ou-padroes-de-projeto', 'object-oriented-programming'] },
  { id: 'arquitetura', name: 'Arquitetura', about: 'Como dividir, ligar e fazer crescer um sistema', hue: 28, folders: ['architectural-patterns', 'system-design', 'apis', 'apis-architectures'] },
  { id: 'frameworks', name: 'Linguagens e frameworks', about: 'Ruby, Rails, Python, .NET, React e Flutter', hue: 0, folders: ['backend', 'frontend', 'mobile'] },
  { id: 'dados', name: 'Dados e filas', about: 'SQL, NoSQL, cache e mensagens', hue: 335, folders: ['database', 'queues', 'cache'] },
  { id: 'nuvem', name: 'Nuvem e operação', about: 'AWS, Google Cloud, Kubernetes e deploy', hue: 250, folders: ['cloud-computing', 'iac-Infrastructure-as-code', 'deploy', 'backstage'] },
  { id: 'seguranca', name: 'Segurança', about: 'Identidade, acesso e proteção de dados', hue: 295, folders: ['auth', 'cyber-security', 'lgpd'] },
  { id: 'sistema', name: 'Sistema e ferramentas', about: 'Linux, redes, concorrência, shell e Git', hue: 218, folders: ['computer', 'cpu', 'bash', 'git'] },
  { id: 'ia', name: 'Inteligência artificial', about: 'Modelos de linguagem, agentes e MCP', hue: 180, folders: ['ai', 'model-context-protocol'] },
  { id: 'processo', name: 'Processo e testes', about: 'Ágil, Scrum, TDD e BDD', hue: 145, folders: ['agile-development', 'test'] },
  { id: 'entrevistas', name: 'Entrevistas', about: 'Perguntas e respostas, em inglês e português', hue: 118, folders: ['_data'] },
];

const OTHER: Area = { id: 'outros', name: 'Outros', about: 'Ainda sem área', hue: 200, folders: [] };

export const areaOf = (note: Note): Area =>
  AREAS.find((a) => a.folders.includes(note.path.split('/')[0])) ?? OTHER;

export const tint = (area: Area) => `oklch(0.8 0.085 ${area.hue})`;

const GROUPS: [RegExp, string][] = [
  [/creational-patterns/, 'Criacionais'],
  [/structural-patterns/, 'Estruturais'],
  [/behavioral-patterns/, 'Comportamentais'],
  [/^(engineering-principles|object-oriented)/, 'Princípios'],
  [/^data-structures/, 'Estruturas de dados'],
  [/^(algorithms|recursion)/, 'Algoritmos'],
  [/amazon-web-service/, 'AWS'],
  [/google-cloud-platform/, 'Google Cloud'],
  [/red-hat/, 'Red Hat'],
  [/redmine/, 'Redmine'],
  [/^backend\/ruby/, 'Ruby e Rails'],
  [/^backend\/python/, 'Python'],
  [/queue-fila-mensageria/, 'Mensageria'],
];

/** Notas de uma área, em grupos quando a área é grande. */
export function groupNotes(notes: Note[]): { label: string; notes: Note[] }[] {
  if (notes.length < 9) return [{ label: '', notes }];
  const groups = new Map<string, Note[]>();
  for (const note of notes) {
    const label = GROUPS.find(([re]) => re.test(note.path))?.[1] ?? 'Geral';
    groups.set(label, [...(groups.get(label) ?? []), note]);
  }
  if (groups.size === 1) return [{ label: '', notes }];
  return [...groups]
    .map(([label, list]) => ({ label, notes: list }))
    .sort((a, b) => Number(b.label === 'Geral') - Number(a.label === 'Geral') || a.label.localeCompare(b.label, 'pt-BR'));
}

/** Ordem de estudo sugerida. O ingest falha se um caminho não existir. */
export const TRAILS: { name: string; about: string; paths: string[] }[] = [
  {
    name: 'Base sólida',
    about: 'Para quem está começando',
    paths: ['algorithms/big-o-notation/big-o-notation.md', 'data-structures/array/array.md', 'data-structures/hash/hash.md', 'recursion/recursion.md', 'git/git.md', 'test/test-driven-development/test-driven-development.md'],
  },
  {
    name: 'Código que dura',
    about: 'Do princípio ao padrão',
    paths: ['engineering-principles/solid/solid.md', 'engineering-principles/dry/dry.md', 'design-patterns-ou-padroes-de-projeto/design-patterns.md', 'architectural-patterns/hexagonal/hexagonal.md', 'architectural-patterns/domain-driven-design/domain-driven-design.md'],
  },
  {
    name: 'Sistemas em escala',
    about: 'Do cache ao Kafka',
    paths: ['apis/apis.md', 'cache/cache.md', 'database/sharding.md', 'queues/queues.md', 'architectural-patterns/scalability.md', 'system-design/system-design.md'],
  },
  {
    name: 'Entrevista técnica',
    about: 'Revisão antes da conversa',
    paths: ['algorithms/algorithms.md', '_data/software-engineer/software-engineer.md', '_data/backend/backend.md', '_data/ruby-on-rails/ruby-on-rails.md'],
  },
];
