# Подготовка VPS для Fitness Tasty

На этом этапе готовим чистый сервер с Ubuntu 26.04 или новее на x86_64.
Установку выполняем от `root`, а для работы с проектом и контейнерами используем
пользователя `deploy`. База PostgreSQL находится на отдельном сервере.

Скрипты запускаются последовательно: [install.sh](bin/install.sh) готовит VPS,
[clone.sh](bin/clone.sh) клонирует проект и создаёт `.env`, [deploy.sh](bin/deploy.sh)
запускает API, [caddy.sh](bin/caddy.sh) настраивает HTTPS.

Команды запускай **на Mac из корня репозитория**, если не указан другой каталог. Команды в кавычках после
`ssh ft2` выполняются на VPS.

## 1. Проверь подключение

В нашем случае `ft2` — имя сервера из `~/.ssh/config`. Команды `ssh` и `scp` используют
из этого файла адрес, порт и настройки ключей. Проверь пользователя, ОС и архитектуру.

```bash
ssh ft2 'whoami; cat /etc/os-release; uname -m'
```

Ожидаем `root`, Ubuntu 26.04+ и `x86_64`. Для проверки настроек SSH на Mac выполни:

```bash
ssh -G ft2 | grep -E '^(user|hostname|port|identityfile) '
```

Убедись, что в сетевом экране провайдера разрешены порт SSH и TCP-порты 80 и 443.
Порты 3000 и 8080 зарезервированы для API и лендинга. Оставь их закрытыми извне.

## 2. Скопируй установщик и публичный ключ

Для входа под `deploy` мы использовали ключ `~/.ssh/id_ed25519`. На сервер отправь
только публичную часть с расширением `.pub`. Приватный ключ остаётся на Mac.

```bash
scp apps/backend-user-api/bin/install.sh ft2:/root/
scp ~/.ssh/id_ed25519.pub ft2:/root/
```

Если используешь другой ключ, замени путь и имя файла в командах копирования,
установки и проверки входа.

## 3. Запусти установку

```bash
ssh ft2 'bash /root/install.sh /root/id_ed25519.pub'
```

Скрипт определяет порт SSH из текущего соединения и разрешает его до включения UFW.
Если запускаешь установщик из консоли провайдера, задай фактический порт вручную,
например `SSH_PORT=22 bash /root/install.sh /root/id_ed25519.pub`.

Установщик выполняет следующие действия.

- Устанавливает Git, curl, nano, UFW и системные зависимости.
- Открывает текущий SSH-порт, 80 и 443 по TCP и включает UFW.
- Создаёт пользователя `deploy` с домашним каталогом `/home/deploy` и оболочкой Bash.
  У пользователя нет прав `sudo` и членства в группе `docker`.
- Добавляет переданный ключ в `/home/deploy/.ssh/authorized_keys` и задаёт права
  `700` для каталога `.ssh` и `600` для файла ключей.
- Создаёт каталог `/srv/fitness-tasty` с владельцем `deploy` и правами `750`.
- Устанавливает Docker Engine, Buildx и Compose. Отключает системные `docker.service`
  и `docker.socket`, запускает Docker от `deploy` в режиме rootless и выбирает контекст
  `rootless`. Благодаря `loginctl enable-linger` пользовательская служба запускается
  после перезагрузки и продолжает работать после выхода из SSH.
- Устанавливает Caddy, включает автозапуск и проверяет, что служба работает от `caddy`.

В конце появится сообщение:

```text
Сервер готов. Пользователь: deploy. Каталог проекта: /srv/fitness-tasty.
```

Если ты уже выполнил `ssh ft2 'bash /root/install.sh'` без ключа, скопируй публичный
ключ из шага 2 и повтори запуск с аргументом. Скрипт сохранит существующего пользователя
и пропустит ключ, если такая строка уже есть в `authorized_keys`.

## 4. Проверь вход под deploy и Docker

