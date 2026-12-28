#!/usr/bin/env bash
set -euo pipefail

source "$(dirname "$0")/deploy-common.sh"
source scripts/deploy-api.sh
source scripts/deploy-landing.sh

prepare_deploy all
build_api
build_landing
publish_api
publish_landing
apply_caddy
check_api_https
check_landing_https
