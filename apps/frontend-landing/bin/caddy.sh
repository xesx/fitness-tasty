#!/usr/bin/env bash
set -euo pipefail

source bin/caddy.sh

health() {
  curl -fsS --max-time 5 "$@" -o /dev/null
}

health http://127.0.0.1:8080/ || fail 'Сначала проверь сайт через deploy.sh.'

apply_site frontend-landing <<EOF
$domain {
    reverse_proxy 127.0.0.1:8080
}
EOF

check_https /
