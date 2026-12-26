# fitness-tasty

В этом монорепозитории находятся сайт Анны Алехиной с дневником питания, панель
администратора, пользовательский API и утилиты командной строки. Сайт и панель
администратора можно запустить независимо от API. Панель пока использует тестовые данные.

## Быстрый старт

Для локальной разработки рекомендуем Node.js 24 и pnpm 10 или новее. Если используете
Corepack, включите его командой `corepack enable`. Все команды ниже выполняются из корня
репозитория.

```bash
pnpm install
pnpm dev:landing
```

Откройте адрес, который выведет Vite. На главной странице доступен лендинг, по пути
`/diary/` — отдельный дневник питания. Публичные настройки сайта хранятся в
[apps/frontend-landing/.env](apps/frontend-landing/.env). Этот файл отслеживается Git.

Чтобы запустить панель администратора, выполните в отдельном терминале:

```bash
pnpm dev:admin
```

По адресу, который выведет второй процесс Vite, откройте сводку (`/`) или список
клиентов (`/clients`).

## Пользовательский API

Для API нужен запущенный PostgreSQL. Если в корне ещё нет `.env`, создайте его
из [примера](.env.example):

```bash
cp .env.example .env
```

Укажите в `DATABASE_URL` адрес локальной базы и учётные данные PostgreSQL. В примере
используется база `fitness_tasty`. Для запросов из браузера добавьте адрес фронтенда
в `USER_API_CORS_ORIGINS`. Если Vite выбрал другой порт, укажите фактический порт.
Несколько адресов разделяйте запятыми, например
`USER_API_CORS_ORIGINS='http://localhost:5173,http://localhost:5174'`.

```bash
pnpm prisma:migrate:deploy
pnpm dev:user-api
```

Первая команда применяет существующие миграции к базе из `DATABASE_URL`. Вторая
генерирует Prisma Client, собирает `@ft/prisma` и `@ft/repo`, затем запускает NestJS
с автоматическим перезапуском при изменении кода.

По умолчанию API слушает порт `3000`. Чтобы изменить его, задайте `PORT` в корневом
`.env`. Проверьте запущенный сервер из другого терминала:

```bash
curl -X POST http://localhost:3000/health
```

Ожидаемый ответ — `{"status":"ok"}`. Регистрация, вход, получение профиля и завершение
сессии описаны в [README пользовательского API](apps/backend-user-api/README.md).

## Командная строка и почта

Команда `pnpm cli` собирает CLI и его зависимости перед запуском. Для проверки
доступных команд и запуска без отправки почты выполните:

```bash
pnpm cli --help
pnpm cli test
```

Для отправки тестового письма заполните в корневом `.env` параметры подключения
`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` и параметры отправителя
`SMTP_FROM`, `SMTP_DOMAIN`. Подставьте адрес получателя в команду:

```bash
pnpm cli send-test-email recipient@example.com
```

## Структура проекта

Рабочая область pnpm включает `apps/*`, `packages/*`, `lib` и `repo`. У каждого пакета
свой `package.json`. Оба фронтенда используют React 19, TypeScript и Vite 8.
Пользовательский API и CLI построены на NestJS 11.

| Каталог                                         | Назначение                                                                    |
| ----------------------------------------------- | ----------------------------------------------------------------------------- |
| [apps/frontend-landing](apps/frontend-landing/) | Публичный сайт, дневник питания и юридические документы                       |
| [apps/frontend-admin](apps/frontend-admin/)     | Панель администратора на React Router и Tailwind CSS                          |
| [apps/backend-user-api](apps/backend-user-api/) | API пользователей и сессий с валидацией через Zod                             |
| [apps/backend-cli](apps/backend-cli/)           | Внутренние команды на Commander                                               |
| [lib](lib/)                                     | `@ft/lib` — чтение переменных окружения, отправка почты и обработка шаблонов  |
| [template](template/)                           | Liquid-шаблоны писем в HTML и обычном тексте                                  |
| [repo](repo/)                                   | `@ft/repo` — репозитории пользователей и аутентификации, поддержка транзакций |
| [packages/prisma](packages/prisma/)             | `@ft/prisma` — генерация клиента и подключение к PostgreSQL                   |
| [prisma](prisma/)                               | Общая схема базы данных и история миграций                                    |

Для клиентского приложения, API администратора, Telegram-бота и фоновых задач
подготовлены заготовки в `apps/frontend-patient`, `apps/backend-admin-api`, `apps/backend-bot`
и `apps/backend-cron`. В `packages/ui`, `packages/api-client` и `packages/types` предусмотрено
место для общих компонентов, HTTP-клиента и типов. Инструкции по созданию каждого
пакета находятся в его `README.md`.

## Работа с базой данных

Серверные приложения получают репозитории из `@ft/repo` через механизм внедрения
зависимостей NestJS. Репозитории используют общий `PrismaLibService` из `@ft/prisma`.
ESLint запрещает прямой импорт Prisma в приложениях.

Схема PostgreSQL разделена на [настройки клиента](prisma/schema.prisma),
[модели](prisma/models.prisma) и [перечисления](prisma/enums.prisma).
После изменения схемы укажите имя миграции вместо `change` и выполните на базе разработки:

```bash
pnpm prisma:migrate:dev --name change
pnpm prisma:build
```

Миграции из `prisma/migrations/` добавляйте в Git вместе с изменениями схемы.
Для просмотра данных запустите `pnpm --filter @ft/prisma studio`.

## Сборка и проверки

```bash
pnpm build          # собрать все пакеты, у которых есть скрипт build
pnpm lint           # проверить код с помощью ESLint
pnpm format:check   # проверить форматирование с помощью Prettier
pnpm format         # переформатировать файлы во всём репозитории
```

Чтобы выполнить команду для одного пакета, используйте `--filter`. Многоточие после
имени включает в сборку зависимости пакета из рабочей области.

```bash
pnpm --filter @ft/frontend-admin build
pnpm --filter @ft/frontend-admin preview
pnpm --filter @ft/backend-user-api... build
```

## Добавление приложения или пакета

1. Создайте каталог `apps/frontend-<роль>`, `apps/backend-<роль>` или `packages/<имя>`.
   Для второго приложения той же роли добавьте суффикс, например `frontend-landing-b2b`.
2. Добавьте `package.json` с именем вида `@ft/<имя-каталога>`. Новую директорию подхватит
   [pnpm-workspace.yaml](pnpm-workspace.yaml). Внутренние зависимости указывайте через
   `workspace:*`.
3. Для приложения с режимом разработки добавьте корневую команду `dev:<роль>` по образцу
   `dev:landing`. Общие правила [ESLint](eslint.config.js) уже охватывают
   `apps/frontend-*` и `apps/backend-*`.
4. Выполните `pnpm install`, затем проверьте сборку нового пакета и запустите `pnpm lint`.
