#!/usr/bin/env bash
set -euo pipefail

[[ $# == 1 ]] || { echo 'Укажи домен для ссылок в письмах.' >&2; exit 1; }
source bin/env.sh

sed -nE "/^(SMTP_|S3_|DATABASE_URL=|USER_API_)/ {
  s/^(DATABASE_URL|SMTP_USER|SMTP_PASSWORD|S3_(PUBLIC|PRIVATE)_(ACCESS_KEY_ID|SECRET_ACCESS_KEY))=.*/\\1=''/
  s/^USER_API_PORT=.*/USER_API_PORT=3000/
  s/^USER_API_SWAGGER_ENABLED=.*/USER_API_SWAGGER_ENABLED=false/
  s@^(USER_API_LANDING_ORIGIN|USER_API_CORS_ORIGINS)=.*@\\1='https://$1'@
  p
}" .env.example | append_settings
