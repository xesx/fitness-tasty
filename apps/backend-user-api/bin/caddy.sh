#!/usr/bin/env bash
# Запуск с Mac из корня проекта: ssh ft2 'bash -s' < apps/backend-user-api/bin/caddy.sh
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

[[ $EUID == 0 ]] || fail 'Для изменения /etc/caddy/Caddyfile запусти скрипт от root.'
[[ $(systemctl show caddy -p User --value) == caddy ]] || fail 'Проверь пользователя службы Caddy.'
systemctl is-active --quiet caddy || fail 'Сначала запусти службу Caddy.'

cd /etc/caddy
exec 9<.
flock -n 9 || fail 'Настройка Caddy уже выполняется.'
[[ -f Caddyfile && ! -L Caddyfile ]] || fail 'Проверь файл /etc/caddy/Caddyfile.'

# Читаем публичные адреса от deploy. Значения из .env не исполняются как команды Bash.
hosts=$(runuser -u deploy -- python3 -I - <<'PY'
import re
import sys
from pathlib import Path

path = Path("/srv/fitness-tasty/.env")
if not path.is_file() or path.is_symlink():
    sys.exit("Проверь корневой .env после запуска clone.sh.")

settings = {}
for line in path.read_text(encoding="utf-8").splitlines():
    key, _, value = line.partition("=")
    key = key.strip()
    if key not in ("VITE_LANDING_SITE_HOST", "VITE_LANDING_USER_API_URL"):
        continue
    if key in settings:
        sys.exit(f"Укажи {key} в .env ровно один раз.")

    value = value.strip()
    if value.startswith(("'", '"')) and value.endswith(value[0]):
        value = value[1:-1]
    settings[key] = value

host = settings.get("VITE_LANDING_SITE_HOST", "")
if len(host) > 253 or not re.fullmatch(r"(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}", host):
    sys.exit("Укажи домен без протокола, порта и пути в VITE_LANDING_SITE_HOST.")

url = settings.get("VITE_LANDING_USER_API_URL")
if url == "/api":
    print(host, host)
elif url == f"https://app.{host}/api" and len(host) <= 249:
    print(host, "app." + host)
else:
    sys.exit(f"Укажи VITE_LANDING_USER_API_URL='https://app.{host}/api' или '/api'.")
PY
)

read -r domain api_domain <<< "$hosts"
getent ahosts "$api_domain" >/dev/null || fail "Проверь DNS для $api_domain."

health() {
  curl -fsS --max-time 5 -X POST "$@" | grep -Eq '"status"[[:space:]]*:[[:space:]]*"ok"'
}

health http://127.0.0.1:3000/api/health || fail 'Сначала проверь API через deploy.sh.'

candidate=$(mktemp /etc/caddy/Caddyfile.XXXXXX)
trap 'rm -f "$candidate"' EXIT
if [[ $api_domain == "$domain" ]]; then
  cat > "$candidate" <<EOF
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
  # Лендинг обслуживает другой VPS. На этом сервере выпускаем сертификат только для API.
  cat > "$candidate" <<EOF
$api_domain {
    request_body {
        max_size 2097152
    }
    reverse_proxy 127.0.0.1:3000
}
EOF
fi

chmod 644 "$candidate"
runuser -u caddy -- caddy validate --adapter caddyfile --config "$candidate"
if ! cmp -s "$candidate" Caddyfile; then
  backup=$(mktemp /etc/caddy/Caddyfile.bak.XXXXXX)
  cp -p Caddyfile "$backup"
  echo "Резервная копия: $backup"
  mv "$candidate" Caddyfile

  if ! systemctl reload caddy; then
    cp -p "$backup" Caddyfile
    fail 'Не удалось применить конфигурацию. Восстановлен предыдущий Caddyfile.'
  fi
fi

echo "Проверяю HTTPS для $api_domain. Первый выпуск сертификата может занять несколько минут."
for attempt in {1..30}; do
  if health --resolve "$api_domain:443:127.0.0.1" "https://$api_domain/api/health" 2>/dev/null; then
    echo "API доступен по HTTPS на VPS: https://$api_domain/api/health"
    exit 0
  fi
  sleep 3
done

fail 'HTTPS пока не отвечает. Проверь DNS, порты 80 и 443 и journalctl -u caddy -n 80 --no-pager.'
