# Лендинг Анны Алехиной

Локальный запуск из корня репозитория.

```sh
pnpm dev:landing
```

Сборка.

```sh
pnpm --filter @fitness-tasty/frontend-landing build
```

Сборка записывает содержимое лендинга в `dist/index.html` и создаёт `dist/robots.txt`.
На опубликованном сайте текст доступен сразу при загрузке HTML. JavaScript подключает
меню и окна записи.

Форматы услуг, тексты и ссылки находятся в `src/content.ts`. Запись открывает Telegram
или MAX по действующим контактам специалиста.

## Обновление на сервере

Замените `https://example.com` на публичный адрес нового лендинга. Сборка использует
`LANDING_ORIGIN` для канонического адреса главной страницы и файла `sitemap.xml`.

```sh
export LANDING_ORIGIN=https://example.com
cd /opt/fitness-tasty &&
git pull --ff-only &&
docker build --build-arg LANDING_ORIGIN -f apps/frontend-landing/Dockerfile -t fitness-tasty-landing:latest . &&
docker stop landing-web &&
docker rm landing-web &&
docker run -d --name landing-web --restart unless-stopped \
  --network landing-net fitness-tasty-landing:latest
```

После публикации проверьте, что главная страница, `/robots.txt` и `/sitemap.xml` возвращают
HTTP 200. Добавьте карту сайта в Google Search Console и Яндекс Вебмастер и отправьте
главную страницу на переобход.
