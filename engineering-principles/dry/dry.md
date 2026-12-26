# DRY (Don't Repeat Yourself)

> "Cada pedaço de conhecimento deve ter uma representação única, não ambígua e definitiva dentro do sistema." *(The Pragmatic Programmer, 1999)*

A palavra importante é **conhecimento**, não código. DRY fala de uma regra que vive em dois lugares e um dia será mudada em só um deles.

## Repetição de conhecimento ou coincidência?

Pergunte: **se um mudar, o outro tem que mudar junto?**

- Sim: é a mesma regra. Junte.
- Não: são iguais hoje por acaso. Deixe separado.

```ruby
# Iguais por coincidência: a idade para beber e a para dirigir mudam por leis diferentes.
def pode_comprar_bebida?(p) = p.idade >= 18
def pode_dirigir?(p)        = p.idade >= 18
```

## Exemplo: uma regra em um lugar

```js run
// Antes: as mesmas validações em validateUser e validateAdmin.
// Depois: a regra existe uma vez, e cada tipo só declara seus campos.
function missingFields(entity, required) {
  return required.filter((field) => !entity[field]);
}

const REQUIRED = {
  user: ['name', 'email'],
  admin: ['name', 'email', 'role'],
};

console.log(missingFields({ name: 'Ana' }, REQUIRED.admin).join(',')); // => email,role
console.log(missingFields({ name: 'Ana', email: 'a@x.com' }, REQUIRED.user).length); // => 0
```

## Onde a duplicação se esconde

- Validação no front, no back e no banco. Gere a partir de um esquema (OpenAPI, JSON Schema) quando puder.
- Número mágico (`0.15`) espalhado: dê um nome, em um lugar.
- Comentário que repete o código e envelhece sem ele.
- Documentação da API escrita à mão ao lado de uma gerada.

## Armadilhas

- **Abstrair cedo demais.** A regra de três ajuda: na primeira vez escreva, na segunda repita, na terceira extraia.
- **Função com muitos `if` e flags** para atender a todos: a abstração está errada. Volte a duplicar e recomece. Sandi Metz resume: *duplicação é bem mais barata que a abstração errada*.
- **DRY entre serviços:** uma biblioteca compartilhada com regra de negócio obriga microsserviços a publicar juntos.
- **DRY em testes:** um teste que se lê sozinho vale mais que um teste sem repetição.

## Referências

- [The Wrong Abstraction (Sandi Metz)](https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction)
- [Rule of three (Refactoring Guru)](https://refactoring.guru/refactoring/when)
- Veja também: [KISS](../kiss/kiss.md), [YAGNI](../yagni/yagni.md), [SOLID](../solid/solid.md)
