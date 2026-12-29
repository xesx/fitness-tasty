# Деплой через GitHub Actions

После [установки на VPS](INSTALL.md) и первого запуска приложений обновляй их
вручную из вкладки **Actions**. На одном VPS используй один клон и общий `.env`.
Для двух VPS настрой доступ на каждом сервере отдельно.

| Workflow                                                        | Что обновляет                                  | Окружение GitHub      |
| --------------------------------------------------------------- | ---------------------------------------------- | --------------------- |
| [Deploy user API](.github/workflows/deploy-user-api.yml)        | Пользовательский API с миграциями Prisma       | `user-api-production` |
| [Deploy landing](.github/workflows/deploy-landing.yml)          | Лендинг                                        | `landing-production`  |
| [Deploy user API and landing](.github/workflows/deploy-all.yml) | Сначала API, после успешной проверки — лендинг | Оба по очереди        |

## 1. Проверь доступ с VPS к GitHub

На каждом VPS под пользователем `deploy` проверь клон и rootless Docker.

```bash
cd /srv/fitness-tasty
git status --short --branch
GIT_TERMINAL_PROMPT=0 git ls-remote origin refs/heads/main
docker --context rootless info
```

Нужны чистая ветка `main` и чтение репозитория без ввода пароля. Если приватный
репозиторий клонировали по HTTPS с разовым токеном, создай на VPS ключ для чтения.

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/fitness-tasty-read
cat ~/.ssh/fitness-tasty-read.pub
```

Добавь публичный ключ в **Settings → Deploy keys → Add deploy key** репозитория
без права записи. Добавь в `~/.ssh/config` пользователя `deploy` следующий блок.

```sshconfig
Host github-fitness-tasty
    HostName github.com
    User git
    IdentityFile ~/.ssh/fitness-tasty-read
    IdentitiesOnly yes
```

Проверь отпечаток при первом подключении по [списку GitHub](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/githubs-ssh-key-fingerprints).
Подставь свой путь к репозиторию, если используешь форк.

```bash
git remote set-url origin git@github-fitness-tasty:xesx/fitness-tasty.git
git ls-remote origin refs/heads/main
```

## 2. Разреши подключение из Actions к VPS

На своём компьютере создай отдельный ключ для входа на VPS. Для второго сервера
повтори команды с другим именем файла. Подставь адрес и порт SSH своего VPS.

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/fitness-tasty-actions
cat ~/.ssh/fitness-tasty-actions.pub
```

На VPS в оболочке `deploy` добавь выведенную строку вместо примера после `restrict`.

```bash
install -d -m 700 ~/.ssh
printf '%s\n' 'restrict ssh-ed25519 AAAA... fitness-tasty-actions' >> ~/.ssh/authorized_keys
chmod 600 ~/.ssh/authorized_keys
```

На VPS от root выведи отпечаток ключа сервера.

```bash
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
```

На своём компьютере получи запись для проверки сервера. Сверь отпечатки перед
сохранением записи в GitHub. Для нестандартного порта сохрани префикс `[хост]:порт`.

```bash
ssh-keyscan -p 22 -t ed25519 203.0.113.10 > ~/.ssh/fitness-tasty-hosts
ssh-keygen -lf ~/.ssh/fitness-tasty-hosts
ssh -o BatchMode=yes -o StrictHostKeyChecking=yes -o UserKnownHostsFile=~/.ssh/fitness-tasty-hosts \
  -i ~/.ssh/fitness-tasty-actions -p 22 deploy@203.0.113.10 'cd /srv/fitness-tasty && git status -sb'
```

## 3. Настрой окружения GitHub

В репозитории открой **Settings → Environments**. Создай `user-api-production`
и открой или создай `landing-production`. Для каждого в **Deployment branches and tags**
выбери **Selected branches and tags** и разреши только ветку `main`.
Защити изменения в `main` правилами репозитория.

Заполни значения в каждом окружении. Для общего VPS укажи одинаковые параметры в обоих.
При переходе со старого workflow лендинга замени настройки с префиксом `LANDING_SSH_`
на имена из таблицы и проверь доступ от `deploy`.

| Раздел                | Имя               | Значение                                                                         |
| --------------------- | ----------------- | -------------------------------------------------------------------------------- |
| Environment variables | `SSH_HOST`        | IP или DNS-имя VPS из шага 2 без порта и протокола                               |
| Environment variables | `SSH_PORT`        | Порт SSH, по умолчанию `22`                                                      |
| Environment secrets   | `SSH_KEY`         | Весь приватный ключ `~/.ssh/fitness-tasty-actions` с первой и последней строками |
| Environment secrets   | `SSH_KNOWN_HOSTS` | Проверенная строка из `~/.ssh/fitness-tasty-hosts`                               |

Каждое задание читает секреты своего окружения перед подключением по SSH.
Если шаг сообщает о пустых значениях, открой указанное в ошибке окружение.
Для обновления `SSH_KEY` на Mac выполни `pbcopy < ~/.ssh/fitness-tasty-actions`,
для `SSH_KNOWN_HOSTS` — `pbcopy < ~/.ssh/fitness-tasty-hosts`. После каждой команды
нажми карандаш рядом с соответствующим секретом, вставь значение и сохрани.
После изменения кода workflow выбери **Run workflow** для свежего коммита в `main`.
Кнопка **Re-run jobs** повторяет запуск на прежнем коммите.

Настройки приложений хранятся на VPS в `/srv/fitness-tasty/.env`.
Параметры `VITE_LANDING_*` попадают в публичную сборку. Подробности в инструкциях
[API](apps/backend-user-api/INSTALL.md) и [лендинга](apps/frontend-landing/INSTALL.md).

## 4. Запусти обновление

После слияния workflows в `main` открой **Actions**, выбери сценарий из таблицы,
нажми **Run workflow**, выбери `main` и подтверди запуск. Если настроено ручное
согласование окружений, подтверди каждый этап в GitHub.

На VPS скрипт блокирует каталог проекта, сверяет SHA запуска с вершиной `main`
на GitHub и обновляет клон через `git merge --ff-only`. Если за время запуска
появился новый коммит, запусти workflow заново для свежей версии.
Дождись завершения текущего запуска перед следующим. При нескольких запусках
GitHub может заменить ожидающий запуск более новым.

API собирает образы, применяет миграции и проверяет `POST /api/health` на порту 3000.
Лендинг проверяет главную страницу на порту 8080. После первого запуска проверь
внешние адреса через Caddy, подставив свои домены.

```bash
curl -fsS -X POST https://app.annaalekhina.ru/api/health
curl -fsSI https://annaalekhina.ru/
```

Если API завершился ошибкой, общий запуск пропустит лендинг. Если упал только
лендинг, API и применённые миграции сохранятся. Исправь причину и запусти
**Deploy landing**. Автоматического отката контейнеров и базы нет.
Для возврата к предыдущему коду внеси исправление в `main` с учётом текущей схемы БД.

При ошибке открой журнал шага в Actions. На VPS под `deploy` из корня проекта
посмотри состояние контейнеров и журнал нужного приложения.

```bash
docker --context rootless compose ps -a
tail -n 80 logs/api/current
docker --context rootless compose logs --tail 80 landing
```
