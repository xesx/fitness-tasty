#!/usr/bin/env bash
set -euo pipefail

[[ $# == 2 && $1 != "$2" ]] || { echo 'Укажи разные домены сайта и API.' >&2; exit 1; }
source bin/env.sh

append_settings <<EOF
VITE_LANDING_SITE_HOST='$1'
VITE_LANDING_SITE_ORIGIN='https://$1'
VITE_LANDING_CONTACT_EMAIL=''
VITE_LANDING_USER_API_URL='https://$2/api'
EOF
