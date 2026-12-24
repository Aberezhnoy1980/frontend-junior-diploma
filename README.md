# Витрина

[![CI](https://github.com/Aberezhnoy1980/frontend-junior-diploma/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Aberezhnoy1980/frontend-junior-diploma/actions/workflows/ci.yml)
[![React](https://img.shields.io/badge/React-087EA4?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-417E38?logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-3F3F3F?logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-00684A?logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Docker Compose](https://img.shields.io/badge/Docker%20Compose-1269D3?logo=docker&logoColor=white)](https://docs.docker.com/compose/)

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
| `PORT` | Порт Express внутри контейнера |
| `APP_PUBLISH_PORT` | Порт на хосте, только `127.0.0.1`. По умолчанию `3001` |
| `DB_CONNECTION_STRING` | Строка подключения MongoDB |
| `JWT_SECRET` | Секрет подписи JWT, обязателен и не должен быть пустым |
| `COOKIE_SECURE` | `true` только для публичного HTTPS |
| `ADMIN_LOGIN` | Логин администратора для `npm run seed` |
| `ADMIN_PASSWORD` | Пароль администратора; без него `npm run seed` администратора не создаёт |

В Compose приложение подключается к MongoDB по имени сервиса `mongo`. База доступна внутри сети Compose, а порт приложения на хосте привязан к `127.0.0.1`.

## Деплой

Демонстрационный стенд доступен по адресу [vitrina.siteappika.ru](https://vitrina.siteappika.ru/). Стенд размещён на VPS Timeweb Cloud с Ubuntu 26.04 LTS. Приложение и MongoDB запускаются через Docker Compose.

Caddy обслуживает HTTPS и проксирует запросы к Express на `127.0.0.1:3001`. Express отдаёт собранный Frontend и `/api`. В серверном `.env` задано `COOKIE_SECURE=true`.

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
