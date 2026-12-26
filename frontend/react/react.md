# React

Biblioteca para construir interfaces a partir de componentes: funções que recebem dados e devolvem o que deve aparecer na tela. Primeiro o resumo dos conceitos, depois o código de cada um.

## Resumo dos conceitos

### Fundamentos

📌 **JSX**: 

Sintaxe que parece HTML, mas o compilador (Babel, SWC, esbuild) transforma em chamadas JavaScript.

📌 **Componentes**: 

Funcionais são leves e usam hooks, enquanto de classe possuem métodos de ciclo de vida. Prefira funcionais.

📌 **Props vs. State**: 

Props são imutáveis e passadas de pai para filho. 

State é local e gerenciado pelo próprio componente.

📌 **Ciclo de vida**: 

`useEffect` sincroniza o componente com algo de fora (rede, timer, DOM). Não é um "ciclo de vida" com outro nome.

📌 **Event Handling**: 

React usa Synthetic Events para padronizar eventos entre navegadores e otimizar performance.

---

### Hooks (Profundamente)
📌 **useState**: 

Gerencia estados locais reativos, evitando mutações diretas para preservar imutabilidade.

📌 **useEffect**: 

Executa efeitos colaterais. Dependências ajudam a controlar re-renders desnecessários.

📌 **useContext**: 

Lê um valor de um ancestral sem passar props por todos os níveis.

📌 **useReducer**: 

Gerencia estados complexos como uma versão simplificada do Redux.

📌 **useRef**: 

Mantém referências ao DOM ou valores persistentes sem re-renderizar o componente.

📌 **Custom Hooks**: 

Encapsula lógica reutilizável para evitar duplicação de código.

---

### Gerenciamento de Estado
📌 **Context API**: 

Boa para estados globais pequenos, mas pode causar re-renders excessivos.

📌 **Redux**: 

Centraliza estado global com Actions, Reducers e Middlewares como `redux-thunk` e `redux-saga`.

📌 **Zustand/Jotai**: 

Alternativas leves ao Redux. O Recoil foi arquivado; não use em projeto novo.

---

### Renderização e Performance
📌 **Virtual DOM**: 

React compara a árvore nova com a anterior e altera só o que mudou no DOM.

📌 **Otimização**: 

Use `React.memo`, `useMemo` e `useCallback` para evitar re-renders desnecessários.

📌 **Lazy Loading & Code Splitting**: 

`React.lazy` e `Suspense` carregam componentes sob demanda, reduzindo carga inicial.

📌 **Keys em listas**: 

Evitam que o estado de um item vá parar em outro, garantindo identificação única dos itens.

---

### Arquitetura e Padrões de Projeto
📌 **Componentização**: 

Atomic Design organiza componentes em átomos, moléculas, organismos, templates e páginas.

📌 **HOCs & Render Props**: 

Padrões para compartilhar lógica entre componentes sem duplicação de código.

📌 **Estrutura de código**: 

Feature-based e Domain-driven facilitam escalabilidade e manutenção.

---

### Integração com APIs
📌 **Fetch vs. Axios**: 

Axios tem melhor suporte a interceptors e resposta automática em JSON, mas Fetch é nativo.

📌 **GraphQL**: 

Reduz overfetching e underfetching, permitindo obter apenas os dados necessários.

📌 **WebSockets**: 

Comunicação bidirecional em tempo real, útil para chats e notificações.

📌 **Server Components (RSC)**: 

Rodam só no servidor e não mandam o próprio JavaScript ao navegador. (SWC é outra coisa: um compilador.)

---

### Testes no React
📌 **Jest & Testing Library**: 

Testes unitários e de integração focados na experiência do usuário.

📌 **Cypress & Playwright**: 

Testes E2E para garantir funcionamento completo da aplicação.

📌 **Mocking de APIs**: 

Simula requisições para evitar dependências externas nos testes.

---

### Next.js (se aplicável)
📌 **SSR vs. SSG vs. ISR**: 

SSR gera páginas no servidor, SSG pré-renderiza estáticas, ISR combina ambos.

📌 **Middleware & API Routes**: 

Permitem lógica backend dentro do Next.js sem precisar de um servidor separado.

📌 **App Router & Server Actions**: 

