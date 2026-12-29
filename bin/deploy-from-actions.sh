#!/usr/bin/env bash
# GitHub Actions передаёт этот скрипт по SSH до обновления клона на VPS.
set -euo pipefail

case ${1:-} in
  user-api) app=backend-user-api ;;
  landing) app=frontend-landing ;;
  *) echo 'Укажи user-api или landing.' >&2; exit 1 ;;
esac

commit=${2:-}
[[ $(id -un) == deploy && $commit =~ ^[0-9a-f]{40}$ ]] || exit 1
cd /srv/fitness-tasty
exec 9<.
flock -n 9 || { echo 'Подготовка проекта или деплой уже выполняется.' >&2; exit 1; }

[[ $(git branch --show-current) == main && -z $(git status --porcelain) ]] || {
  echo 'Проверь ветку main и локальные изменения на VPS.' >&2
  exit 1
}

export GIT_TERMINAL_PROMPT=0
git fetch origin refs/heads/main
if [[ $(git rev-parse FETCH_HEAD) != "$commit" ]]; then
  echo 'Ветка main обновилась. Запусти новый деплой.' >&2
  exit 1
fi

git merge --ff-only "$commit"
[[ $(git rev-parse HEAD) == "$commit" ]] || { echo 'Проверь историю main на VPS.' >&2; exit 1; }
exec bash "apps/$app/bin/deploy.sh"
