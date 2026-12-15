# Система учета аппаратных компонентов

Курсовой проект по МДК.04.01 «Внедрение и поддержка компьютерных систем».
Тема: «Инструментарий учета аппаратных компонентов».

Система собирает данные об оборудовании компьютера (процессор, память, диски,
сеть, видеокарта, материнская плата), хранит их в базе, отслеживает замену и
добавление компонентов и показывает все это в веб-интерфейсе.

## Стек

| Часть | Технологии |
|---|---|
| Бэкенд | NestJS, TypeScript, TypeORM, SQLite (sql.js), systeminformation, Swagger |
| Фронтенд | React, TypeScript, Vite, TanStack Query, React Router, Recharts |

## Запуск

Нужен Node.js 20 или новее.

```bash
# 1. Бэкенд
cd backend
npm install
cp .env.example .env        # Windows: copy .env.example .env
npm run start:dev           # http://localhost:3000/api/v1, Swagger: /api/docs

# 2. Фронтенд (в другом терминале)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

При первом запуске сервер сам регистрирует компьютер, на котором работает,
сканирует оборудование и каждые 30 секунд снимает метрики.

## Тесты

```bash
cd backend
npm test
```

## Структура

```
backend/src
  common/            фильтр ошибок, формат ответа, проверка API-ключа, пагинация
  config/            чтение настроек из .env
  modules/
    collector/       единственное место, где вызывается systeminformation
    devices/         учет устройств
    components/      инвентарь, сканирование, сравнение с базой (inventory-diff.ts)
    metrics/         история замеров для графиков
    events/          журнал изменений оборудования
    scheduler/       периодический сбор данных
    reports/         выгрузка CSV и JSON
    health/          проверка работоспособности
frontend/src
  api/ hooks/ pages/ components/ types/ utils/
```

## API

Префикс `/api/v1`, документация Swagger: `/api/docs`.

| Метод | Путь | Назначение |
|---|---|---|
| GET | /devices | Список устройств (page, limit, search) |
| GET | /devices/:id | Одно устройство |
| POST | /devices | Зарегистрировать устройство |
| PATCH | /devices/:id | Изменить данные |
| DELETE | /devices/:id | Удалить |
| GET | /devices/:id/components | Компоненты (type, includeInactive) |
| GET | /components/:id | Карточка компонента |
| POST | /devices/:id/scan | Сканировать оборудование (только локальное устройство) |
| GET | /devices/:id/metrics | История метрик (from, to, limit) |
| GET | /devices/:id/metrics/latest | Последний замер |
| POST | /devices/:id/metrics | Принять метрики от агента |
| GET | /devices/:id/events | Журнал изменений устройства |
| GET | /events | Общий журнал (type) |
| GET | /reports/inventory | Выгрузка (format=csv или json) |
| GET | /health | Состояние сервера и БД |

Успешный ответ: `{ "data": ..., "meta": { "page", "limit", "total" } }`.
Ошибка: `{ "statusCode", "message", "timestamp" }`.

## Ограничения

- Библиотека systeminformation видит только тот компьютер, где запущен бэкенд.
  Сейчас учитывается одно устройство (сам сервер). Модель данных и эндпоинты
  (POST /devices, POST /devices/:id/metrics) уже рассчитаны на несколько машин,
  для них останется написать агента, который будет отправлять данные на сервер.
- Датчик температуры доступен не на всех компьютерах, поэтому поле необязательное.
- На виртуальных машинах часть данных (модули памяти, материнская плата) может
  отсутствовать, система в этом случае показывает то, что удалось получить.
- `synchronize: true` в TypeORM удобен для учебного проекта; в промышленной
  системе вместо него используют миграции.
