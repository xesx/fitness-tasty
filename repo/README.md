# @ft/repo

Общие репозитории для backend-приложений. Каждый репозиторий расположен в
собственной директории и экспортируется через NestJS-модуль. Все репозитории
получают общий `PrismaLibService` через DI.

## Модели репозиториев

В каждом файле `*.repo.ts` перечисли модели в локальном типе `Client`. Например, в `AuthRepo`:

```ts
import type { RepoTrx } from '@ft/repo'

type Client = Pick<RepoTrx, 'userPassword' | 'userAuthSession' | '$queryRaw'>
```

Используй этот тип для внедрённого клиента и параметра `trx`. TypeScript проверяет прямые
обращения к моделям. При ревью проверь, что каждая модель закреплена только за одним
репозиторием и что запросы по связям остаются в пределах его моделей.

## Сборка

Из корня монорепозитория:

```bash
pnpm --filter @ft/repo... build
```

## UserRepo

Работает только с таблицей `users`.

- `create({ username, firstName, gender, phone })` — создание пользователя.
- `findById({ id })` — поиск по идентификатору.
- `findByUsername({ username })` — поиск по логину в нижнем регистре.
- `findByEmail({ email })` — точный поиск по адресу. Передай `ignoreCase: true` для поиска без учёта регистра.
- `update({ id, email, gender })` — изменение пользователя.

Пример подключения в NestJS-приложении:

```ts
import { Injectable, Module } from '@nestjs/common'
import { UserRepo, UserRepoModule } from '@ft/repo'

@Injectable()
class UserService {
  constructor(private readonly users: UserRepo) {}

  async findByEmail(email: string) {
    return await this.users.findByEmail({ email })
  }
}

@Module({ imports: [UserRepoModule], providers: [UserService] })
export class AppModule {}
```

## UserAttributeRepo

Подключается через `UserAttributeRepoModule`. Ключ атрибута уникален для каждого пользователя.

Допустимые ключи перечислены в `UserAttributeKey`. Для `not_comfirmed_email` значение по умолчанию
равно `null`. Для `agree_to_proc_personal_data` и `agree_to_receive_promo` оно равно `false`.

- `findByKey({ userId, key })` — возвращает сохранённый атрибут или `null`.
- `findAllByUserId({ userId })` — возвращает все сохранённые атрибуты пользователя.
- `upsert({ userId, key, value })` — при первой записи создаёт атрибут, затем обновляет его.
  Принимает адрес для `not_comfirmed_email` и логические значения для согласий.
- `findUniqueByKeyAndValue({ key, value })` — возвращает единственную подходящую запись.
  Если совпадений нет или их несколько, возвращает `null`.
- `delete({ userId, key })` — удаляет атрибут и возвращает удалённую запись.

При регистрации API создаёт профиль, резервирует адрес и проверяет его в `users` в одной транзакции.
Если адрес занят, сервис откатывает транзакцию. Согласия записываются через `upsert`.
При формировании ответа `UserService` дополняет список отсутствующими атрибутами
со стандартными значениями и `updatedAt: null`.

## AuthRepo

Подключается через `AuthRepoModule`. Работает с таблицами `user_passwords` и `user_auth_sessions`.

- `createPassword({ userId, passwordHash })` — сохранение хеша пароля.
- `findPasswordHash({ userId })` — поиск хеша пароля.
- `createSession({ userId, tokenHash, expiresAt })` — создание сессии.
- `findSessionByTokenHash({ tokenHash })` — поиск сессии по хешу токена.
- `lockPassword({ userId, trx })` возвращает хеш и удерживает блокировку чтения до конца транзакции входа.
- `updatePassword({ userId, passwordHash })` заменяет хеш пароля.
- `deleteAllSessions({ userId })` отзывает все сессии пользователя.
- `deleteSessions({ tokenHash })` — удаление сессии по хешу токена.
- `deleteSessions({ userId, expiresAtLte })` — удаление сессий пользователя, срок которых истёк к указанной дате включительно.

## UserConfirmationRepo

Подключается через `UserConfirmationRepoModule`. В таблице `user_confirmations` хранится
одна запись на пару `userId` и `type`. Для подтверждения почты используй `UserConfirmationType.email`,
для восстановления пароля — `UserConfirmationType.password_reset`.

- `upsert({ userId, type, tokenHash, expiresAt })` создаёт подтверждение или заменяет токен и срок действия для указанного типа.
- `delete({ type, tokenHash, expiresAtGt })` удаляет и возвращает запись, если тип и хеш совпадают, а срок действия истекает позже указанной даты. Если совпадений нет, возвращает `null`.

## RepoTransaction

Подключается через `RepoTransactionModule`. Метод `run(operation)` передаёт
транзакционный клиент в callback. Методы репозиториев принимают необязательный
параметр `trx` в объекте аргументов.

```ts
await transaction.run(async (trx) => {
  const user = await userRepo.create({ username, email, firstName, trx })
  await authRepo.createPassword({ userId: user.id, passwordHash, trx })
})
```
