#!/usr/bin/env bash
# Первый запуск на чистом VPS: bash bin/install.sh /путь/к/ключу.pub
set -euo pipefail

fail() {
  echo "$1" >&2
  exit 1
}

source /etc/os-release
if [[ $EUID != 0 || $ID != ubuntu || ${VERSION_ID%%.*} -lt 26 || $(uname -m) != x86_64 ]]; then
  fail 'Требуется root на Ubuntu 26.04+ x86_64.'
fi

user=deploy
home=/home/deploy
project=/srv/fitness-tasty
[[ $PWD == "$project" && -d .git && -f .env.example ]] ||
  fail "Запусти bash bin/install.sh из корня клона в $project."
if [[ -L .env || ( -e .env && ! -f .env ) ]]; then
  fail 'Проверь файл .env в корне проекта.'
fi
ssh_connection=${SSH_CONNECTION:-}
ssh_port=${SSH_PORT:-${ssh_connection##* }}
if [[ ! $ssh_port =~ ^[1-9][0-9]{0,4}$ ]] || (( ssh_port > 65535 || ssh_port == 3000 || ssh_port == 8080 )); then
  fail 'Проверь SSH_PORT. Порты 3000 и 8080 зарезервированы для приложений.'
fi

if (( $# > 1 )); then
  fail 'Использование: bash bin/install.sh [публичный-ключ.pub]'
fi

key_file=${1:-}
if [[ -n $key_file ]]; then
  [[ -f $key_file && -r $key_file ]] || fail 'Проверь путь к публичному ключу.'
  public_key=$(<"$key_file")
  if [[ ! $public_key =~ ^(ssh-|ecdsa-|sk-) || $public_key == *$'\n'* ]]; then
    fail 'Укажи один публичный ключ OpenSSH.'
  fi
fi

# После остановки системного Docker файл сокета может остаться на диске.
if systemctl is-active --quiet docker.service; then
  containers=$(docker -H unix:///var/run/docker.sock ps -aq)
  [[ -z $containers ]] || fail 'Системный Docker уже содержит контейнеры. Установщик рассчитан на чистый VPS.'
fi

if id "$user" >/dev/null 2>&1; then
  (( $(id -u "$user") >= 1000 )) || fail 'Проверь UID пользователя deploy.'
  [[ $(getent passwd "$user" | cut -d: -f6) == "$home" ]] || fail 'Проверь домашний каталог deploy.'
  if id -nG "$user" | grep -qwE 'sudo|docker'; then
    fail 'У deploy есть привилегированная группа sudo или docker. Проверь права пользователя.'
  fi
fi

export DEBIAN_FRONTEND=noninteractive
apt-get update
apt-get install -y ca-certificates curl git gnupg nano python3 openssh-client ufw util-linux \
  uidmap dbus-user-session slirp4netns
if [[ -n $key_file ]]; then
  ssh-keygen -l -f - <<< "$public_key" >/dev/null || fail 'Некорректный публичный ключ SSH.'
fi

# Открываем текущий порт SSH до включения файрвола.
ufw allow "$ssh_port/tcp"
ufw allow 80/tcp
ufw allow 443/tcp
ufw --force enable

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
install -d -m 755 /etc/apt/keyrings
if ! command -v dockerd-rootless-setuptool.sh >/dev/null; then
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o "$work/docker.asc"
  install -m 644 "$work/docker.asc" /etc/apt/keyrings/docker.asc
  cat > /etc/apt/sources.list.d/docker.sources <<EOF
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $VERSION_CODENAME
Components: stable
Architectures: amd64
Signed-By: /etc/apt/keyrings/docker.asc
EOF
fi

if ! command -v caddy >/dev/null; then
  repo=https://dl.cloudsmith.io/public/caddy/stable
  curl -fsSL "$repo/gpg.key" -o "$work/caddy.key"
  gpg --dearmor -o "$work/caddy.gpg" "$work/caddy.key"
  curl -fsSL "$repo/debian.deb.txt" -o "$work/caddy.list"
  install -m 644 "$work/caddy.gpg" /usr/share/keyrings/caddy-stable-archive-keyring.gpg
  install -m 644 "$work/caddy.list" /etc/apt/sources.list.d/caddy-stable.list
fi

apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-ce-rootless-extras \
  docker-buildx-plugin docker-compose-plugin caddy

if ! id "$user" >/dev/null 2>&1; then
  useradd --create-home --user-group --shell /bin/bash "$user"
fi

# Передаём первый клон вместе с историей Git пользователю rootless Docker.
if [[ $(stat -c %u "$project") == 0 ]]; then
  chown -Rh "$user:$user" "$project"
fi

[[ $(stat -c %u "$project") == "$(id -u "$user")" ]] || fail "Проверь владельца $project."
chmod 750 "$project"
# На выделенном VPS нужен только пользовательский Docker.
systemctl disable --now docker.socket docker.service
loginctl enable-linger "$user"
uid=$(id -u "$user")
systemctl start "user@$uid.service"

as_deploy() {
  runuser -u "$user" -- env -i HOME="$home" USER="$user" LOGNAME="$user" \
    PATH=/usr/local/bin:/usr/bin:/bin XDG_RUNTIME_DIR="/run/user/$uid" \
    DBUS_SESSION_BUS_ADDRESS="unix:path=/run/user/$uid/bus" "$@"
}

cd "$home"
if [[ -n $key_file ]]; then
  as_deploy bash -eu -s -- "$public_key" <<'SSH'
umask 077
mkdir -p .ssh
chmod 700 .ssh
touch .ssh/authorized_keys
chmod 600 .ssh/authorized_keys
if ! grep -Fxq "$1" .ssh/authorized_keys; then
  printf '%s\n' "$1" >> .ssh/authorized_keys
fi
SSH
fi

if [[ ! -f $home/.config/systemd/user/docker.service ]]; then
  as_deploy dockerd-rootless-setuptool.sh install
fi

as_deploy systemctl --user enable --now docker
as_deploy docker context use rootless
as_deploy docker info --format '{{json .SecurityOptions}}' | grep -q rootless ||
  fail 'Проверь запуск Docker в режиме rootless.'
as_deploy docker compose version
systemctl enable --now caddy
[[ $(systemctl show caddy -p User --value) == caddy ]] || fail 'Проверь пользователя службы Caddy.'
caddy version
ufw status

cd "$project"
as_deploy bash -eu -c '
  umask 077
  if [[ ! -e .env ]]; then
    touch .env
  fi
  chmod 600 .env
  git status --short --branch
'

echo "Сервер готов. Каталог проекта: $project. Для работы с проектом выполни su deploy."
