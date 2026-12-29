# Установка backend-user-api на VPS

Выполни [подготовку VPS](../../INSTALL.md), если сервер чистый. Для домена API
`app.annaalekhina.ru` направь DNS на этот VPS. Подготовь внешнюю PostgreSQL с доступом
с IP сервера, учётную запись SMTP и доступ к публичному и приватному бакетам S3.

Все команды выполняй на VPS из корня проекта `/srv/fitness-tasty`.
Начни в оболочке `deploy` из шага 3 общей инструкции. Если ты уже в корне
проекта под root, выполни `su deploy`. Замени `app.annaalekhina.ru` на домен API, а `annaalekhina.ru` на домен для ссылок в письмах.

## 1. Настрой окружение API

```bash
bash apps/backend-user-api/bin/env.sh annaalekhina.ru
nano .env
```

Скрипт берёт настройки API и внешних сервисов из корневого `.env.example`.
Заполни пустые поля и проверь параметры.

- В `DATABASE_URL` укажи строку подключения PostgreSQL с параметрами TLS провайдера.
- В `SMTP_USER` и `SMTP_PASSWORD` укажи данные для отправки писем. Проверь остальные `SMTP_*`.
- Для `S3_PUBLIC_*` и `S3_PRIVATE_*` заполни `ACCESS_KEY_ID` и `SECRET_ACCESS_KEY`.
  Сверь имена бакетов, регионы и адреса.
- В `USER_API_LANDING_ORIGIN` укажи базовый адрес для ссылок в письмах.
  В `USER_API_CORS_ORIGINS` перечисли разрешённые источники через запятую.
  По умолчанию скрипт задаёт обоим параметрам `https://annaalekhina.ru` для домена из команды.
  Чтобы разрешить основной домен и все его поддомены по HTTPS, укажи
  `USER_API_CORS_ORIGINS='https://annaalekhina.ru,https://*.annaalekhina.ru'`.
- Проверь `USER_API_SWAGGER_ENABLED=false`. Compose задаёт `USER_API_PORT=3000`.

## 2. Примени миграции и запусти API

Перед запуском сверь адрес целевой базы в `.env`. Для первого запуска нужны права
на создание таблиц. Скрипт собирает образы, применяет ожидающие миграции Prisma,
затем пересоздаёт контейнер API и проверяет его доступность.

```bash
bash apps/backend-user-api/bin/deploy.sh
curl -i -X POST http://127.0.0.1:3000/api/health
```

Ожидается HTTP 200 и `{"status":"ok"}`. При ошибке миграции проверь вывод скрипта,
доступ к PostgreSQL и права пользователя базы. Посмотри последние сообщения API командой ниже.

```bash
tail -n 80 logs/api/current
```

### Журналы API

Compose подключает каталог хоста `/srv/fitness-tasty/logs/api` к контейнеру API.
`svlogd` записывает stdout и stderr в `current`. При достижении 20 МиБ он переименовывает
файл в архив с именем, начинающимся с `@`, и открывает новый `current`. Хранится до
четырёх архивов и один текущий файл. Журналы сохраняются при пересоздании контейнера.

Для просмотра новых записей с хоста выполни команду ниже. `tail -F` продолжит чтение
после ротации.

```bash
tail -F logs/api/current
```

Для удаления старых записей под пользователем `deploy` выбери нужные файлы `@` из
`ls -lh logs/api/` и удали их командой `rm`. Оставь на месте открытый файл `current`
и служебные файлы `config` и `lock`.

## 3. Включи HTTPS

Дождись обновления DNS. Выйди из оболочки `deploy` командой `exit`. Ты вернёшься в корень проекта под `root`.
Caddy проксирует запросы к API на `127.0.0.1:3000`, сохраняя путь `/api`.

```bash
bash apps/backend-user-api/bin/caddy.sh app.annaalekhina.ru
curl -i -X POST https://app.annaalekhina.ru/api/health
curl -i -X OPTIONS https://app.annaalekhina.ru/api/health \
  -H 'Origin: https://annaalekhina.ru' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,authorization'
```

Проверь статус `ok` в ответе POST и `Access-Control-Allow-Origin: https://annaalekhina.ru`
в ответе OPTIONS.

## Обновление

Выполняй команды из корня проекта под `deploy`. Для перехода из оболочки root
выполни `su deploy`.

Для новой версии выполни команду ниже. При изменении только `.env` повтори шаг 2.
Во время пересоздания контейнера возможен короткий перерыв в работе API.

```bash
git pull --ff-only && bash apps/backend-user-api/bin/deploy.sh
```
