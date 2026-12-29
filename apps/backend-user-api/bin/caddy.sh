#!/usr/bin/env bash
set -euo pipefail

source bin/caddy.sh

health() {
  curl -fsS --max-time 5 -X POST "$@" | grep -Eq '"status"[[:space:]]*:[[:space:]]*"ok"'
}

health http://127.0.0.1:3000/api/health || fail 'Сначала проверь API через deploy.sh.'

apply_site backend-user-api <<EOF
$domain {
    request_body {
        max_size 2097152
    }
    reverse_proxy 127.0.0.1:3000
}
EOF

check_https /api/health
