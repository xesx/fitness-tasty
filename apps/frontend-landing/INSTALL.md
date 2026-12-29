# Установка frontend-landing на VPS

Выполни [подготовку VPS](../../INSTALL.md), если сервер чистый. Направь DNS домена
сайта на этот VPS. Все команды выполняй на VPS из корня проекта `/srv/fitness-tasty`.
Начни в оболочке `deploy` из шага 3 общей инструкции. Если ты уже в корне
проекта под root, выполни `su deploy`. Замени `annaalekhina.ru` на домен сайта и `app.annaalekhina.ru` на публичный домен API.

## 1. Задай параметры сборки

Передай первым аргументом домен сайта, вторым — домен API. В обоих случаях
указывай только имя хоста. Скрипт добавит протокол и путь к API.

```bash
bash apps/frontend-landing/bin/env.sh annaalekhina.ru app.annaalekhina.ru
nano .env
```

Заполни контактный адрес и проверь все четыре значения. Они видны в браузере.

```dotenv
VITE_LANDING_SITE_HOST='annaalekhina.ru'
VITE_LANDING_SITE_ORIGIN='https://annaalekhina.ru'
VITE_LANDING_CONTACT_EMAIL='contact@annaalekhina.ru'
VITE_LANDING_USER_API_URL='https://app.annaalekhina.ru/api'
```

## 2. Собери и запусти сайт

```bash
bash apps/frontend-landing/bin/deploy.sh
curl -I http://127.0.0.1:8080/
```

Скрипт собирает статику через Vite в Docker и запускает контейнер `landing` с Nginx.
Ожидается HTTP 200. При ошибке проверь журнал.

```bash
docker compose logs --tail 80 landing
```

## 3. Включи HTTPS

Дождись обновления DNS. Выйди из оболочки `deploy` командой `exit`. Ты вернёшься в корень проекта под `root`.
Caddy направит запросы к сайту на `127.0.0.1:8080`.

```bash
bash apps/frontend-landing/bin/caddy.sh annaalekhina.ru
curl -I https://annaalekhina.ru/
curl -I https://annaalekhina.ru/privacy/
```

Оба запроса должны вернуть HTTP 200. Открой сайт в браузере и проверь на вкладке
Network, что запросы к API уходят на `https://app.annaalekhina.ru/api/`. Для запросов
из браузера добавь `https://annaalekhina.ru` в список разрешённых источников API.

## Обновление

Выполняй команды из корня проекта под `deploy`. Для перехода из оболочки root
выполни `su deploy`.

Vite подставляет значения при сборке. После правок в `.env` повтори шаг 2.
Для обновления кода и пересборки выполни следующую команду.

```bash
git pull --ff-only && bash apps/frontend-landing/bin/deploy.sh
```