```bash
ssh -o IdentitiesOnly=yes -o PasswordAuthentication=no -i ~/.ssh/id_ed25519 deploy@ft2 'whoami && docker compose version && docker ps'
```

Если появится `Enter passphrase for key`, введи на Mac кодовую фразу приватного ключа.
Символы при вводе скрыты. На нашем VPS команда вернула:

```text
deploy
Docker Compose version v5.8.1
CONTAINER ID   IMAGE     COMMAND   CREATED   STATUS    PORTS     NAMES
```

Версия Compose может отличаться. Пустая таблица означает, что Docker доступен, а запущенных
контейнеров пока нет. Проверь режим Docker и права на каталог проекта:

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'docker context show && docker info --format "{{json .SecurityOptions}}" && test -w /srv/fitness-tasty && echo "Каталог доступен для записи"'
```

В первой строке ожидается `rootless`, а в списке параметров безопасности — `name=rootless`.

## 5. Сохрани кодовую фразу в Связке ключей macOS

При двух последовательных подключениях SSH снова запрашивал кодовую фразу.
Чтобы сохранить её на Mac, выполни:

```bash
ssh-add --apple-use-keychain ~/.ssh/id_ed25519
ssh deploy@ft2 'whoami && docker ps'
```

Если для `ft2` в конфиге задан другой ключ, добавь отдельный блок в `~/.ssh/config`
перед общими правилами `Host *`. Пример для стандартного порта SSH:

```sshconfig
Host ft2-deploy
    HostName 203.0.113.10
    Port 22
    User deploy
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
    AddKeysToAgent yes
    UseKeychain yes
```

Подставь `hostname` и `port` из шага 1. Проверь вход командой `ssh ft2-deploy`.
Исходный псевдоним `ft2` по-прежнему подходит для администрирования от `root`.

## 6. Склонируй репозиторий от deploy

Скопируй [clone.sh](bin/clone.sh) в домашний каталог `deploy`. Запускай его снаружи
`/srv/fitness-tasty`, чтобы при первом клонировании каталог проекта был пустым.

```bash
scp -i ~/.ssh/id_ed25519 apps/backend-user-api/bin/clone.sh deploy@ft2:~/
```

Замени `annaalekhina.ru` на домен лендинга в нижнем регистре, без протокола, порта и пути.
По умолчанию скрипт клонирует `https://github.com/xesx/fitness-tasty.git`.
Если репозиторий доступен с VPS по HTTPS, выполни:

```bash
ssh -t -i ~/.ssh/id_ed25519 deploy@ft2 'bash ~/clone.sh annaalekhina.ru'
```

### Если репозиторий приватный

Для доступа к GitHub можно создать отдельный ключ на VPS. Ключ, который мы добавили
в `authorized_keys` на шаге 3, используется для входа с Mac на сервер.

Команды ниже выполняются через SSH от `deploy`. Если у пользователя уже есть ключ
`~/.ssh/id_ed25519` для GitHub, пропусти генерацию.

```bash
ssh -t -i ~/.ssh/id_ed25519 deploy@ft2 'ssh-keygen -t ed25519 -C "ft2-deploy" -f ~/.ssh/id_ed25519'
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'cat ~/.ssh/id_ed25519.pub'
```

В настройках репозитория на GitHub открой **Settings → Deploy keys → Add deploy key**.
Вставь выведенный публичный ключ и оставь **Allow write access** выключенным.
Затем укажи SSH-адрес репозитория вторым аргументом:

```bash
ssh -t -i ~/.ssh/id_ed25519 deploy@ft2 'bash ~/clone.sh annaalekhina.ru git@github.com:xesx/fitness-tasty.git'
```

При первом подключении к GitHub проверь отпечаток ключа сервера перед подтверждением.
Если ты создал псевдоним `ft2-deploy` на шаге 5, вместо `-i ~/.ssh/id_ed25519 deploy@ft2`
можно указывать `ft2-deploy`.

