# @ft/prisma

Пакет с Prisma Client для единой PostgreSQL-базы, которую используют
все бэкенды (`backend-api`/`backend-admin-api`, `backend-bot`,
`backend-cli`, `backend-cron`) — вместо того чтобы каждый бэкенд
описывал свою копию схемы.

Файлы схемы лежат в корне репозитория, в `/prisma` —
не внутри этого пакета, — чтобы она была общей точкой входа, не
привязанной к конкретному пакету. Этот пакет только генерирует из неё
Prisma Client для пакета репозиториев `@ft/repo` и предоставляет
его через NestJS-модуль `PrismaLibModule`.

## Структура

- `/prisma/schema.prisma` — generator и datasource.
- `/prisma/enums.prisma` — перечисления типов.
- `/prisma/models.prisma` — модели таблиц и их связи.
- `/prisma/migrations` (в корне репозитория) — история миграций,
  коммитится в git.
- `prisma.config.ts` — конфиг Prisma CLI: указывает на схему/миграции
  в корневом `/prisma` и подтягивает `DATABASE_URL` из корневого
  `.env` (не из `.env` внутри этого пакета — такого файла нет).
- `generated/prisma/` — сгенерированный Prisma Client, не коммитится
  (см. `.gitignore` в корне репозитория).
- `src/prisma.lib.module.ts` — глобальный NestJS-модуль.
- `src/prisma.lib.service.ts` — общий Prisma Client с подключением к БД при
  запуске приложения и отключением при завершении его работы.

## Команды

Из этого пакета (`packages/prisma`) или через
`--filter @ft/prisma` из корня:

```bash
pnpm generate        # сгенерировать Prisma Client в generated/prisma и собрать пакет
pnpm migrate:dev      # создать и применить миграцию локально
pnpm migrate:deploy   # применить существующие миграции (CI/прод)
pnpm studio           # открыть Prisma Studio
```

`DATABASE_URL` берётся из `.env` в корне репозитория — скопируйте
корневой `.env.example` в `.env` и подставьте реальную строку
подключения для локальной разработки.

## Использование в бэкендах

Для доступа к базе в бэкендах добавьте зависимость на пакет репозиториев:

```bash
pnpm --filter <backend-package> add @ft/repo --workspace
```

Бэкенды подключают нужные модули репозиториев через NestJS.
Подробности описаны в [repo/README.md](../../repo/README.md).

```ts
import { Module } from '@nestjs/common'
import { UserRepoModule } from '@ft/repo'

@Module({
  imports: [UserRepoModule],
})
export class AppModule {}
```
