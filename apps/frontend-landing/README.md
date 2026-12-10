# Лендинг Анны Алехиной

Локальный запуск из корня репозитория.

```sh
pnpm dev:landing
```

Сборка.

```sh
pnpm --filter @fitness-tasty/frontend-landing build
```

Форматы услуг, тексты и ссылки находятся в `src/content.ts`. Когда стоимость будет
подтверждена, добавьте поле `price` в карточку услуги. Запись открывает Telegram
или MAX по действующим контактам специалиста.


Обновление на сервере
```sh
cd /opt/fitness-tasty &&
git pull --ff-only &&
docker build -f apps/frontend-landing/Dockerfile -t fitness-tasty-landing:latest . &&
docker stop landing-web &&
docker rm landing-web &&
docker run -d --name landing-web --restart unless-stopped \
  --network landing-net fitness-tasty-landing:latest
```