#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
source /etc/os-release
if [[ $EUID != 0 || $ID != ubuntu || ${VERSION_ID%%.*} -lt 26 || $(uname -m) != x86_64 ]]; then
  echo 'Требуется root на Ubuntu 26+ x86_64.' >&2
  exit 1
fi

ssh_port=${SSH_PORT:-${SSH_CONNECTION##* }}
if [[ ! $ssh_port =~ ^[1-9][0-9]{0,4}$ ]] || (( ssh_port > 65535 || ssh_port == 3000 || ssh_port == 8080 )); then
  echo 'Укажи порт SSH через SSH_PORT. Порты 3000 и 8080 заняты приложениями.' >&2
  exit 1
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y curl ca-certificates ufw gnupg nano docker.io docker-compose-v2
systemctl enable --now docker
docker compose version
ufw allow "$ssh_port/tcp"
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
cd "$work"
if ! command -v caddy >/dev/null; then
  repo=https://dl.cloudsmith.io/public/caddy/stable
  curl -fsSL "$repo/gpg.key" -o caddy.key
  gpg --dearmor -o caddy.gpg caddy.key
  curl -fsSL "$repo/debian.deb.txt" -o caddy.list
  install -m 644 caddy.gpg /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  install -m 644 caddy.list /etc/apt/sources.list.d/caddy-stable.list
  apt-get update
  apt-get install -y caddy
fi

mkdir -p /etc/systemd/system/caddy.service.d
cat > /etc/systemd/system/caddy.service.d/user.conf <<'EOF'
[Service]
User=root
Group=root
EOF
systemctl daemon-reload
systemctl enable caddy
systemctl restart caddy

cd - >/dev/null

if [[ ! -e .env ]]; then
  install -m 600 .env.example "$work/env"
  sed -i -E "s|^DATABASE_URL=.*|DATABASE_URL=''|
    s|^USER_API_PORT=.*|USER_API_PORT=3000|
    s|^USER_API_SWAGGER_ENABLED=.*|USER_API_SWAGGER_ENABLED=false|
    s|^VITE_LANDING_USER_API_URL=.*|VITE_LANDING_USER_API_URL='/api'|
    s@^(USER_API_LANDING_ORIGIN|USER_API_CORS_ORIGINS|VITE_LANDING_SITE_HOST|VITE_LANDING_SITE_ORIGIN)=.*@\1=''@" "$work/env"
  mv "$work/env" .env
fi

echo 'Заполни .env и запусти bash scripts/deploy.sh'