Novo modelo de React Server Components melhora renderização e eficiência.

---

### Acessibilidade e UI
📌 **ARIA Attributes**: 

Melhoram acessibilidade para leitores de tela e navegação por teclado.

📌 **Lighthouse & Web Vitals**: 

Avaliam performance, acessibilidade e SEO da aplicação.

📌 **Animações**: 

`Motion` (antigo Framer Motion) e `React Spring` criam animações fluidas e performáticas.

---

### Segurança e Boas Práticas
📌 **XSS & CSRF**: 

Use `dangerouslySetInnerHTML` com cuidado e proteja endpoints contra requisições maliciosas.

📌 **Vazamento de estado**: 

Evite armazenar tokens e informações sensíveis no frontend.

📌 **Autenticação segura**: 

JWT para autenticação stateless, OAuth para login em serviços externos.

📌 **Proteção de rotas**: 

Use Guards ou Higher-Order Components para restringir acesso a páginas.

---

## Código: Fundamentos

📌 **JSX** (transformado em JavaScript no build)

```jsx
const element = <h1>Hello, React!</h1>; // JSX
ReactDOM.createRoot(document.getElementById("root")).render(element);

```

📌 **Componentes** (Funcionais vs. Classe)

```jsx
// Componente Funcional (Recomendado)
const Welcome = ({ name }) => <h1>Olá, {name}!</h1>;

// Componente de Classe (Desencorajado)
class WelcomeClass extends React.Component {
  render() {
    return <h1>Olá, {this.props.name}!</h1>;
  }
}

```

📌 **Props vs. State**

```jsx
const Counter = () => {
  const [count, setCount] = React.useState(0);
  return <button onClick={() => setCount(count + 1)}>Contador: {count}</button>;
};

```

📌 **Ciclo de Vida vs. useEffect**

```jsx
// Classe
class LifeCycle extends React.Component {
  componentDidMount() { console.log("Montado"); }
  componentDidUpdate() { console.log("Atualizado"); }
  componentWillUnmount() { console.log("Desmontado"); }
}

// Hook
const EffectExample = () => {
  React.useEffect(() => {
    console.log("Montado");
    return () => console.log("Desmontado");
  }, []); // [] = só ao montar; sem o array = a cada renderização

  return null;
};

```

📌 **Event Handling**

```jsx
const Button = () => {
  const handleClick = (event) => console.log("Clicado!", event);
  return <button onClick={handleClick}>Clique aqui</button>;
};

```

---

## Código: Hooks (Profundamente)

📌 **useState**

```jsx
const Counter = () => {
  const [count, setCount] = React.useState(0);
  return <button onClick={() => setCount(count + 1)}>Contador: {count}</button>;
};

```

📌 **useEffect**

```jsx
const Timer = () => {
  React.useEffect(() => {
    const interval = setInterval(() => console.log("Rodando..."), 1000);
    return () => clearInterval(interval); // Cleanup
  }, []);

  return <p>Veja o console</p>;
};

```

📌 **useContext**

```jsx
const ThemeContext = React.createContext("light");
const ThemedButton = () => {
  const theme = React.useContext(ThemeContext);
  return <button className={theme}>Botão {theme}</button>;
};

```

📌 **useReducer**

```jsx
const reducer = (state, action) => (action.type === "increment" ? state + 1 : state);
const Counter = () => {
  const [count, dispatch] = React.useReducer(reducer, 0);
  return <button onClick={() => dispatch({ type: "increment" })}>Contador: {count}</button>;
};

```

📌 **useRef**

```jsx
const InputFocus = () => {
  const inputRef = React.useRef(null);
  return <input ref={inputRef} onClick={() => inputRef.current.focus()} />;
};

```

📌 **Custom Hook**

```jsx
const useToggle = (initialState = false) => {
  const [state, setState] = React.useState(initialState);
  const toggle = () => setState((atual) => !atual); // usa sempre o valor mais novo
  return [state, toggle];
};

const ToggleComponent = () => {
  const [isOn, toggle] = useToggle();
  return <button onClick={toggle}>{isOn ? "ON" : "OFF"}</button>;
};

```

---

## Código: Gerenciamento de Estado

📌 **Context API**

```jsx
const ThemeContext = React.createContext("light");
const App = () => (
  <ThemeContext value="dark">
    <ThemedButton />
  </ThemeContext>
);

```

