# Load Balancer

Distribui as requisições entre vários servidores. Ganha-se **capacidade** (somar máquinas) e **disponibilidade** (uma cai, as outras atendem).

## O que faz

- Divide o tráfego e tira de circulação quem não responde ao *health check*.
- Termina o TLS, aliviando a aplicação.
- Permite publicar sem parar: esvazia um servidor por vez (*connection draining*).

## Camada 4 ou 7

| | L4 (transporte) | L7 (aplicação) |
| --- | --- | --- |
| Enxerga | IP e porta | URL, cabeçalhos, cookies |
| Decide por | conexão | requisição |
| Vantagem | muito rápido, qualquer protocolo | rotas por caminho, WAF, autenticação |
| Exemplos | AWS NLB, HAProxy TCP | AWS ALB, [NGINX](../../cpu/nginx/nginx.md), Envoy |

## Algoritmos

| Algoritmo | Bom quando |
| --- | --- |
| Round robin | servidores e requisições parecidos |
| Ponderado | máquinas de tamanhos diferentes |
| Menos conexões | requisições de duração variada |
| Hash do IP ou da URL | manter afinidade, aproveitar cache |
| Dois ao acaso, escolhe o menos ocupado | muitos balanceadores ao mesmo tempo |

```ruby run
Servidor = Struct.new(:nome, :saudavel, :conexoes)

class Balanceador
  def initialize(servidores) = (@servidores, @proximo = servidores, -1)
  def vivos = @servidores.select(&:saudavel).tap { |v| raise "503: ninguém disponível" if v.empty? }
  def round_robin = vivos.then { |v| v[(@proximo += 1) % v.size].nome }
  def menos_conexoes = vivos.min_by(&:conexoes).nome
end

a = Servidor.new("a", true, 9)
b = Servidor.new("b", true, 2)
c = Servidor.new("c", true, 5)
lb = Balanceador.new([a, b, c])
p Array.new(4) { lb.round_robin } # => ["a", "b", "c", "a"]
p lb.menos_conexoes               # => "b"
b.saudavel = false
p lb.menos_conexoes               # => "c"
```

## Com Terraform (AWS ALB)

```hcl
resource "aws_lb_target_group" "api" {
  name                 = "api"
  port                 = 3000
  protocol             = "HTTP"
  vpc_id               = var.vpc_id
  target_type          = "ip"
  deregistration_delay = 30

  health_check {
    path                = "/up"
    interval            = 10
    healthy_threshold   = 2
    unhealthy_threshold = 3
  }
}

resource "aws_lb_listener" "https" {
  load_balancer_arn = aws_lb.publico.arn
  port              = 443
  protocol          = "HTTPS"
  certificate_arn   = var.certificado_arn

  default_action {
    type             = "forward"
    target_group_arn = aws_lb_target_group.api.arn
  }
}
```

## Health check: raso ou profundo?

- **Raso** (`/up` responde 200): o processo está vivo.
- **Profundo** (testa banco e Redis): se o banco falhar por 10 s, **todos** saem de circulação juntos, e a lentidão vira queda total.

Use o raso para o balanceador e monitore as dependências à parte.

## Armadilhas

- **O balanceador é ponto único de falha?** Os gerenciados já são redundantes; no seu, use dois com IP flutuante.
- **IP do cliente:** a aplicação vê o do balanceador. Leia `X-Forwarded-For`, e só de proxies confiáveis.
- **Sticky sessions** desequilibram e perdem a sessão se o servidor cai. Guarde a sessão fora.
- **HTTP/2 e gRPC em L4:** uma conexão longa prende tudo em um servidor. Use L7.
- **Falta de folga:** com dois servidores a 70%, a queda de um derruba o outro.

## Referências

- [AWS: Elastic Load Balancing](https://docs.aws.amazon.com/elasticloadbalancing/latest/userguide/what-is-load-balancing.html)
- [Load balancing visual e interativo (Sam Rose)](https://samwho.dev/load-balancing/)
- [Escalabilidade](../../architectural-patterns/scalability.md)
