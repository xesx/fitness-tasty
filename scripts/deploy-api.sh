#!/usr/bin/env bash
set -euo pipefail

build_api() {
  docker compose build api migrate
}

publish_api() {
  docker compose run --rm --no-deps migrate
  docker compose up -d --no-deps api
  check_health http://127.0.0.1:3000
}

check_api_https() {
  check_health "https://$api_domain"
  echo "API доступен на https://$api_domain/api/health"
}

if [[ ${BASH_SOURCE[0]} == "$0" ]]; then
  source "$(dirname "$0")/deploy-common.sh"
  prepare_deploy api
  build_api
  publish_api
  apply_caddy
  check_api_https
fi
