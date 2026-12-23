# Витрина

Дипломный проект курса «Джуниор Frontend-разработчик». SPA интернет-магазина: React и Express, данные в MongoDB.

Сейчас работают каталог и карточка товара: список загружается с `GET /api/products`, один товар — с `GET /api/products/:id`.

## Стек

- Frontend: React, Vite
- Backend: Node.js, Express, mongoose
- База: MongoDB
- Запуск: Docker Compose

## Запуск через Docker Compose

Нужны Docker и Docker Compose.

Из корня проекта:

```bash
docker compose up --build
```

Откройте в браузере [http://localhost:3001](http://localhost:3001). Каталог, карточка товара и API доступны по одному адресу. Прямой переход на `/products/:id` тоже открывает карточку.

Остановка:

```bash
docker compose down
```

Данные MongoDB сохраняются в томе `mongo_data`. Повторный запуск не дублирует тестовые товары.

## Локальный запуск без Docker

Нужны Node.js 22 и MongoDB на `127.0.0.1:27017`.

```bash
cp .env.example .env
cd backend
npm install
npm start
```

В другом терминале:

```bash
cd frontend
npm install
npm run dev
```

Vite откроет каталог и проксирует `/api` на backend.

Сборка, которую раздаёт Express:

```bash
cd frontend
npm run build
```

После этого backend на [http://localhost:3001](http://localhost:3001) отдаёт и API, и собранный каталог.

## Переменные окружения

Файл `.env` в корне проекта. Шаблон — `.env.example`.

| Переменная | Назначение |
|---|---|
| `PORT` | Порт Express |
| `DB_CONNECTION_STRING` | Строка подключения MongoDB |

В Compose приложение подключается к MongoDB по имени сервиса `mongo`, не через `127.0.0.1`. Порт базы на хост не публикуется: MongoDB доступна только внутри сети Compose.

## Проверки

```bash
cd backend && npm run lint
cd frontend && npm run lint && npm run build
```

## API

`GET /api/products` возвращает `{ "error": null, "data": [ { "id", "title", "imageUrl", "price", "quantity" } ] }`.

`GET /api/products/:id` возвращает один товар в `data`. Некорректный id даёт 400, отсутствующий товар — 404.
