# WEB_PROJECT — Навчальний трекер дисциплін (Vite + TypeScript)

Вебзастосунок для відстеження прогресу з навчальних дисциплін (Каталог курсів, чекліст завдань у модальному вікні, пошук та фільтрація за статусом, збереження прогресу в localStorage та перемикання теми).

## Стек технологій

- HTML5 / CSS3 (дизайн-токени HSL, Grid/Flexbox, адаптивна верстка)
- TypeScript (strict: true) — типізація предметної області, станів завантаження (LoadState) та валідація даних із courses.json через type guards
- Vite — багатосторінкова продакшн-збірка (index.html, catalog.html, contact.html)
- ESLint + Prettier — статичний аналіз та єдине форматування коду
- GitHub Actions + GitHub Pages — автоматичний CI/CD деплой при оновленні гілки main

## Команди для запуску та перевірки

1. Встановлення залежностей: npm install
2. Запуск локального dev-сервера: npm run dev
3. Перевірка типів TypeScript: npm run typecheck
4. Перевірка лінтером ESLint: npm run lint
5. Форматування коду Prettier: npm run format
6. Продакшн-збірка проєкту в папку dist/: npm run build
7. Локальний перегляд продакшн-збірки: npm run preview

## Демо

Опублікована версія: [https://025682-dot.github.io/WEB_PROJECT/](https://025682-dot.github.io/WEB_PROJECT/)


.
.
.-----
