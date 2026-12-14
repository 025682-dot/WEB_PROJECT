# WEB_PROJECT — Трекер навчальних дисциплін

Навчальний вебзастосунок для обліку семестрових дисциплін і контролю прогресу виконання практичних та лабораторних робіт. Користувач може шукати предмети, фільтрувати їх за статусом, переглядати деталі курсу, відмічати виконані завдання, додавати нові дисципліни через форму з валідацією та перемикати світлу/темну тему.

- **Репозиторій:** https://github.com/025682-dot/WEB_PROJECT
- **Розгорнутий клієнт (GitHub Pages):** https://025682-dot.github.io/WEB_PROJECT/
- **Серверна частина (REST API):** локальний запуск із каталогу `server/` (порт за замовчуванням `3001`)

## Технології

- **Клієнт:** React 19, TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), React Router (`HashRouter`), Vite, HTML5/CSS3 (дизайн-токени HSL, адаптивна верстка, світла/темна тема).
- **Сервер:** Node.js (ESM), Express, `cors`, `dotenv`, `express-rate-limit`.
- **Якість коду та CI/CD:** ESLint, Prettier, GitHub Actions (`.github/workflows/deploy.yml`).

## Структура проєкту

    WEB_PROJECT/
    ├── .github/workflows/deploy.yml        # Автоматична перевірка та деплой на GitHub Pages
    ├── public/data/courses.json            # Початкові дані про 7 навчальних дисциплін
    ├── src/
    │   ├── components/                     # Header, Layout, CourseList, CourseCard, CourseForm, CourseModal
    │   ├── hooks/                          # useTheme, useCourses (fetch + AbortController)
    │   ├── pages/                          # HomePage, CatalogPage, CourseDetailsPage, ContactPage, NotFoundPage
    │   ├── types/course.ts                 # Типи предметної області (Course, CourseTask, CourseStatus)
    │   ├── utils/courseHelpers.ts          # Градієнти, перерахунок прогресу, localStorage
    │   ├── validation.ts                   # Runtime type guards для перевірки JSON
    │   ├── App.tsx                         # Кореневий компонент і маршрутизація
    │   └── main.tsx                        # Точка входу React
    └── server/
        ├── src/
        │   ├── config/env.js               # Завантаження і валідація змінних середовища
        │   ├── storage/coursesStorage.js   # Сховище курсів у пам'яті
        │   ├── services/coursesService.js  # Бізнес-логіка (CRUD, пагінація, фільтрація, сортування)
        │   ├── controllers/coursesController.js # Обробка HTTP-запитів
        │   ├── routes/coursesRoutes.js     # Маршрути /api/v1/courses
        │   ├── middlewares/                # requestLogger, validateCourse, errorHandler
        │   ├── utils/AppError.js           # Єдиний клас помилок API
        │   ├── app.js                      # Конфігурація Express
        │   └── server.js                   # Запуск сервера
        ├── .env.example                    # Шаблон змінних середовища
        ├── api-tests.http                  # Колекція тестових запитів
        └── package.json

## Інструкція із запуску

### 1. Клонування та запуск клієнта

    git clone https://github.com/025682-dot/WEB_PROJECT.git
    cd WEB_PROJECT
    npm install
    npm run dev

### 2. Перевірка якості коду та збірка

    npm run typecheck
    npm run lint
    npm run build

### 3. Запуск сервера (REST API)

    cd server
    cp .env.example .env
    npm install
    npm start

Для перевірки маршрутів можна використати колекцію `server/api-tests.http` або `curl`.

## Змінні середовища (`server/.env`)

У репозиторії зберігається лише шаблон `server/.env.example`, а файл `.env` виключено через `.gitignore`:

| Змінна | Призначення |
| :--- | :--- |
| `PORT` | Порт, на якому запускається Express-сервер |
| `CORS_ORIGIN` | Дозволене джерело (URL клієнта) для CORS-запитів |
| `NODE_ENV` | Режим роботи сервера (`development` / `production`) |
| `RATE_LIMIT_MAX` | Максимальна кількість запитів за хвилину з однієї IP-адреси |

## Маршрути REST API (`/api/v1`)

| Метод | Маршрут | Параметри | Можливі статуси | Опис |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | — | `200` | Перевірка стану сервера |
| `GET` | `/api/v1/courses` | `page`, `limit`, `status`, `search`, `sort` | `200`, `429` | Список курсів із пагінацією та фільтрацією |
| `GET` | `/api/v1/courses/:id` | `id` у URL | `200`, `404` | Отримання одного курсу |
| `POST` | `/api/v1/courses` | JSON-тіло (`title`, `shortDesc`, ...) | `201`, `400`, `409`, `422` | Створення нового курсу |
| `PATCH` / `PUT` | `/api/v1/courses/:id` | `id` у URL + JSON-тіло | `200`, `400`, `404`, `422` | Оновлення курсу |
| `DELETE` | `/api/v1/courses/:id` | `id` у URL | `204`, `404` | Видалення курсу |

Єдиний формат помилки API:

    {
      "error": {
        "code": "VALIDATION_ERROR",
        "message": "Помилка валідації вхідних даних.",
        "details": [{ "field": "title", "message": "..." }]
      }
    }

## Схема даних

Основна сутність — **Дисципліна (`Course`)**, яка містить зв'язаний перелік **Завдань (`CourseTask`)** (зв'язок 1 до багатьох):
- `Course`: `id` (унікальний рядок), `title` (назва), `shortDesc` (опис), `status` (`not-started` | `in-progress` | `completed`), `progress` (0–100), `deadline` (поточний фокус), `tasks` / `taskItems`.
- `CourseTask`: `text` (назва завдання), `done` (статус виконання `boolean`).

## Використання ШІ

Під час розробки використовувався ШІ-асистент **Gemini** для консультацій щодо налаштування Vite, суворої типізації TypeScript, декомпозиції React-компонентів, проєктування шарової архітектури Express та структурування документації. Усі рішення перевірено та протестовано локально й на розгорнутій версії.