## 7. Заполни .env на сервере

Скрипт создаёт `/srv/fitness-tasty/.env` из корневого `.env.example` с правами `600`.
Для домена `annaalekhina.ru` он задаёт следующие параметры:

```dotenv
USER_API_PORT=3000
USER_API_LANDING_ORIGIN='https://annaalekhina.ru'
USER_API_CORS_ORIGINS='https://annaalekhina.ru'
USER_API_SWAGGER_ENABLED=false
VITE_LANDING_SITE_HOST='annaalekhina.ru'
VITE_LANDING_SITE_ORIGIN='https://annaalekhina.ru'
VITE_LANDING_USER_API_URL='https://app.annaalekhina.ru/api'
```

Открой файл на VPS:

```bash
ssh -t -i ~/.ssh/id_ed25519 deploy@ft2 'nano /srv/fitness-tasty/.env'
```

Заполни и проверь параметры внешних сервисов.

- В `DATABASE_URL` вставь строку подключения к внешней PostgreSQL с параметрами TLS провайдера.
  Разреши подключения с IP-адреса VPS в настройках базы.
- В `SMTP_USER` и `SMTP_PASSWORD` укажи данные для отправки писем. Проверь хост, порт,
  имя отправителя и почтовый домен.
- Заполни `ACCESS_KEY_ID` и `SECRET_ACCESS_KEY` для обоих наборов `S3_PUBLIC_*` и `S3_PRIVATE_*`.
  Проверь адреса, регионы и имена бакетов.
- Проверь публичный адрес `VITE_LANDING_CONTACT_EMAIL`. Все значения `VITE_*` видны в браузере.

В nano нажми Ctrl+O, Enter и Ctrl+X. Проверь ветку, владельца и права файла:

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'cd /srv/fitness-tasty && git status --short --branch && stat -c "%U %a %n" .env'
```

Ожидаем `deploy 600 .env`. Повторный запуск с тем же адресом репозитория сохраняет текущую
версию кода и содержимое `.env`. При смене домена обнови адреса в файле вручную.
Если `origin` отличается, скрипт остановится. Проверить его можно командой:

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'git -C /srv/fitness-tasty remote get-url origin'
```

## 8. Собери и запусти API через Docker

[deploy.sh](bin/deploy.sh) запускается от `deploy` и работает с текущей версией проекта
в `/srv/fitness-tasty`. Для этого шага на сервере нужны корневые `compose.yaml`, `.dockerignore`,
`apps/backend-user-api/Dockerfile` и `apps/backend-user-api/bin/deploy.sh`.
Перед первым запуском опубликуй эти файлы и изменения API в ветке, которую клонировал на VPS.

Если репозиторий уже склонирован, получи изменения с Mac:

```bash
ssh -t -i ~/.ssh/id_ed25519 deploy@ft2 'cd /srv/fitness-tasty && git pull --ff-only'
```

Проверь `DATABASE_URL` в корневом `.env`. Скрипт применит все ожидающие миграции Prisma
к указанной внешней базе. Для первого запуска потребуются права на создание таблиц.

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'bash /srv/fitness-tasty/apps/backend-user-api/bin/deploy.sh'
```

Если настроил псевдоним из шага 5, можно короче:

```bash
ssh ft2-deploy 'bash /srv/fitness-tasty/apps/backend-user-api/bin/deploy.sh'
```

Скрипт проверяет пользователя, доступ к rootless Docker и настройки из `.env`, затем
собирает образы `api` и `migrate`. Одноразовый контейнер `migrate` выполняет
`prisma migrate deploy`. Только после успешных миграций скрипт пересоздаёт контейнер
`api` и проверяет его доступность. При обновлении возможен короткий перерыв в работе API.
Лендинг и конфигурация Caddy управляются отдельно.

## 9. Проверь API и посмотри журнал

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'cd /srv/fitness-tasty && docker compose ps api'
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'curl -i -X POST http://127.0.0.1:3000/api/health'
```

