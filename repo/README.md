# @fitness-tasty/repositories

Общие репозитории для backend-приложений. Репозитории работают через Prisma Client,
который передаётся при создании экземпляра.

## Сборка

Из корня монорепозитория:

```bash
pnpm --filter @fitness-tasty/repositories... build
```

## UserRepository

- `create(data)` — создание пользователя.
- `findById(id)` и `findByEmail(email)` — поиск пользователя, возвращают `null`, если запись не найдена.
- `findMany(options)` — список пользователей с фильтрацией, сортировкой и пагинацией.
- `update(id, data)` — изменение пользователя.
- `delete(id)` — удаление пользователя.

Пример использования:

```ts
import { createPrismaClient } from '@fitness-tasty/prisma'
import { UserRepository } from '@fitness-tasty/repositories'

const databaseUrl = process.env.DATABASE_URL
if (!databaseUrl) throw new Error('DATABASE_URL is required')

const prisma = createPrismaClient(databaseUrl)
const users = new UserRepository(prisma)

const user = await users.findByEmail('user@example.com')
```

Для операций внутри транзакции можно передать транзакционный клиент Prisma
в конструктор `UserRepository`.
