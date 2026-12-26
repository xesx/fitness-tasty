# @ft/backend-cli

CLI на NestJS и Commander. Список команд доступен из корня проекта:

```bash
pnpm cli --help
```

## Отправка тестового письма

Укажите в корневом `.env` значения `SMTP_HOST`, `SMTP_PORT`, `SMTP_FROM`, `SMTP_DOMAIN`,
`SMTP_USER` и `SMTP_PASSWORD`. Пример есть в [корневом .env.example](../../.env.example).
Переменные, уже заданные в окружении процесса, имеют приоритет.

Команда читает настройки и передаёт их в `lib.mailer.createMailer({ host, port, user, password, from, domain })`.
Поле `port` принимает число, остальные поля — строки. Метод возвращает объект с методом `sendMail`.

Для адреса `noreply@annaalekhina.online` задайте `SMTP_FROM='noreply'` и
`SMTP_DOMAIN='annaalekhina.online'`. При вызове `sendMail` можно передать
`from: 'support'`, чтобы отправить письмо с адреса `support@annaalekhina.online`.

Из корня проекта выполните команду с адресом одного получателя:

```bash
pnpm cli send-test-email recipient@example.com
```

`lib.templater` формирует HTML и текст из [Liquid-шаблонов](../../template),
а `lib.mailer` отправляет обе версии в одном письме. Код выхода 0 означает,
что SMTP-сервер принял письмо. При ошибке команда возвращает ненулевой код.

## Добавление команды

Создайте в `src/command/` класс с декоратором `@Injectable()` и методом
`register(program: Command)`. Экспортируйте класс из `src/command/index.ts`,
NestJS автоматически подключит его как провайдер, а `AppCliService` вызовет
`register` перед разбором аргументов. Экспортируйте из этого файла только классы команд.
