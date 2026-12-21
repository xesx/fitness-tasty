# @fitness-tasty/backend-user-api

NestJS API для пользовательского приложения. Все API-маршруты используют метод `POST`.

## Локальный запуск

Из корня репозитория:

```bash
pnpm dev:user-api
```

Сервер по умолчанию слушает порт `3000`. Другой порт можно задать переменной `PORT`.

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
pnpm --filter @fitness-tasty/backend-user-api build
pnpm --filter @fitness-tasty/backend-user-api start
```
