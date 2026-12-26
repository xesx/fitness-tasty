# @ft/prisma

В каталоге `prisma/` находятся общая схема PostgreSQL, миграции и код пакета
`@ft/prisma`. Пакет генерирует Prisma Client для `@ft/repo` и предоставляет
его через NestJS-модуль `PrismaLibModule`.

## Структура

- `schema.prisma` — настройки генератора и источника данных.
- `enums.prisma` — перечисления типов.
- `models.prisma` — модели таблиц и их связи.
- `migrations/` — история миграций, хранится в Git.
- `prisma.config.ts` — настройки Prisma CLI и загрузка `DATABASE_URL` из корневого `.env`.
- `generated/prisma/` — сгенерированный Prisma Client, исключён из Git.
- `src/prisma.lib.module.ts` — глобальный NestJS-модуль.
- `src/prisma.lib.service.ts` — общий Prisma Client с подключением к БД при
  запуске приложения и отключением при завершении его работы.

## Команды

Из этого пакета (`prisma`) или через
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
Подробности описаны в [repo/README.md](../repo/README.md).

```ts
import { Module } from '@nestjs/common'
import { UserRepoModule } from '@ft/repo'

@Module({
  imports: [UserRepoModule],
})
export class AppModule {}
```
