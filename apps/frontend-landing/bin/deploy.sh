#!/usr/bin/env bash
# Запуск на VPS: bash apps/frontend-landing/bin/deploy.sh
set -euo pipefail

source bin/deploy.sh

compose config --format json | python3 -c '
import json
import sys
import re

args = json.load(sys.stdin)["services"]["landing"]["build"]["args"]
missing = [key for key, value in args.items() if not value]
if missing:
    sys.exit("Заполни в .env: " + ", ".join(missing))

host = args["VITE_LANDING_SITE_HOST"]
if args["VITE_LANDING_SITE_ORIGIN"] != f"https://{host}":
    sys.exit("Проверь VITE_LANDING_SITE_ORIGIN и VITE_LANDING_SITE_HOST.")

if not re.fullmatch(r"https://[a-z0-9.-]+/api", args["VITE_LANDING_USER_API_URL"]):
    sys.exit("Укажи полный HTTPS-адрес с путём /api в VITE_LANDING_USER_API_URL.")
'

compose up -d --build --no-deps landing

for attempt in {1..30}; do
  if curl -fsS --max-time 3 http://127.0.0.1:8080/ -o /dev/null 2>/dev/null; then
    echo 'Лендинг доступен на http://127.0.0.1:8080/'
    exit 0
  fi
  sleep 2
done

compose ps -a landing
fail 'Проверь журнал из /srv/fitness-tasty: docker compose logs --tail 80 landing'
