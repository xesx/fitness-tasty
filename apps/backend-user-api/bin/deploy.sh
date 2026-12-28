#!/usr/bin/env bash
# Запуск на VPS: bash /srv/fitness-tasty/apps/backend-user-api/bin/deploy.sh
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

[[ $(id -un) == deploy ]] || fail 'Запусти скрипт от пользователя deploy.'
cd /srv/fitness-tasty
exec 9<.
flock -n 9 || fail 'Подготовка проекта или деплой уже выполняется.'

[[ -f .env && ! -L .env && -r .env ]] || fail 'Подготовь корневой .env через clone.sh.'
[[ -f compose.yaml && -f apps/backend-user-api/Dockerfile ]] ||
  fail 'Проверь наличие compose.yaml и Dockerfile API в репозитории на VPS.'

docker --context rootless info --format '{{json .SecurityOptions}}' | grep -q rootless ||
  fail 'Проверь Docker командой systemctl --user status docker.'

compose() {
  docker --context rootless compose --env-file .env -f compose.yaml --profile migration "$@"
}

# Проверяем значения после разбора Compose, не выводя секреты в журнал.
unset DATABASE_URL
compose config --format json | python3 -c '
import json
import sys
from urllib.parse import urlsplit

services = json.load(sys.stdin)["services"]
env = services["api"]["environment"]
required = ["DATABASE_URL", "SMTP_USER", "SMTP_PASSWORD", "USER_API_LANDING_ORIGIN", "USER_API_CORS_ORIGINS"]
for scope in ("PUBLIC", "PRIVATE"):
    required.extend([f"S3_{scope}_ACCESS_KEY_ID", f"S3_{scope}_SECRET_ACCESS_KEY"])

missing = [key for key in required if not env.get(key)]
if missing:
    sys.exit("Заполни в .env: " + ", ".join(missing))

if services["migrate"]["environment"]["DATABASE_URL"] != env["DATABASE_URL"]:
    sys.exit("Проверь DATABASE_URL для API и миграций.")

try:
    db = urlsplit(env["DATABASE_URL"])
    if db.scheme not in ("postgres", "postgresql") or not db.hostname or db.hostname in ("localhost", "127.0.0.1", "::1"):
        sys.exit("Укажи адрес внешней PostgreSQL в DATABASE_URL.")
except ValueError:
    sys.exit("Проверь формат DATABASE_URL.")

if env.get("USER_API_SWAGGER_ENABLED") != "false":
    sys.exit("Укажи USER_API_SWAGGER_ENABLED=false в .env.")
'

compose build api migrate
compose run --rm --no-deps migrate
compose up -d --no-deps --force-recreate api

url=http://127.0.0.1:3000/api/health
for attempt in {1..30}; do
  if curl -fsS --max-time 3 -X POST "$url" 2>/dev/null | grep -Eq '"status"[[:space:]]*:[[:space:]]*"ok"'; then
    echo "API запущен. POST $url вернул статус ok."
    exit 0
  fi
  sleep 2
done

compose ps -a api
fail 'API не ответил. Проверь журнал из /srv/fitness-tasty: docker compose logs --tail 80 api'
