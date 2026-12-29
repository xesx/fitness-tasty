#!/usr/bin/env bash
set -euo pipefail

target=${1:?Укажи приложение}
missing=()
for name in SSH_HOST SSH_KEY SSH_KNOWN_HOSTS; do
  if [[ -z "${!name:-}" ]]; then
    missing+=("$name")
  fi
done
if (( ${#missing[@]} )); then
  echo "::error::Settings → Environments → $target-production. Пустые значения: ${missing[*]}"
  exit 1
fi

umask 077
ssh_dir=$(mktemp -d)
trap 'rm -rf "$ssh_dir"' EXIT
printf '%s\n' "$SSH_KEY" > "$ssh_dir/key"
printf '%s\n' "$SSH_KNOWN_HOSTS" > "$ssh_dir/known_hosts"
unset SSH_KEY SSH_KNOWN_HOSTS

ssh -o BatchMode=yes -o ConnectTimeout=15 -o IdentitiesOnly=yes \
  -o StrictHostKeyChecking=yes -o "UserKnownHostsFile=$ssh_dir/known_hosts" \
  -i "$ssh_dir/key" -p "$SSH_PORT" -l deploy -- "$SSH_HOST" \
  "bash -s -- '$target' '$GITHUB_SHA'" < bin/deploy-from-actions.sh
