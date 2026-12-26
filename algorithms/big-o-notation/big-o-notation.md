# Big O em 5 minutos

Big O descreve **como o custo cresce** quando a entrada cresce. Não diz quantos segundos demora: diz o que acontece quando os dados dobram. Versão curta; a formal está em [Guia Completo de Notação Big O](big-o.md).

![Curvas de complexidade](_assets/big-o-complexity.jpg)

| Notação | Nome | Se n dobra | Exemplo |
| --- | --- | --- | --- |
| O(1) | constante | não muda | ler `a[i]`, buscar em hash |
| O(log n) | logarítmica | +1 passo | busca binária |
| O(√n) | raiz | × 1,4 | testar se n é primo por divisão |
| O(n) | linear | × 2 | maior valor de uma lista |
| O(n log n) | linearítmica | pouco mais que × 2 | merge sort |
| O(n²) | quadrática | × 4 | comparar todos os pares |
| O(n³) | cúbica | × 8 | multiplicar matrizes do jeito ingênuo |
| O(2ⁿ) | exponencial | eleva ao quadrado | todos os subconjuntos |
| O(n!) | fatorial | explode | todas as permutações |

Duas confusões comuns:

- **O(n²) não é "exponencial"**, é polinomial. Exponencial é quando n está no expoente.
- **O Crivo de Eratóstenes não é O(√n)**: é O(n log log n). O que vai até √n é o laço externo.

## As três regras

1. **Corte constantes:** O(2n + 5) é O(n).
2. **Fique com o maior termo:** O(n² + n) é O(n²).
3. **Entradas diferentes, letras diferentes:** percorrer duas listas é O(a + b), não O(n).

## Exemplo: o mesmo problema em dois custos

```ruby run
# O(n²): compara todos os pares
def repetido_lento(lista)
  passos = 0
  lista.each_with_index do |a, i|
    lista[(i + 1)..].each do |b|
      passos += 1
      return [true, passos] if a == b
    end
  end
  [false, passos]
end

# O(n): lembra o que já viu. Troca memória por tempo.
def repetido_rapido(lista)
  vistos = {}
  passos = 0
  lista.each do |x|
    passos += 1
    return [true, passos] if vistos[x]

    vistos[x] = true
  end
  [false, passos]
end

lista = (1..1000).to_a
p repetido_lento(lista)  # => [false, 499500]
p repetido_rapido(lista) # => [false, 1000]
```

## Cuidado ao aplicar

- Big O ignora constantes, e o usuário não. Para n pequeno, o "pior" algoritmo pode ganhar.
- Custos escondidos: `include?` em array, `+=` de string e `list.pop(0)` são O(n) dentro do seu laço.
- Meça antes de otimizar.

## Referências

- [Big-O Cheat Sheet](https://www.bigocheatsheet.com/)
- [Tabela de complexidades deste repositório](../time-complexity.md)
