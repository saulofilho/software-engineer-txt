# TCP

Protocolo que transforma uma rede que perde e embaralha pacotes em um **fluxo confiável e ordenado** de bytes. Base de HTTP/1.1, HTTP/2, SSH e bancos de dados.

![TCP](_assets/tcp.gif)

## TCP ou UDP

| | TCP | UDP |
| --- | --- | --- |
| Conexão | sim | não |
| Entrega e ordem | garantidas | não |
| Unidade | fluxo de bytes | mensagem |
| Usos | web, banco, e-mail | DNS, voz, jogos, **QUIC** |

HTTP/3 roda sobre **QUIC**, que refaz as garantias do TCP em cima do UDP, com criptografia embutida e sem que um pacote perdido trave os outros fluxos.

## Abrir e fechar

```text
cliente          servidor        cliente          servidor
   │── SYN ────────►│               │── FIN ────────►│
   │◄── SYN+ACK ────│               │◄── ACK ────────│
   │── ACK ────────►│               │◄── FIN ────────│
   │   conectado    │               │── ACK ────────►│  TIME_WAIT
```

Abrir custa uma ida e volta (RTT). Com TLS 1.3, mais uma. Entre São Paulo e Virgínia (~120 ms), são ~240 ms **antes** do primeiro byte do pedido. Daí a importância de reaproveitar conexões (*keep-alive*, pool) e de CDN.

## Confiabilidade

- **Número de sequência e ACK:** o que não é confirmado é reenviado.
- **Controle de fluxo:** o receptor diz quanto ainda cabe (janela).
- **Controle de congestionamento:** começa devagar e acelera (*slow start*); diminui ao perder pacotes. CUBIC e BBR são os algoritmos comuns.

## A armadilha principal: é um fluxo, não mensagens

Dois `send` podem chegar em um `recv`, e um `send` em vários. Você precisa **delimitar**: tamanho na frente ou separador.

```python run
import socket, struct

def enviar(sock, texto):
    dados = texto.encode()
    sock.sendall(struct.pack("!I", len(dados)) + dados)   # 4 bytes de tamanho + corpo

def ler_exato(sock, n):
    partes = b""
    while len(partes) < n:
        parte = sock.recv(n - len(partes))
        if not parte:
            raise ConnectionError("fechou no meio")
        partes += parte
    return partes

def receber(sock):
    tamanho, = struct.unpack("!I", ler_exato(sock, 4))
    return ler_exato(sock, tamanho).decode()

a, b = socket.socketpair()
a.sendall(b"um"); a.sendall(b"dois")
print(b.recv(100))               # => b'umdois'

enviar(a, "um"); enviar(a, "dois")
print(receber(b), receber(b))    # => um dois
```

## Diagnóstico

```bash
ss -tan state established        # conexões abertas
nc -vz db.interno 5432           # a porta responde?
curl -o /dev/null -s -w 'dns %{time_namelookup} tcp %{time_connect} tls %{time_appconnect} total %{time_total}\n' https://example.com
sudo tcpdump -ni any port 5432   # ver os pacotes
```

| Erro | Significa |
| --- | --- |
| *Connection refused* | a máquina respondeu; ninguém escuta na porta |
| *Connection timed out* | ninguém respondeu: firewall, rota, máquina fora |
| *Connection reset* | o outro lado cortou |
| *Broken pipe* | você escreveu depois que o outro fechou |

## Armadilhas

- **Sem timeout**, uma conexão morta espera para sempre. Defina o de conexão **e** o de leitura.
- **Keep-alive desalinhado:** se o load balancer mantém a conexão por 60 s e a aplicação fecha em 5 s, surgem erros 502 esporádicos. A aplicação deve esperar **mais** que o balanceador.
- **TIME_WAIT** aos milhares: falta reaproveitar conexões.

## Referências

- [RFC 9293: TCP](https://www.rfc-editor.org/rfc/rfc9293)
- [High Performance Browser Networking (gratuito)](https://hpbn.co/building-blocks-of-tcp/)
- [Beej's Guide to Network Programming](https://beej.us/guide/bgnet/)
