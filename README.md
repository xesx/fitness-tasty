# fitness-tasty

Монорепозиторий проекта: несколько фронтендов на React и несколько бэкенд-сервисов
(в перспективе на NestJS и др.).

## Структура

```
fitness-tasty/
├── apps/
│   ├── frontend-landing/   React + Vite + TypeScript — публичный лендинг
│   ├── frontend-admin/     React + Vite + TypeScript — приложение администратора (заготовка)
│   ├── frontend-patient/   React + Vite + TypeScript — приложение клиента (заготовка)
│   ├── backend-user-api/   NestJS — API пользовательского приложения
│   ├── backend-admin-api/  NestJS — API администратора (заготовка)
│   ├── backend-bot/        Telegram-бот(ы) (заготовка)
│   ├── backend-cli/        внутренние CLI-утилиты
│   └── backend-cron/       плановые/фоновые задачи (заготовка)
├── packages/
│   ├── ui/                 общая React UI-библиотека для frontend-* (заготовка)
│   ├── api-client/         типизированный клиент backend-api для всех потребителей (заготовка)
│   ├── prisma/             общий клиент PostgreSQL
│   └── types/               общие типы/DTO между backend-api и его клиентами (заготовка)
├── lib/                   @ft/lib — отправка писем и рендеринг шаблонов
├── repo/                  общие репозитории для backend-приложений
├── template/              Liquid-шаблоны писем
├── pnpm-workspace.yaml
├── eslint.config.js  общий конфиг ESLint для приложений и пакетов
├── .prettierrc.json  общий конфиг Prettier
└── package.json      корневой манифест workspace
```

Приложений одной роли может быть несколько (например, ещё один лендинг под другой
бренд) — в этом случае используйте суффикс, например `frontend-landing-b2b`,
`backend-bot-admin`. Пакеты, помеченные «заготовка», ещё не заскаффолжены —
у них есть только `package.json`/`README.md`, резервирующие место в workspace;
инструкция по наполнению — в README.md соответствующего пакета.

Каждое приложение в `apps/*`, каждый пакет в `packages/*` и пакет `repo` — самостоятельный
pnpm-пакет со своим `package.json`, зависимостями и скриптами сборки. Общие
инструменты разработки (ESLint, Prettier, TypeScript) настраиваются в корне и
переиспользуются во всех пакетах. Код, общий для нескольких `apps/frontend-*`
или для `backend-api` и его клиентов, должен переезжать в `packages/*`.
Общие репозитории для работы с БД находятся в `repo/`. Бэкенды подключают
модули репозиториев и получают сами репозитории через NestJS DI. Общий
`PrismaLibService` из `packages/prisma` управляет подключением к PostgreSQL.

## Пакетный менеджер

Используется **pnpm workspaces**. Причины:

- content-addressable store экономит место на диске и ускоряет установку
  зависимостей по сравнению с npm/yarn classic;
- строгий (non-hoisted) `node_modules` не даёт пакетам случайно использовать
  чужие транзитивные зависимости — важно, когда во фронтенд- и бэкенд-пакетах
  будут разные (и местами конфликтующие) зависимости;
- нативная поддержка workspace-фильтров (`pnpm --filter <pkg> ...`) удобна для
  монорепы с несколькими приложениями.

## Требования

- Node.js 22+
- pnpm 10+ (`corepack enable` или `npm i -g pnpm`)

## Установка и запуск

```bash
pnpm install        # установить зависимости всех пакетов
pnpm dev:landing    # запустить apps/frontend-landing в dev-режиме
pnpm dev:user-api   # запустить apps/backend-user-api в dev-режиме
pnpm cli --help     # список команд backend-cli
pnpm build          # собрать все пакеты
pnpm lint           # проверить весь монорепозиторий ESLint'ом
pnpm format         # отформатировать код Prettier'ом
```

Для работы с конкретным приложением (в т.ч. с ещё не заскаффолженным)
используйте `--filter`:

```bash
pnpm --filter @ft/frontend-admin dev
```

## Prisma

```bash
pnpm prisma:build                     # сгенерировать и собрать Prisma Client
pnpm prisma:migrate:dev --name change  # создать и применить миграцию локально
pnpm prisma:migrate:deploy            # применить существующие миграции
```

## Добавление нового приложения или пакета

`pnpm-workspace.yaml` включает `apps/*`, `packages/*`, `lib` и `repo`. Новые приложения и пакеты
автоматически станут частью монорепы при создании директории с `package.json`
внутри `apps/` или `packages/`.

- Новый фронтенд: `apps/frontend-<роль>` (например, `frontend-admin`), см.
  README.md внутри существующей заготовки для команды скаффолда через
  `pnpm create vite`.
- Новый бэкенд-сервис (API/бот/CLI/крон): `apps/backend-<роль>`, см. README.md
  внутри существующей заготовки.
- Общий код для нескольких приложений: `packages/<имя>`.

При добавлении нового `apps/backend-*` не забудьте расширить
`eslint.config.js` в корне отдельным блоком `files` для `apps/backend-*/**/*.ts`
(Node-глобалы вместо browser, без `react-hooks`/`react-refresh`).
