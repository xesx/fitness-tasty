# @ft/repo

Общие репозитории для backend-приложений. Каждый репозиторий расположен в
собственной директории и экспортируется через NestJS-модуль. Все репозитории
получают общий `PrismaLibService` через DI.

## Сборка

Из корня монорепозитория:

```bash
pnpm --filter @ft/repo... build
```

## UserRepo

- `create({ data })` — создание пользователя.
- `isEmailRegistered({ email })` — проверка занятости email.
- `createIfEmailAvailable({ data, trx })` — создаёт профиль с пустым `email` и резервирует адрес в атрибуте `not_comfirmed_email` внутри транзакции. При конфликте вызывающий код должен откатить транзакцию.
- `findById({ id })` и `findByEmail({ email })` — поиск пользователя, возвращают `null`, если запись не найдена.
- `findMany({ options })` — список пользователей с фильтрацией, сортировкой и пагинацией.
- `update({ id, data })` — изменение пользователя.
- `delete({ id })` — удаление пользователя.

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

- `findByKey({ userId, key })` — возвращает атрибут с сохранённым или стандартным значением.
- `findAllByUserId({ userId })` — возвращает все допустимые атрибуты за один запрос.
- `upsert({ userId, key, value })` — при первой записи создаёт атрибут, затем обновляет его.
  Принимает адрес для `not_comfirmed_email` и логические значения для согласий.

При регистрации пользовательский API записывает переданные согласия через `upsert`.
Методы чтения возвращают значения по умолчанию для отсутствующих строк.
До первой записи оба метода чтения возвращают `updatedAt: null`.

## AuthRepo

Подключается через `AuthRepoModule`. Отвечает за хранение учётных данных
пользователя и его сессий.

- `createPassword({ userId, passwordHash })` — сохранение хеша пароля.
- `findPasswordHash({ userId })` — поиск хеша пароля.
- `createSession({ userId, session })` — создание сессии.
- `deleteExpiredSessions({ userId })` — удаление истёкших сессий пользователя.
- `findActiveSession({ tokenHash })` — поиск действующей сессии.
- `deleteSession({ tokenHash })` — удаление сессии.

## RepoTransaction

Подключается через `RepoTransactionModule`. Метод `run(operation)` передаёт
транзакционный клиент в callback. Методы репозиториев принимают необязательный
параметр `trx` в объекте аргументов.

```ts
await transaction.run(async (trx) => {
  const user = await userRepo.create({ data: { email, firstName }, trx })
  await authRepo.createPassword({ userId: user.id, passwordHash, trx })
})
```
