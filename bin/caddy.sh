#!/usr/bin/env bash
# Общие функции для настройки HTTPS из корня проекта на VPS.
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

[[ $# == 1 && ${#1} -le 253 && $1 =~ ^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$ ]] ||
  fail 'Укажи домен в нижнем регистре без протокола, порта и пути.'
domain=$1
getent ahosts "$domain" >/dev/null || fail "Проверь DNS для $domain."

apply_site() {
  local site=$1
  local backup
  candidate=$(mktemp /etc/caddy/Caddyfile.XXXXXX)
  trap 'rm -f "$candidate"' EXIT
  # Заменяем только блок выбранного приложения и сохраняем остальные сайты.
  awk -v site="$site" '
    $0 == "# BEGIN fitness-tasty " site { skip = 1; next }
    $0 == "# END fitness-tasty " site { skip = 0; next }
    !skip { print }
    END { if (skip) exit 1 }
  ' Caddyfile > "$candidate" || fail 'Проверь границы блока в Caddyfile.'
  if grep -Fqx "$domain {" "$candidate"; then
    fail "Домен $domain уже настроен в другом блоке Caddyfile."
  fi
  echo "# BEGIN fitness-tasty $site" >> "$candidate"
  cat >> "$candidate"
  echo "# END fitness-tasty $site" >> "$candidate"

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
  rm -f "$candidate"
  trap - EXIT
}

check_https() {
  local path=$1
  echo "Проверяю HTTPS для $domain. Первый выпуск сертификата может занять несколько минут."
  for attempt in {1..30}; do
    if health --resolve "$domain:443:127.0.0.1" "https://$domain$path" 2>/dev/null; then
      echo "Доступен адрес https://$domain$path"
      return 0
    fi
    sleep 3
  done

  fail 'HTTPS пока не отвечает. Проверь DNS, порты 80 и 443 и journalctl -u caddy -n 80 --no-pager.'
}
