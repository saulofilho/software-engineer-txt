#!/usr/bin/env node
// Verifica os estudos: título, links locais, exemplos executáveis e sintaxe.
// Uso: node scripts/check.mjs [--links]   (--links também testa as URLs externas)
//
// Um bloco marcado com `run` (```ruby run, ```python run, ```js run) é executado,
// e a saída precisa ser igual, linha a linha, aos comentários `# => valor`.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SKIP = new Set(['.git', 'wiki', 'node_modules', '_assets', '.github']);
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), 'estudos-'));
const errors = [];
const fail = (file, msg) => errors.push(`${file}: ${msg}`);

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else out.push(path.relative(ROOT, full));
  }
  return out;
}

function exec(cmd, args, timeout = 10000) {
  const start = Date.now();
  return new Promise((resolve) => {
    const p = spawn(cmd, args, { cwd: TMP, timeout, env: { ...process.env, LANG: 'en_US.UTF-8', LC_ALL: 'en_US.UTF-8', PYTHONIOENCODING: 'utf-8' } });
    let out = '';
    let err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', (e) => resolve({ code: -1, out, err: e.message }));
    p.on('close', (code, signal) => {
      const ms = Date.now() - start;
      if (ms > 3000) console.log(`lento (${(ms / 1000).toFixed(1)}s): ${path.relative(ROOT, args.at(-1))}`);
      resolve({ code, out, err: signal ? `parou no limite de ${timeout / 1000}s` : err });
    });
  });
}

async function pool(jobs, size) {
  const queue = [...jobs];
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (queue.length) await queue.shift()();
    })
  );
}

const LANG = {
  ruby: { cmd: 'ruby', ext: 'rb' },
  python: { cmd: 'python3', ext: 'py' },
  js: { cmd: 'node', ext: 'mjs' },
};

const files = walk(ROOT);
const notes = files.filter((f) => f.endsWith('.md'));
const jobs = [];
const urls = new Map();
const titles = new Map();
let runnable = 0;

for (const file of notes) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  const prose = text.replace(/^( *)```[\s\S]*?^ *```/gm, '');
  const title = prose.match(/^# (.+)$/m)?.[1].trim();
  if (!title) fail(file, 'sem título (# ...)');
  else if (titles.has(title.toLowerCase())) fail(file, `título repetido em ${titles.get(title.toLowerCase())}`);
  else titles.set(title.toLowerCase(), file);

  if ((text.match(/^ *```/gm) || []).length % 2) fail(file, 'bloco de código sem fechamento');

  for (const [, target] of prose.replace(/`[^`\n]*`/g, '').matchAll(/\]\(([^)\s]+)\)/g)) {
    if (/^https?:/.test(target)) urls.set(target, file);
    else if (!/^(#|mailto:)/.test(target)) {
      const local = path.join(ROOT, path.dirname(file), decodeURIComponent(target.split('#')[0]));
      if (!fs.existsSync(local)) fail(file, `link local quebrado: ${target}`);
    }
  }

  let n = 0;
  for (const [, lang, code] of text.matchAll(/^```(\w+) run\n([\s\S]*?)^```/gm)) {
    const { cmd, ext } = LANG[lang] ?? {};
    if (!cmd) {
      fail(file, `linguagem sem executor: ${lang}`);
      continue;
    }
    runnable++;
    const id = ++n;
    const tmp = path.join(TMP, `${file.replace(/\W+/g, '_')}_${id}.${ext}`);
    fs.writeFileSync(tmp, code);
    const expected = [...code.matchAll(/(?:#|\/\/) => (.*)$/gm)].map((m) => m[1].trim());
    jobs.push(async () => {
      const r = await exec(cmd, [tmp]);
      const got = r.out.split('\n').map((l) => l.trim()).filter(Boolean);
      if (r.code !== 0) fail(file, `exemplo ${id} falhou: ${r.err.trim().split('\n')[0]}`);
      else if (!expected.length) fail(file, `exemplo ${id} não declara saída (# => ...)`);
      else if (got.join('\n') !== expected.join('\n'))
        fail(file, `exemplo ${id}: esperado ${JSON.stringify(expected)}, veio ${JSON.stringify(got)}`);
    });
  }
}

const sources = files.filter((f) => /\.(rb|py)$/.test(f));
for (const file of sources) {
  const full = path.join(ROOT, file);
  jobs.push(async () => {
    const r = file.endsWith('.rb')
      ? await exec('ruby', ['-c', full])
      : await exec('python3', ['-c', 'import ast,sys; ast.parse(open(sys.argv[1], encoding="utf8").read())', full]);
    if (r.code !== 0) fail(file, `sintaxe: ${r.err.trim().split('\n')[0]}`);
  });
  // Os programas de algoritmos não dependem de gems: rodam por inteiro.
  if (file.startsWith('algorithms/') || file.startsWith('data-structures/') || file.startsWith('recursion/')) {
    jobs.push(async () => {
      const r = await exec(file.endsWith('.rb') ? 'ruby' : 'python3', [full]);
      if (r.code !== 0) fail(file, `não roda: ${r.err.trim().split('\n').at(-1)}`);
    });
  }
}

if (process.argv.includes('--links')) {
  for (const [url, file] of urls) {
    jobs.push(async () => {
      try {
        const r = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(12000), headers: { 'user-agent': 'Mozilla/5.0 link-check' } });
        await r.body?.cancel();
        if (r.status === 404 || r.status === 410) fail(file, `URL ${r.status}: ${url}`);
        else if (!r.ok) console.log(`aviso ${r.status}: ${url}`);
      } catch (e) {
        console.log(`aviso sem resposta: ${url} (${e.cause?.code ?? e.name})`);
      }
    });
  }
}

await pool(jobs, Math.max(2, Math.min(8, os.cpus().length - 2)));
fs.rmSync(TMP, { recursive: true, force: true });
console.log(`${notes.length} notas, ${runnable} exemplos executados, ${sources.length} arquivos de código, ${urls.size} URLs`);
if (errors.length) {
  console.error(errors.sort().join('\n'));
  console.error(`\n${errors.length} problema(s)`);
  process.exit(1);
}
console.log('Tudo certo.');
