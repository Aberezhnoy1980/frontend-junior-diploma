# Витрина

Дипломный проект курса «Джуниор Frontend-разработчик». SPA интернет-магазина: React и Express, данные в MongoDB.

Сейчас работают каталог с поиском, категориями и сортировкой, карточка товара, корзина, регистрация, вход и админ-панель товаров. Сессия хранится в `httpOnly`-cookie с JWT. Корзина доступна после входа. Админка доступна только администратору.

## Стек

- Frontend: React, Vite
- Backend: Node.js, Express, mongoose
- База: MongoDB
- Запуск: Docker Compose

## Схемы

Компоненты:

```
App
├── Catalog
├── Product
├── Cart
├── Admin ── Input
├── Login ── Input
├── Register ── Input
├── PrivateRoute
└── Loader
```

Архитектура:

```
React  →  REST API /api  →  Express  →  MongoDB
```

Зависимости:

```
frontend: react, react-dom, react-router-dom, redux, react-redux, redux-thunk
backend:  express, mongoose, jsonwebtoken, bcrypt, cookie-parser, dotenv
```

## Запуск через Docker Compose

Нужны Docker и Docker Compose.

Из корня проекта:

Скопируйте `.env.example` в `.env` и задайте `JWT_SECRET` и пароль администратора.

```bash
cp .env.example .env
docker compose up --build
```

При первом запуске наполните базу демонстрационными категориями, товарами и администратором:

```bash
docker compose exec app npm run seed
```

`npm start` сид не запускает: иначе перезапуск возвращал бы удалённые товары и дублировал переименованные. Повторный `npm run seed` не создаёт товары заново, если в каталоге уже есть хотя бы один товар.

Откройте в браузере [http://localhost:3001](http://localhost:3001). Каталог, карточка товара и API доступны по одному адресу. Прямой переход на `/products/:id` тоже открывает карточку.

Остановка:

```bash
docker compose down
```

Данные MongoDB сохраняются в томе `mongo_data`. Перезапуск приложения не меняет товары, которые уже есть в базе.

## Локальный запуск без Docker

Нужны Node.js 22 и MongoDB на `127.0.0.1:27017`.

```bash
cp .env.example .env
cd backend
npm install
npm run seed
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
| `JWT_SECRET` | Секрет подписи JWT, обязателен и не должен быть пустым |
| `COOKIE_SECURE` | `true` только для публичного HTTPS |
| `ADMIN_LOGIN` | Логин администратора для `npm run seed` |
| `ADMIN_PASSWORD` | Пароль администратора; без него `npm run seed` администратора не создаёт |

В Compose приложение подключается к MongoDB по имени сервиса `mongo`, не через `127.0.0.1`. Порт базы на хост не публикуется: MongoDB доступна только внутри сети Compose.

## Проверки

```bash
cd backend && npm run lint
cd frontend && npm run lint && npm run build
```

## API

`GET /api/products` возвращает `{ "error": null, "data": [ { "id", "title", "imageUrl", "price", "quantity", "category" } ] }`. Query: `search`, `category`, `sort=price_asc|price_desc`. Поиск — буквальная подстрока названия.

`GET /api/categories` возвращает список категорий.

`GET /api/products/:id` возвращает один товар в `data`. Некорректный id даёт 400, отсутствующий товар — 404.

`POST /api/register` и `POST /api/login` ставят cookie и возвращают пользователя в `data`. `GET /api/me` возвращает текущего пользователя или 401. `POST /api/logout` очищает cookie.

`POST /api/products`, `PATCH /api/products/:id` и `DELETE /api/products/:id` доступны только администратору. Тело создания и правки: `title`, `imageUrl`, `price`, `quantity`, `categoryId`. Без сессии сервер отвечает 401, без роли администратора — 403.
