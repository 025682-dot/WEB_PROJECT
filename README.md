# CourseFlow — Навчальний трекер дисциплін 

Вебзастосунок для відстеження прогресу з навчальних дисциплін .

StudyTrack  — це повноцінний навчальний вебзастосунок для студентів, створений для зручного обліку семестрових дисциплін та контролю прогресу виконання практичних і лабораторних робіт. Користувач може шукати предмети за назвою, фільтрувати їх за статусом, переглядати деталі курсу, додавати нові дисципліни через форму з валідацією, перемикати світлу й темну теми та зберігати свій прогрес. Проєкт побудовано на стеку React 19 + TypeScript (Vite) на клієнті та Node.js + Express REST API на сервері.

## Стек технологій

- HTML5 / CSS3 (дизайн-токени HSL, Grid/Flexbox, адаптивна верстка)
- TypeScript (strict: true) — типізація предметної області, станів завантаження (LoadState) та валідація даних із courses.json через type guards
- Vite — багатосторінкова продакшн-збірка (index.html, catalog.html, contact.html)
- ESLint + Prettier — статичний аналіз та єдине форматування коду
- GitHub Actions + GitHub Pages — автоматичний CI/CD деплой при оновленні гілки main

## Стек технологій та архітектура

- **Клієнт (React + TypeScript):** React 19, `react-router-dom` (`HashRouter`), суворий TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), власні хуки (`useTheme`, `useCourses` з `AbortController`), runtime type guards (`src/validation.ts`).
- **Верстка та стилі:** HTML5, CSS3 (адаптивна сітка, градієнтні шапки карток, прогрес-бари, світла та темна теми).
- **Збірка та якість коду:** Vite (`base: '/WEB_PROJECT/'`), ESLint, Prettier, CI/CD через GitHub Actions (`.github/workflows/deploy.yml`).
- **Сервер (Node.js + Express):** ESM-модулі (`"type": "module"`), `express`, `cors`, `dotenv`, `express-rate-limit` (порт `3001`), багатошарова архітектура в `server/src/`.

## Етапи розробки (ПР № 3 – ЛР № 8)

1. **ПР № 3:** Базова HTML5-розмітка та CSS3-стилізація сторінок і карток дисциплін.
2. **ПР № 4:** Інтерактивність на чистому JavaScript — пошук, фільтрація за статусом, перемикання теми та збереження прогресу в `localStorage`.
3. **ПР № 5:** Асинхронне завантаження 7 навчальних дисциплін через `fetch` із `public/data/courses.json`, прогрес-бари та детальне модальне вікно.
4. **ПР № 6:** Збирач Vite, суворий TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), `src/types/course.ts`, `src/validation.ts`, ESLint, Prettier та автодеплой на GitHub Pages (збережено у гілці `backup-lr6` та тегу `v1.0-lr6`).
5. **ЛР № 7:** Перехід на React 19 та `HashRouter`, власні хуки `useTheme` і `useCourses`, типізовані компоненти та сторінки (`lr7-react` -> `main`).
6. **ЛР № 8:** Серверний REST API на Node.js + Express у папці `server/` з CRUD, пагінацією, фільтрацією, сортуванням, валідацією (`422`), обробкою помилок і rate limit (`lr8-api` -> `main`).

Структура каталогів

```text
WEB_PROJECT/
├── .github/workflows/deploy.yml
├── public/data/courses.json
├── src/
│   ├── components/
│   │   ├── Header.tsx
│   │   ├── Layout.tsx
│   │   ├── CourseCard.tsx
│   │   ├── CourseList.tsx
│   │   ├── CourseForm.tsx
│   │   └── CourseModal.tsx
│   ├── hooks/
│   │   ├── useTheme.ts
│   │   └── useCourses.ts
│   ├── pages/
│   │   ├── HomePage.tsx
│   │   ├── CatalogPage.tsx
│   │   ├── CourseDetailsPage.tsx
│   │   ├── ContactPage.tsx
│   │   └── NotFoundPage.tsx
│   ├── types/course.ts
│   ├── utils/courseHelpers.ts
│   ├── validation.ts
│   └── main.tsx
└── server/
    ├── src/
    │   ├── config/env.js
    │   ├── controllers/coursesController.js
    │   ├── middlewares/
    │   │   ├── requestLogger.js
    │   │   ├── validateCourse.js
    │   │   └── errorHandler.js
    │   ├── routes/coursesRoutes.js
    │   ├── services/coursesService.js
    │   ├── storage/coursesStorage.js
    │   └── utils/AppError.js
    ├── .env.example
    ├── api-tests.http
    └── package.json



## Дерево компонентів React та стан

App (HashRouter)
 └── Layout
      ├── Header
      └── Routes
           ├── HomePage (/)
           ├── CatalogPage (/catalog)  <-- Стан: searchQuery, statusFilter, modalCourseId
           │    ├── Пошук та фільтри (props: значення і обробники)
           │    ├── CourseList (без власного стану, props: список, key={course.id})
           │    │    └── CourseCard (.card-content, прогрес і статус)
           │    ├── CourseForm (контрольована форма з валідацією)
           │    └── CourseModal (перегляд і оновлення прогресу)
           ├── CourseDetailsPage (/courses/:id)
           ├── ContactPage (/contact)
           └── NotFoundPage (*)


## Серверний REST API (`server/`, порт `3001`)

- `GET /api/v1/health` — перевірка стану сервера (`200`)
- `GET /api/v1/courses` — список курсів з підтримкою `page`, `limit`, `status`, `search`, `sort` (`200`)
- `GET /api/v1/courses/:id` — отримання курсу за `id` (`200` або `404`)
- `POST /api/v1/courses` — створення курсу з валідацією (`201` або `422`)
- `PATCH /api/v1/courses/:id` — оновлення курсу або прогресу (`200`, `404` або `422`)
- `DELETE /api/v1/courses/:id` — видалення курсу за `id` (`204` або `404`)
- Ланцюжок обробки: `requestLogger` -> `rateLimit` (`429`) -> `coursesRoutes` -> `validateCourse` (`422`) -> `coursesController` -> `coursesService` -> `coursesStorage` -> `errorHandler`

## Команди для запуску та перевірки

- Встановлення залежностей клієнта: `npm install`
- Запуск локального dev-сервера: `npm run dev`
- Перевірка лінтера ESLint: `npm run lint`
- Продакшн-збірка проєкту: `npm run build`
- Запуск сервера API (`server/`): скопіювати `.env.example` у `.env`, виконати `npm install` та `npm start`
- Перевірка запитів до API: `server/api-tests.http` або `curl -i http://localhost:3001/api/v1/courses`           









