# NGINX

Servidor web, proxy reverso, load balancer e cache. Usa poucos processos com *event loop*, e por isso atende milhares de conexões com pouca memória.

![NGINX](_assets/nginx.jpg)

## Papéis

- **Arquivos estáticos:** entrega direta do disco.
- **Proxy reverso:** recebe da internet e repassa à aplicação. Protege a aplicação de clientes lentos.
- **Load balancer:** divide entre instâncias.
- **TLS, compressão, cache e limite de taxa.**

## Configuração comentada

```nginx
upstream app {
    least_conn;
    server 10.0.0.11:3000 max_fails=3 fail_timeout=10s;
    server 10.0.0.12:3000 max_fails=3 fail_timeout=10s;
    keepalive 32;                          # reaproveita conexões com a aplicação
}

limit_req_zone $binary_remote_addr zone=login:10m rate=5r/m;

server {
    listen 80;
    server_name loja.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    http2 on;
    server_name loja.example.com;

    ssl_certificate     /etc/letsencrypt/live/loja.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/loja.example.com/privkey.pem;
    add_header Strict-Transport-Security "max-age=31536000" always;

    root /srv/app/public;
    client_max_body_size 10m;

    location /assets/ {                    # nomes com hash: podem ficar em cache por um ano
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location = /login {
        limit_req zone=login burst=5 nodelay;
        proxy_pass http://app;
        include proxy_params;
    }

    location / {
        try_files $uri @app;
    }

    location @app {
        proxy_pass http://app;
        proxy_http_version 1.1;
        proxy_set_header Connection "";
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 3s;
        proxy_read_timeout 30s;
    }
}
```

```bash
sudo nginx -t && sudo systemctl reload nginx    # testa antes; recarrega sem derrubar conexões
```

## Qual `location` vence?

1. `=` exato
2. `^~` prefixo que dispensa regex
3. `~` e `~*` regex, na ordem do arquivo
4. o prefixo **mais longo**

## Erros comuns

| Código | Causa provável |
| --- | --- |
| 502 Bad Gateway | aplicação fora do ar, ou fechou a conexão |
| 504 Gateway Timeout | aplicação lenta demais |
| 413 | corpo maior que `client_max_body_size` |
| 499 (só no log) | o cliente desistiu antes |
| 403 em arquivo | falta permissão em alguma pasta do caminho |

## Armadilhas

- **A barra no `proxy_pass`:** com `location /api/`, `http://app` mantém `/api/x`, e `http://app/` envia `/x`.
- **`add_header` não acumula:** um `location` que declara um descarta os herdados. No bloco `/assets/` acima, o HSTS precisa ser repetido se você quiser que ele apareça ali.
- **`if` dentro de `location`** tem comportamento surpreendente. Prefira `map` e `try_files`.
- **`X-Forwarded-For`** pode ser forjado pelo cliente. Só confie no que o seu proxy acrescentou.

## Alternativas

**Caddy** (HTTPS automático), **Traefik** (descobre contêineres), **HAProxy** (balanceamento puro), **Envoy** (service mesh).

## Referências

- [NGINX: documentação](https://nginx.org/en/docs/)
- [Mozilla SSL Configuration Generator](https://ssl-config.mozilla.org/)
- [Load balancer](../../iac-Infrastructure-as-code/load-balancer/load-balancer.md)
