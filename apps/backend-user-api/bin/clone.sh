#!/usr/bin/env bash
# Запуск от deploy: bash clone.sh example.ru [адрес-репозитория]
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

[[ $(id -un) == deploy ]] || fail 'Запусти скрипт от пользователя deploy.'
if (( $# < 1 || $# > 2 )); then
  fail 'Использование: bash clone.sh example.ru [адрес-репозитория]'
fi

domain=$1
repository=${2:-https://github.com/xesx/fitness-tasty.git}
project=/srv/fitness-tasty
if [[ ! $domain =~ ^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$ ]] || (( ${#domain} > 253 )); then
  fail 'Укажи домен без https://, порта и пути, например example.ru.'
fi

[[ -d $project && -w $project ]] || fail 'Проверь каталог /srv/fitness-tasty после запуска install.sh.'
cd "$project"
exec 9<.
flock -n 9 || fail 'Подготовка проекта уже выполняется.'

if [[ -d .git ]]; then
  [[ $(git remote get-url origin) == "$repository" ]] || fail 'Адрес origin отличается. Проверь репозиторий.'
  echo 'Репозиторий уже склонирован. Сохраняю текущую версию.'
else
  git clone -- "$repository" .
fi

if [[ -e .env || -L .env ]]; then
  [[ -f .env && ! -L .env ]] || fail 'Проверь файл .env в каталоге проекта.'
  chmod 600 .env
  echo "Существующий $project/.env сохранён."
  exit 0
fi

[[ -f .env.example ]] || fail 'В корне репозитория отсутствует .env.example.'
umask 077
temp=$(mktemp .env.XXXXXX)
trap 'rm -f "$temp"' EXIT

# Сохраняем структуру шаблона и оставляем реквизиты внешних сервисов пустыми.
sed -E "1s@^#.*@# Настройки VPS. Заполни параметры внешней базы, почты и S3.@
  s@^(DATABASE_URL|SMTP_USER|SMTP_PASSWORD|S3_(PUBLIC|PRIVATE)_(ACCESS_KEY_ID|SECRET_ACCESS_KEY))=.*@\\1=''@
  s|^USER_API_PORT=.*|USER_API_PORT=3000|
  s|^USER_API_SWAGGER_ENABLED=.*|USER_API_SWAGGER_ENABLED=false|
  s@^(USER_API_LANDING_ORIGIN|USER_API_CORS_ORIGINS|VITE_LANDING_SITE_ORIGIN)=.*@\\1='https://$domain'@
  s|^VITE_LANDING_SITE_HOST=.*|VITE_LANDING_SITE_HOST='$domain'|
  s|^VITE_LANDING_USER_API_URL=.*|VITE_LANDING_USER_API_URL='https://app.$domain/api'|" .env.example > "$temp"

# Публикуем готовый файл без перезаписи, если .env появился во время подготовки.
ln "$temp" .env
echo "Проект готов. Проверь настройки в $project/.env через nano."