Ожидаем HTTP 200 и `{"status":"ok"}`. Порт 3000 привязан к локальному адресу VPS.
Контейнер автоматически запускается после перезагрузки благодаря `restart: unless-stopped`.
Для диагностики выполни:

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'cd /srv/fitness-tasty && docker compose logs --tail 80 api'
```

Если ошибка возникла при миграции, проверь вывод команды деплоя, доступ к базе с VPS,
параметры TLS и права пользователя базы. После исправления повтори шаг 8.
При изменении только `.env` сразу запусти `deploy.sh`. Для обновления кода сначала
выполни `git pull --ff-only` из шага 8, затем снова запусти скрипт.

## 10. Настрой Caddy и HTTPS

[Скрипт caddy.sh](bin/caddy.sh) читает два адреса из `/srv/fitness-tasty/.env`:

- `VITE_LANDING_SITE_HOST='annaalekhina.ru'` — сайт.
- `VITE_LANDING_USER_API_URL='https://app.annaalekhina.ru/api'` — API.

Если запускал `clone.sh` раньше, открой существующий `.env` из шага 7 и обнови значения
вручную. В `USER_API_CORS_ORIGINS` и `USER_API_LANDING_ORIGIN` укажи `https://annaalekhina.ru`.
Это адрес сайта, с которого браузер отправляет запросы и где пользователь открывает ссылки
из писем. После изменения настроек повтори деплой API из шага 8.
Если оставить `VITE_LANDING_USER_API_URL='/api'`, Caddy будет обслуживать оба приложения
на основном домене.

Лендинг уже работает на отдельном VPS. Сохрани существующие DNS-записи основного
домена (`@`) и `www`, а также HTTPS на сервере лендинга. В зоне DNS `annaalekhina.ru`
настрой **только поддомен API**:

| Тип | Имя   | IPv4 сервера API (`ft2`) |
| --- | ----- | ------------------------ |
| A   | `app` | `85.198.68.48`           |

Сверь IPv4 с панелью VPS. Если у `app` есть AAAA, она должна указывать на IPv6 сервера API.
Открой TCP-порты 80 и 443 на `ft2`. Проверь адреса с Mac:

```bash
dig +short A annaalekhina.ru
dig +short A app.annaalekhina.ru
dig +short AAAA app.annaalekhina.ru
```

Первый запрос покажет адрес сервера лендинга. Дождись, пока второй вернёт IPv4 сервера API.

Скрипт управляет **всем файлом** `/etc/caddy/Caddyfile` на выделенном VPS.
Перед запуском проверь, что в нём только стандартная конфигурация `:80` или настройки
этого проекта. Для записи в `/etc/caddy` и перезагрузки службы используй подключение
`ft2` от `root`. Сама служба продолжит работать от `caddy`, а API — от `deploy`.

```bash
ssh ft2 'cat /etc/caddy/Caddyfile'
```

Из корня проекта на Mac передай скрипт через SSH. Домен подставится автоматически на VPS.

```bash
ssh ft2 'bash -s' < apps/backend-user-api/bin/caddy.sh
```

Скрипт читает домен с правами `deploy`, проверяет DNS и локальный API, а затем проверяет
новую конфигурацию командой `caddy validate` от имени `caddy`. Перед заменой он выводит
путь к резервной копии `/etc/caddy/Caddyfile.bak.*`. Если перезагрузка конфигурации
завершится ошибкой, скрипт восстановит прежний файл. При повторном запуске с теми же
настройками он пропускает замену и снова проверяет HTTPS.

Caddy автоматически получает и продлевает сертификат и перенаправляет HTTP на HTTPS.
Запросы к `app.annaalekhina.ru` идут в NestJS на `127.0.0.1:3000` с сохранением `/api`.
В режиме с поддоменом скрипт проверяет DNS и сертификат только для `app.annaalekhina.ru`.
Для лендинга на другом VPS сохрани текущую конфигурацию веб-сервера.

