# Лендинг Анны Алехиной

Локальный запуск из корня репозитория.

```sh
cp -n .env.example .env
pnpm dev:landing
```

Сборка.

```sh
pnpm --filter @ft/frontend-landing build
```

Сборка создаёт статические файлы в `dist/`. Лендинг и демо дневника работают в браузере.

Компонент `Diary` из `src/diary/Diary.tsx` можно встроить в страницу или поместить в
нативный `<dialog>`. На лендинге `LandingDiary` передаёт обоим экземплярам одну ленту из
`useDiaryEntries`. Страница `/diary/` открывает самостоятельное демо со своей лентой.

Форматы услуг, тексты и ссылки находятся в `src/content.ts`. Запись открывает Telegram
или MAX по действующим контактам специалиста.

Домен (`VITE_LANDING_SITE_HOST`) и контактный email (`VITE_LANDING_CONTACT_EMAIL`) для сайта и юридических
страниц задаются в корневом `.env`. Адрес с `https://` формируется из домена.
После изменения конфигурации пересоберите лендинг.

## Личный кабинет

Для входа и регистрации запустите `pnpm dev:user-api` из корня. По умолчанию при разработке
лендинг обращается к `http://localhost:3000`. Добавьте адрес лендинга в `USER_API_CORS_ORIGINS`
в корневом `.env` и перезапустите API.

В сборке по умолчанию используется путь `/api`. Настройте проксирование с удалением префикса
`/api` или задайте `VITE_LANDING_USER_API_URL` в корневом `.env` перед сборкой.
Для отдельного домена API разрешите адрес лендинга в настройках CORS.

Для подтверждения почты опубликуйте страницу `/confirm-email/` из сборки вместе с лендингом.
Задайте её базовый адрес в `USER_API_LANDING_ORIGIN` на сервере API. Например, при локальном
запуске подойдёт `http://localhost:5173`. Страница сама отправляет одноразовый токен в API.
Если письмо потерялось или срок ссылки истёк, откройте личный кабинет и нажмите
«Отправить письмо повторно».

## Обновление на сервере

Контейнер Nginx раздаёт статические файлы из `dist/`.

```sh
cd /opt/fitness-tasty &&
git pull --ff-only &&
docker build -f apps/frontend-landing/Dockerfile -t fitness-tasty-landing:latest . &&
docker stop landing-web &&
docker rm landing-web &&
docker run -d --name landing-web --restart unless-stopped \
  --network landing-net fitness-tasty-landing:latest
```
