#!/usr/bin/env bash
# Общая подготовка для скриптов деплоя приложений.
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

[[ $(id -un) == deploy ]] || fail 'Запусти скрипт от пользователя deploy.'
cd /srv/fitness-tasty
exec 9<.
flock -n 9 || fail 'Подготовка проекта или деплой уже выполняется.'

[[ -f .env && ! -L .env && -r .env ]] || fail 'Проверь корневой .env.'
[[ -f compose.yaml ]] ||
  fail 'Проверь наличие compose.yaml в репозитории на VPS.'

docker --context rootless info --format '{{json .SecurityOptions}}' | grep -q rootless ||
  fail 'Проверь Docker командой systemctl --user status docker.'

compose() {
  docker --context rootless compose --env-file .env -f compose.yaml "$@"
}
