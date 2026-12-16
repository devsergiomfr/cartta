#!/usr/bin/env bash
set -euo pipefail
cd -- "$(dirname -- "$0")"
command -v docker >/dev/null || { echo "Instale Docker Engine e Docker Compose v2 primeiro."; exit 1; }
docker compose version >/dev/null || { echo "Docker Compose v2 necessário."; exit 1; }
docker info >/dev/null 2>&1 || { echo "Docker indisponível ou sem permissão. Verifique o serviço ou execute sudo bash deploy.sh."; exit 1; }
valid_host() { [[ "$1" =~ ^[a-zA-Z0-9]([a-zA-Z0-9.-]*[a-zA-Z0-9])?$ && "$1" == *.* && "$1" != *..* ]]; }
if [[ ! -f .env ]]; then
  read -r -p "Domínio do Cartta (ex: mail.seudominio.com.br): " domain
  valid_host "$domain" || { echo "Informe somente um domínio, sem https:// ou barra."; exit 1; }
  read -r -p "Servidor IMAP [us165-cp.valueserver.com.br]: " imap
  imap=${imap:-us165-cp.valueserver.com.br}
  read -r -p "Servidor SMTP [$imap]: " smtp
  smtp=${smtp:-$imap}
  valid_host "$imap" && valid_host "$smtp" || { echo "Servidor de e-mail inválido."; exit 1; }
  echo "1) Caddy com HTTPS automático (portas 80/443 livres)"
  echo "2) Já tenho proxy HTTPS na VPS (Cartta em 127.0.0.1:3077)"
  read -r -p "Modo [1]: " choice
  choice=${choice:-1}
  [[ "$choice" == 1 || "$choice" == 2 ]] || { echo "Modo inválido."; exit 1; }
  mode=caddy
  if [[ "$choice" == 2 ]]; then mode=proxy; fi
  if [[ "$mode" == caddy ]] && command -v ss >/dev/null && [[ -n "$(ss -H -ltn '( sport = :80 or sport = :443 )')" ]]; then
    echo "Porta 80 ou 443 ocupada. Execute novamente e escolha o modo 2."; exit 1
  fi
  echo "Para piloto privado, informe os e-mails autorizados, separados por vírgula."
  echo "Digite todos somente se quiser permitir qualquer conta do servidor de e-mail autorizado."
  read -r -p "E-mails permitidos: " allowed
  if [[ "$allowed" == todos ]]; then allowed=""; elif [[ ! "$allowed" =~ ^[a-zA-Z0-9._%+@,-]+$ || "$allowed" != *@* ]]; then echo "Informe e-mails separados por vírgula, sem espaços."; exit 1; fi
  umask 077
  ( set -o noclobber; printf 'CARTTA_DOMAIN=%s\nMAIL_ALLOWED_HOSTS=%s,%s\nDEFAULT_IMAP_HOST=%s\nDEFAULT_SMTP_HOST=%s\nCARTTA_SESSION_KEY=\nCARTTA_PROXY_MODE=%s\nCARTTA_BIND_PORT=3077\nCARTTA_ALLOWED_EMAILS=%s\n' "$domain" "$imap" "$smtp" "$imap" "$smtp" "$mode" "$allowed" > .env )
  echo "Configuração criada em .env."
else
  echo "Usando .env existente, sem sobrescrever."
fi
mode="$(sed -n 's/^CARTTA_PROXY_MODE=//p' .env | tail -n 1 | tr -d '\r')"
mode=${mode:-caddy}
domain="$(sed -n 's/^CARTTA_DOMAIN=//p' .env | tail -n 1 | tr -d '\r')"
valid_host "$domain" || { echo "Revise CARTTA_DOMAIN em .env."; exit 1; }
if [[ "$mode" == proxy ]]; then
  compose=(docker compose -f compose.yaml -f compose.proxy.yaml)
  services=(cartta)
elif [[ "$mode" == caddy ]]; then
  compose=(docker compose -f compose.yaml)
  services=()
else
  echo "CARTTA_PROXY_MODE deve ser caddy ou proxy."; exit 1
fi
"${compose[@]}" config --quiet
"${compose[@]}" up -d --build --wait "${services[@]}"
"${compose[@]}" ps
echo "Cartta iniciado. Endereço: https://$domain"
if [[ "$mode" == proxy ]]; then
  port="$(sed -n 's/^CARTTA_BIND_PORT=//p' .env | tail -n 1 | tr -d '\r')"
  echo "Configure seu proxy HTTPS para 127.0.0.1:${port:-3077}, preservando Host e X-Forwarded-Proto."
  echo "Se o proxy estiver em outro container, configure uma rede Docker compartilhada em vez de usar localhost do container."
else
  echo "Aponte o DNS para a VPS, libere 80/443 e confira o certificado HTTPS."
fi
