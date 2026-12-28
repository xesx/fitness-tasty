#!/usr/bin/env bash
set -euo pipefail

build_landing() {
  docker compose build landing
}

publish_landing() {
  docker compose up -d --no-deps landing
  curl -fsSI --retry 10 --retry-delay 1 --retry-all-errors --max-time 5 http://127.0.0.1:8080/
}

check_landing_https() {
  curl -fsSI --max-time 10 "https://$domain/"
  echo "Лендинг доступен на https://$domain"
}

if [[ ${BASH_SOURCE[0]} == "$0" ]]; then
  source "$(dirname "$0")/deploy-common.sh"
  prepare_deploy landing
  build_landing
  publish_landing
  apply_caddy
  check_landing_https
fi
