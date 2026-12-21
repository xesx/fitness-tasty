# @fitness-tasty/backend-user-api

NestJS API для пользовательского приложения. Данные пользователей и сессий хранятся в PostgreSQL.

## Локальный запуск

Скопируйте корневой `.env.example` в `.env` и укажите `DATABASE_URL`. Из корня репозитория:

```bash
pnpm install
pnpm prisma:migrate:deploy
pnpm dev:user-api
```

Сервер по умолчанию слушает порт `3000`. Другой порт можно задать переменной `PORT`.

## Аутентификация

| Метод и путь          | Запрос                                  | Ответ                          |
| --------------------- | --------------------------------------- | ------------------------------ |
| `POST /auth/register` | JSON с `email`, `firstName`, `password` | `201`, профиль и токен         |
| `POST /auth/login`    | JSON с `email`, `password`              | `200`, профиль и новый токен   |
| `GET /auth/me`        | Bearer-токен                            | `200`, профиль                 |
| `POST /auth/logout`   | Bearer-токен                            | `204`, текущая сессия отозвана |

Регистрация и вход возвращают `{ user: { id, email, firstName }, token, expiresAt }`.
Передавайте токен в заголовке `Authorization: Bearer <token>`. Сессия действует 7 дней.
Новый пароль должен содержать от 15 до 128 символов. Email очищается от пробелов по краям
и приводится к нижнему регистру.

API возвращает `400` при ошибке валидации, `401` при неверных данных для входа или
недействительной сессии, `409` при занятом email и `429` при превышении лимита
запросов. Для входа пользователей с ранее созданными профилями потребуется отдельно установить пароль.

## Тестовые маршруты

```bash
curl -X POST http://localhost:3000/health
curl -X POST http://localhost:3000/echo \
  -H 'Content-Type: application/json' \
  -d '{"message":"Привет"}'
```

`/health` возвращает `{"status":"ok"}`, а `/echo` возвращает полученные данные в поле `data`.

Оба маршрута возвращают HTTP 200.

## Сборка и запуск

```bash
pnpm --filter @fitness-tasty/backend-user-api... build
pnpm --filter @fitness-tasty/backend-user-api start
```