📌 **Redux (Redux Toolkit)**

```jsx
import { configureStore, createSlice } from "@reduxjs/toolkit";
const counterSlice = createSlice({
  name: "counter",
  initialState: 0,
  reducers: { increment: (state) => state + 1 },
});
export const { increment } = counterSlice.actions;
export const store = configureStore({ reducer: counterSlice.reducer });

```

---

## Código: Renderização e Performance

📌 **React.memo**

```jsx
const MemoizedComponent = React.memo(({ count }) => {
  console.log("Renderizou");
  return <div>{count}</div>;
});

```

📌 **Lazy Loading e Suspense**

```jsx
const LazyComponent = React.lazy(() => import("./LazyComponent"));
const App = () => (
  <React.Suspense fallback={<div>Carregando...</div>}>
    <LazyComponent />
  </React.Suspense>
);

```

---

## Código: Arquitetura e Padrões de Projeto

📌 **HOC (High Order Component)**

```jsx
const withLogger = (Component) => (props) => {
  console.log("Renderizando", props);
  return <Component {...props} />;
};

```

---

## Código: Integração com APIs

📌 **Fetch vs. Axios**

```jsx
const Tarefa = ({ id }) => {
  const [estado, setEstado] = React.useState({ status: "carregando" });

  React.useEffect(() => {
    const controle = new AbortController();
    setEstado({ status: "carregando" });
    fetch(`https://jsonplaceholder.typicode.com/todos/${id}`, { signal: controle.signal })
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`); // fetch não falha em 404 ou 500
        return r.json();
      })
      .then((dados) => setEstado({ status: "ok", dados }))
      .catch((erro) => {
        if (erro.name !== "AbortError") setEstado({ status: "erro", erro });
      });
    return () => controle.abort(); // id mudou: descarta a resposta antiga
  }, [id]);

  if (estado.status === "carregando") return <p>Carregando…</p>;
  if (estado.status === "erro") return <p role="alert">{estado.erro.message}</p>;
  return <p>{estado.dados.title}</p>;
};
```

> Em projeto real, TanStack Query ou o próprio framework cuidam de cache, repetição e corrida entre respostas.

📌 **GraphQL com Apollo**

```jsx
import { useQuery, gql } from "@apollo/client";
const GET_DATA = gql`{ user(id: 1) { name } }`;
const User = () => {
  const { data } = useQuery(GET_DATA);
  return <div>{data?.user.name}</div>;
};

```

---

## Código: Testes no React

📌 **Jest & Testing Library**

```jsx
import { render, screen } from "@testing-library/react";
test("Renderiza botão", () => {
  render(<button>Click</button>);
  expect(screen.getByText("Click")).toBeInTheDocument();
});

```

---

## Código: Next.js (se aplicável)

📌 **SSR vs. SSG**

```jsx
// app/produtos/[id]/page.jsx (App Router): Server Component assíncrono
export default async function Page({ params }) {
  const { id } = await params;
  const res = await fetch(`https://api.exemplo.com/produtos/${id}`, {
    next: { revalidate: 60 }, // ISR: refaz no máximo a cada 60 s
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const produto = await res.json();
  return <h1>{produto.nome}</h1>;
}
```

> `getServerSideProps` e `getStaticProps` são do Pages Router, ainda suportado.

---

## Código: Segurança e Boas Práticas

📌 **Evitar XSS**

```jsx
const sanitize = (html) => ({ __html: DOMPurify.sanitize(html) });
const SafeComponent = ({ unsafeHtml }) => <div dangerouslySetInnerHTML={sanitize(unsafeHtml)} />;

```

📌 **JWT Auth**

```jsx
// O servidor responde com Set-Cookie: HttpOnly; Secure; SameSite=Lax
const login = async (credentials) => {
  const response = await fetch("/api/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(credentials),
  });
  if (!response.ok) throw new Error("Usuário ou senha inválidos");
};
```

> Evite `localStorage` para token: qualquer script injetado na página consegue ler.

---

## Quando **não** usar `useEffect`

```jsx
// Ruim: estado derivado guardado e sincronizado (renderiza duas vezes)
const [total, setTotal] = useState(0);
useEffect(() => setTotal(itens.reduce((s, i) => s + i.preco, 0)), [itens]);