### Проверь доступ с Mac

```bash
curl -I http://app.annaalekhina.ru/api/health
curl -i -X POST https://app.annaalekhina.ru/api/health
curl -i -X OPTIONS https://app.annaalekhina.ru/api/health \
  -H 'Origin: https://annaalekhina.ru' \
  -H 'Access-Control-Request-Method: POST' \
  -H 'Access-Control-Request-Headers: content-type,authorization'
```

Первый запрос должен вернуть перенаправление на HTTPS, второй — HTTP 200 и
`{"status":"ok"}`. В ответе на OPTIONS проверь заголовок
`Access-Control-Allow-Origin: https://annaalekhina.ru`.

Если сертификат ещё не выпущен, Caddy продолжит попытки в фоне. Проверь журнал,
записи DNS и доступность портов 80 и 443. После исправления повтори запуск `caddy.sh`.

```bash
ssh ft2 'systemctl status caddy --no-pager'
ssh ft2 'journalctl -u caddy -n 80 --no-pager'
ssh ft2 'ufw status'
```

Подробнее об [автоматическом HTTPS в Caddy](https://caddyserver.com/docs/automatic-https).

### Обнови лендинг на его текущем VPS

В корневом `.env` проекта **на сервере лендинга** задай:

```dotenv
VITE_LANDING_SITE_HOST='annaalekhina.ru'
VITE_LANDING_SITE_ORIGIN='https://annaalekhina.ru'
VITE_LANDING_USER_API_URL='https://app.annaalekhina.ru/api'
```

Vite подставляет адрес API при сборке. Изменение `.env` на `ft2` не меняет опубликованный
лендинг. Если на сервере лендинга используется обновлённый `compose.yaml` из корня
репозитория, выполни там из корня проекта:

```bash
docker compose up -d --build --no-deps landing
```

Если лендинг опубликован другим способом, пересобери его с указанными переменными
и опубликуй сборку привычным способом. Открой `https://annaalekhina.ru/` в браузере.
Во вкладке Network проверь, что запросы к API уходят на `https://app.annaalekhina.ru/api/`.

## Ошибки, которые возникли при установке

### При повторном запуске установщик не подключается к Docker

```text
Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?
```

В первой версии скрипт обращался к системному Docker, если на диске оставался файл сокета.
После первой установки системная служба уже была остановлена. В текущей версии скрипт
сначала проверяет `systemctl is-active --quiet docker.service`. Если на сервере старая копия,
заново скопируй исправленный скрипт и запусти его с уже загруженным ключом:

```bash
scp apps/backend-user-api/bin/install.sh ft2:/root/
ssh ft2 'bash /root/install.sh /root/id_ed25519.pub'
```

Для проверки пользовательской службы выполни:

```bash
ssh -i ~/.ssh/id_ed25519 deploy@ft2 'systemctl --user status docker --no-pager'
```

### SSH спрашивает пароль deploy

При запросе `deploy@…'s password:` нажми Ctrl+C. Установщик не задаёт пароль для входа.
Повтори команду из шага 4 с явным выбором ключа. Если SSH вернул `Permission denied`,
проверь пользователя, права и отпечатки ключей:

```bash
ssh-keygen -lf ~/.ssh/id_ed25519.pub
ssh ft2 'id deploy; ls -ld /home/deploy /home/deploy/.ssh /home/deploy/.ssh/authorized_keys; ssh-keygen -lf /root/id_ed25519.pub; ssh-keygen -lf /home/deploy/.ssh/authorized_keys'
```

Сравни отпечаток `SHA256` локального ключа с загруженным файлом и записями
в `authorized_keys`. На VPS отпечатки в загруженном файле и в `authorized_keys` совпали. Вход с явным указанием ключа прошёл успешно.
