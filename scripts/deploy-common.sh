#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

prepare_deploy() {
  local target=$1
  if [[ $EUID != 0 || ! -f .env ]]; then
    echo 'Запусти скрипт от root после настройки .env.' >&2
    exit 1
  fi

  exec 9>/run/fitness-tasty-deploy.lock
  flock -n 9 || { echo 'Деплой уже выполняется.' >&2; exit 1; }

  local hosts
  hosts=$(docker run --rm -i --network none --mount "type=bind,src=$PWD/.env,dst=/repo/.env,readonly" \
    -w /repo node:24-bookworm-slim node - "$target" <<'JS'
const { parseEnv } = require('node:util')
const { readFileSync } = require('node:fs')
const env = parseEnv(readFileSync('.env', 'utf8'))
const host = env.VITE_LANDING_SITE_HOST

if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/.test(host ?? '')) {
  throw new Error('Проверь VITE_LANDING_SITE_HOST в .env')
}

const apiUrl = env.VITE_LANDING_USER_API_URL ?? '/api'
if (apiUrl !== '/api' && apiUrl !== `https://app.${host}/api`) {
  throw new Error(`Проверь VITE_LANDING_USER_API_URL: ожидается https://app.${host}/api или /api`)
}

const target = process.argv[2]
const expected = {}

if (target !== 'landing') {
  if (!URL.canParse(env.DATABASE_URL)) {
    throw new Error('Проверь DATABASE_URL в .env')
  }

  const database = new URL(env.DATABASE_URL)

  if (['localhost', '127.0.0.1', '[::1]'].includes(database.hostname)) {
    throw new Error('Укажи адрес внешней базы в DATABASE_URL')
  }

  Object.assign(expected, {
    USER_API_PORT: '3000',
    USER_API_LANDING_ORIGIN: `https://${host}`,
    USER_API_CORS_ORIGINS: `https://${host}`,
    USER_API_SWAGGER_ENABLED: 'false',
  })
}

if (target !== 'api') {
  Object.assign(expected, {
    VITE_LANDING_SITE_ORIGIN: `https://${host}`,
  })
}

for (const [key, value] of Object.entries(expected)) {
  if (env[key] !== value) {
    throw new Error(`В .env укажи ${key}=${value}`)
  }
}

console.log(host, apiUrl === '/api' ? host : `app.${host}`)
JS
  )

  read -r domain api_domain <<< "$hosts"
  config=/etc/caddy/Caddyfile
  work=$(mktemp -d)
  trap 'rm -rf "$work"' EXIT
  if [[ $api_domain == "$domain" ]]; then
    cat > "$work/Caddyfile" <<EOF
$domain {
    @api path /api /api/*
    handle @api {
        request_body {
            max_size 2097152
        }
        reverse_proxy 127.0.0.1:3000
    }

    handle {
        reverse_proxy 127.0.0.1:8080
    }
}
EOF
  else
    cat > "$work/Caddyfile" <<EOF
$domain {
    reverse_proxy 127.0.0.1:8080
}

$api_domain {
    request_body {
        max_size 2097152
    }
    reverse_proxy 127.0.0.1:3000
}
EOF
  fi

  caddy validate --config "$work/Caddyfile"
}

check_health() {
  curl -fsS --retry 15 --retry-delay 2 --retry-all-errors --max-time 5 \
    -X POST "$1/api/health" | grep -q '"status":"ok"'
}

apply_caddy() {
  if cmp -s "$work/Caddyfile" "$config"; then
    return
  fi

  if [[ ! -e $config.original ]]; then
    cp -p "$config" "$config.original"
  fi
  cp -p "$config" "$work/previous"
  install -m 644 "$work/Caddyfile" "$config"
  if ! systemctl reload caddy; then
    cp -p "$work/previous" "$config"
    return 1
  fi
}
