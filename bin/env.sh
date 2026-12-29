#!/usr/bin/env bash
# Общая подготовка .env для скриптов приложений.
set -euo pipefail

[[ $(id -un) == deploy ]] || { echo 'Запусти от deploy.' >&2; exit 1; }
cd /srv/fitness-tasty
exec 9<.
flock -n 9 || { echo 'Подготовка проекта уже выполняется.' >&2; exit 1; }
[[ -f .env && ! -L .env ]] || { echo 'Проверь .env после bash bin/install.sh.' >&2; exit 1; }

for domain in "$@"; do
  if [[ ${#domain} -gt 253 || ! $domain =~ ^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$ ]]; then
    echo 'Укажи домен без протокола, порта и пути.' >&2
    exit 1
  fi
done

# Добавляем только отсутствующие ключи, в том числе при повторной установке.
umask 077
temp=$(mktemp .env.XXXXXX)
trap 'rm -f "$temp"' EXIT
append_settings() {
  awk -F= '
    FILENAME == ".env" { print; existing[$1] = 1; next }
    !($1 in existing) { print }
  ' .env - > "$temp"
  mv "$temp" .env
  echo 'Проверь настройки в /srv/fitness-tasty/.env.'
}
