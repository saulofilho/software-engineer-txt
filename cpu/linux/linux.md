# Linux para desenvolvedores

O sistema da maioria dos servidores e de todo contêiner. O necessário para se achar em uma máquina e descobrir o que está errado.

![Linux](_assets/linux.jpg)

## Pastas

| Caminho | Contém |
| --- | --- |
| `/etc` | configuração |
| `/var/log` | logs |
| `/home`, `/root` | arquivos dos usuários |
| `/usr/bin`, `/usr/local/bin` | programas |
| `/tmp` | temporários, apagados ao reiniciar |
| `/proc`, `/sys` | estado do kernel, em forma de arquivos |

## Permissões

```text
-rwxr-x---  1 app web  /srv/app/run.sh
 │  │  └ outros: nada
 │  └ grupo web: ler e executar
 └ dono app: ler, escrever, executar
```

Cada letra vale um número: r=4, w=2, x=1. Somando: `rwxr-x---` é `750`.

```python run
def simbolico(octal):
    return "".join(
        "".join(letra if int(d) & bit else "-" for letra, bit in (("r", 4), ("w", 2), ("x", 1)))
        for d in octal
    )

print(simbolico("750"))  # => rwxr-x---
print(simbolico("644"))  # => rw-r--r--
```

Em **pasta**, `x` significa poder entrar. `chmod 777` resolve o sintoma e abre um buraco: descubra quem deveria ser o dono e use `chown`.

## Processos e sinais

| Sinal | Efeito |
| --- | --- |
| `SIGTERM` (15) | "termine, por favor": o programa pode se despedir |
| `SIGKILL` (9) | morte imediata, sem limpeza |
| `SIGHUP` (1) | em muitos serviços, recarregar a configuração |
| `SIGINT` (2) | Ctrl+C |

Tente sempre `kill PID` antes de `kill -9 PID`.

## O servidor está lento: por onde começar

```bash
uptime                      # carga: compare com o número de núcleos (nproc)
free -h                     # olhe "available", não "free"
df -h && df -i              # espaço e inodes: os dois podem acabar
top                         # quem está usando CPU e memória
ss -tlnp                    # quem escuta em cada porta
journalctl -u app --since "10 min ago" -p err
dmesg -T | grep -i oom      # o kernel matou alguém por falta de memória?
```

| Sintoma | Suspeito |
| --- | --- |
| Carga alta, CPU baixa | processos esperando disco (`iostat -x 1`) |
| Disco cheio, `du` não acha | arquivo apagado ainda aberto: `lsof +L1` |
| "Too many open files" | limite: `ulimit -n` |
| "Address already in use" | `ss -tlnp \| grep :3000` |

## Serviço com systemd

```ini
# /etc/systemd/system/app.service
[Unit]
Description=API
After=network-online.target
Wants=network-online.target

[Service]
User=app
WorkingDirectory=/srv/app
EnvironmentFile=/etc/app.env
ExecStart=/srv/app/bin/server
Restart=on-failure
RestartSec=2
NoNewPrivileges=true
ProtectSystem=full

[Install]
WantedBy=multi-user.target
```

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now app
systemctl status app
```

## Contêiner é Linux

Não é uma máquina virtual: é um **processo comum** com visão limitada. *Namespaces* limitam o que ele vê; *cgroups*, o que ele gasta. O kernel é o mesmo da máquina.

## SSH

```text
# ~/.ssh/config
Host prod
  HostName 203.0.113.10
  User deploy
  IdentityFile ~/.ssh/id_ed25519
```

Gere chaves com `ssh-keygen -t ed25519`. No servidor: `PasswordAuthentication no`, `PermitRootLogin no`. Teste em **outra** sessão antes de fechar a atual.

## Continue

[Bash](../../bash/bash.md) · [TCP](../tcp/tcp.md) · [NGINX](../nginx/nginx.md) · [DNS](../server/dns.md)

## Referências

- [Linux Journey](https://linuxjourney.com/)
- [Páginas de manual](https://man7.org/linux/man-pages/)
- [Linux performance (Brendan Gregg)](https://www.brendangregg.com/linuxperf.html)