// Bom: calcule durante a renderização
const total = itens.reduce((s, i) => s + i.preco, 0);
```

- **Transformar dados** para exibir: calcule na renderização.
- **Reagir a um clique**: faça no próprio handler.
- **Zerar o estado quando muda o item**: dê uma `key` ao componente: `<Perfil key={userId} />`.

## Exemplo executável: por que `setCount(count + 1)` duas vezes soma um

Cada renderização tem a sua **fotografia** do estado. Uma imitação mínima da fila do React:

```js run
function processar(estado, fila) {
  return fila.reduce((s, acao) => (typeof acao === 'function' ? acao(s) : acao), estado);
}

const count = 0; // o valor desta renderização não muda
console.log(processar(count, [count + 1, count + 1]));           // => 1
console.log(processar(count, [(c) => c + 1, (c) => c + 1]));     // => 2
```

Se o novo valor depende do anterior, passe uma função.

## Exemplo executável: `key` pelo índice troca o estado de lugar

```js run
// O React guarda o estado por key. Aqui, "rascunho" é o texto digitado em cada linha.
function casar(itens, estadoPorKey, chave) {
  return itens.map((item, i) => `${item.nome}: ${estadoPorKey[chave(item, i)] ?? '-'}`);
}
const antes = [{ id: 'a', nome: 'Ana' }, { id: 'b', nome: 'Bia' }];
const depois = antes.slice(1); // removeu a Ana

console.log(casar(depois, { 0: 'texto da Ana', 1: 'texto da Bia' }, (_, i) => i).join());
// => Bia: texto da Ana
console.log(casar(depois, { a: 'texto da Ana', b: 'texto da Bia' }, (x) => x.id).join());
// => Bia: texto da Bia
```

## Formulários no React 19

```jsx
import { useActionState } from "react";

async function salvar(_anterior, formData) {
  const email = formData.get("email");
  const r = await fetch("/api/newsletter", { method: "POST", body: formData });
  return r.ok ? { ok: `Enviamos um link para ${email}` } : { erro: "Tente de novo" };
}

function Newsletter() {
  const [estado, acao, enviando] = useActionState(salvar, {});
  return (
    <form action={acao}>
      <label htmlFor="email">E-mail</label>
      <input id="email" name="email" type="email" required />
      <button disabled={enviando}>{enviando ? "Enviando…" : "Assinar"}</button>
      {estado.erro && <p role="alert">{estado.erro}</p>}
      {estado.ok && <p role="status">{estado.ok}</p>}
    </form>
  );
}
```

## Teste pelo que a pessoa vê

```jsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("conta os cliques", async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole("button", { name: /contador: 0/i }));
  expect(screen.getByRole("button", { name: /contador: 1/i })).toBeInTheDocument();
});
```

`getByRole` procura como um leitor de tela: se o teste não acha o botão, talvez uma pessoa também não ache.

## Performance: meça antes

1. Grave uma interação no **Profiler** do React DevTools.
2. Desça o estado para perto de quem usa. Costuma resolver sem memoização.
3. Lista com milhares de linhas: virtualize.
4. `memo`, `useMemo` e `useCallback` por último. O **React Compiler** (estável desde 2025) memoriza sozinho e dispensa a maior parte deles.

## Armadilhas

- **Mutar o estado** (`lista.push(x)`): a referência é a mesma, e o React não vê mudança. Crie outro: `[...lista, x]`.
- **`{lista.length && <Lista />}`** mostra um `0` na tela. Use `lista.length > 0 &&`.
- **Componente definido dentro de outro**: é recriado a cada renderização e perde o estado.
- **Context para tudo**: cada mudança renderiza todos os consumidores.
- **Desligar o lint de dependências**: quase sempre esconde um bug.

## Referências

- [React: documentação (em português)](https://pt-br.react.dev/)
- [You Might Not Need an Effect](https://react.dev/learn/you-might-not-need-an-effect)
- [Next.js](https://nextjs.org/docs)
- [Testing Library](https://testing-library.com/docs/queries/about/)
- Veja também: [TDD](../../test/test-driven-development/test-driven-development.md), [JWT](../../auth/jwt/jwt.md)
