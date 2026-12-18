# BarberBook

Веб-приложение для управления записями в барбершопе. Проект разработан в рамках лабораторных работ № 6–7 и представляет собой монорепозиторий с серверным API и клиентским веб-интерфейсом.

## О проекте

BarberBook позволяет взаимодействовать с серверным приложением через веб-интерфейс. Клиент поддерживает подключение к произвольному API-серверу: пользователь указывает адрес сервера, после чего приложение проверяет его доступность и сохраняет настройки в браузере.

Проект построен на базе TurboRepo и pnpm Workspaces.

## Технологический стек

| Технология                | Назначение                        |
| ------------------------- | --------------------------------- |
| TypeScript                | Основной язык разработки          |
| TurboRepo                 | Управление монорепозиторием       |
| pnpm                      | Управление зависимостями          |
| NestJS                    | Серверное приложение              |
| Next.js                   | Клиентское приложение             |
| Prisma ORM                | Работа с базой данных             |
| PostgreSQL                | Реляционная база данных           |
| Docker                    | Контейнеризация приложений        |
| Docker Compose            | Управление инфраструктурой        |
| GitHub Actions            | CI/CD                             |
| GitHub Container Registry | Хранение Docker-образов           |
| GitHub Pages              | Публикация клиентского приложения |

## Структура проекта

```text
.
├── apps/
│   ├── api/                 # NestJS API
│   └── web/                 # Next.js Web Application
│
├── packages/
│   └── database/            # Prisma и работа с БД
│
├── infra/
│   ├── docker-compose.yml   # Инфраструктура
│   └── .env                 # Переменные окружения
│
├── .github/
│   └── workflows/           # GitHub Actions
│
├── package.json
├── pnpm-lock.yaml
├── pnpm-workspace.yaml
└── turbo.json
```

## Требования

Для локальной разработки необходимы:

- Node.js >= 24
- pnpm 11.25.0
- Docker
- Docker Compose

## Установка

Клонирование репозитория:

```bash
git clone https://github.com/MuhametshinDenis/PSUTI-DevOps-Lab-6-7.git

cd PSUTI-DevOps-Lab-6-7
```

Установка зависимостей:

```bash
pnpm install
```

## Команды проекта

Все команды выполняются из корня монорепозитория.

### Разработка

| Команда            | Описание                              |
| ------------------ | ------------------------------------- |
| `pnpm dev`         | Запуск приложений в режиме разработки |
| `pnpm build`       | Сборка всех приложений и пакетов      |
| `pnpm lint`        | Проверка кода                         |
| `pnpm check-types` | Проверка TypeScript                   |
| `pnpm format`      | Форматирование файлов                 |

### Работа с базой данных

| Команда                  | Описание                           |
| ------------------------ | ---------------------------------- |
| `pnpm database:generate` | Генерация Prisma Client            |
| `pnpm database:migrate`  | Выполнение миграций                |
| `pnpm database:reset`    | Сброс базы данных                  |
| `pnpm database:seed`     | Заполнение базы начальными данными |

### Docker Compose

| Команда                | Описание                  |
| ---------------------- | ------------------------- |
| `pnpm compose:up`      | Запуск инфраструктуры     |
| `pnpm compose:down`    | Остановка инфраструктуры  |
| `pnpm compose:logs`    | Просмотр логов            |
| `pnpm compose:restart` | Перезапуск инфраструктуры |

## Запуск инфраструктуры

Проект использует Docker Compose для запуска PostgreSQL и приложений.

Создай файл `infra/.env`:

```env
GHCR_OWNER=muhametshindenis
IMAGE_TAG=latest

DATABASE_USERNAME=username
DATABASE_PASSWORD=password
DATABASE_HOST=database
DATABASE_PORT=5432
DATABASE_NAME=postgres
DATABASE_URL=postgresql://username:password@database:5432/postgres

APPLICATION_API_PORT=8000

NODE_ENV=production

CORS_ORIGIN=https://muhametshindenis.github.io,http://localhost:3000
CORS_CREDENTIALS=true

AUTH_TOKEN_SECRET=your-secret
AUTH_TOKEN_TTL_SECONDS=604800

NEXT_PUBLIC_API_URL=http://localhost:8000
```

Запуск:

```bash
pnpm compose:up
```

Проверить состояние контейнеров:

```bash
docker compose \
  --env-file infra/.env \
  -f infra/docker-compose.yml \
  ps
```

После запуска:

| Сервис     | Адрес                 |
| ---------- | --------------------- |
| Web        | http://localhost:3000 |
| API        | http://localhost:8000 |
| PostgreSQL | localhost:5432        |

## Docker-образы

Docker-образы публикуются автоматически в GitHub Container Registry.

| Приложение | Docker Image                                     |
| ---------- | ------------------------------------------------ |
| API        | `ghcr.io/muhametshindenis/barberbook-api:latest` |
| Web        | `ghcr.io/muhametshindenis/barberbook-web:latest` |

Скачивание образа API:

```bash
docker pull ghcr.io/muhametshindenis/barberbook-api:latest
```

Скачивание Web:

```bash
docker pull ghcr.io/muhametshindenis/barberbook-web:latest
```

Для запуска всего приложения рекомендуется использовать Docker Compose из каталога `infra`.

## Клиентское приложение

Опубликованная версия Web-приложения:

**https://muhametshindenis.github.io/PSUTI-DevOps-Lab-6-7/**

Клиент позволяет:

- Указывать адрес API-сервера.
- Проверять доступность сервера.
- Сохранять адрес API в `localStorage`.
- Восстанавливать настройки после перезагрузки страницы.
- Изменять адрес сервера.
- Взаимодействовать с серверным API.

GitHub Pages используется для публикации статической версии Next.js-приложения.

Поскольку GitHub Pages не поддерживает запуск Node.js-сервера, клиент собирается с использованием статического экспорта Next.js.

## CI/CD

В проекте настроены три GitHub Actions workflow.

### CI

Запускается при создании Pull Request в `main`.

Выполняет:

- Установку зависимостей.
- Генерацию Prisma Client.
- Проверку API (lint).
- Запуск тестов API.
- Сборку API.
- Проверку Web (lint).
- Сборку Web.
- Валидацию Docker Compose.

### Docker

Запускается при push в `main`.

Выполняет:

1. Сборку Docker-образов API и Web.
2. Авторизацию в GitHub Container Registry.
3. Публикацию образов.
4. Создание тегов с Git SHA и `latest`.

### GitHub Pages

Запускается при push в `main`.

Выполняет:

1. Установку зависимостей.
2. Подготовку GitHub Pages.
3. Статическую сборку Next.js.
4. Загрузку артефактов.
5. Публикацию приложения.

## Репозиторий

GitHub: https://github.com/MuhametshinDenis/PSUTI-DevOps-Lab-6-7

GitHub Pages: https://muhametshindenis.github.io/PSUTI-DevOps-Lab-6-7/

GitHub Container Registry: https://github.com/users/MuhametshinDenis/packages
