# Colbook

Веб-каталог книг поверх кастомного бэкенда на базе Gutendex (React 19, TypeScript, Redux Toolkit, SCSS, Vite). Проект сделан с акцентом на живой поиск с автодополнением, отмену гонок запросов, кэширование в сторе и редакторские подборки.

> Скриншоты ниже можно положить в репозиторий (например, в `docs/` или `public/`) и при необходимости заменить пути на актуальные ссылки деплоя.

![Главная страница Colbook](public/readImages/home.png)
![Выпадающий список подсказок поиска](docs/suggestions.png)

## Скрипты

npm run dev # Запуск dev-сервера Vite
npm run build # Проверка типов (tsc -b) и продакшен-сборка
npm run preview # Предпросмотр сборки
npm run test # Запуск тестов (Vitest)
npm run lint # Stylelint + ESLint + Prettier
npm run eslint # Автофикс ESLint
npm run stylelint # Автофикс Stylelint
npm run prettier # Форматирование Prettier
npm run commit # Интерактивный коммит через Commitizen

## Ключевые возможности и архитектура

- **Живой поиск с автодополнением (`SearchForm`)**
  - Раздельные таймеры `setTimeout`: быстрые подсказки (100 мс) и обновление основного запроса (150 мс).
  - Интеграция с серверным эндпоинтом `/books/suggest/` (`limit=7`) через `fetchSuggestions`.
  - Защита от race condition: `AbortController` (`thunkAPI.signal` / `abort()`), флаг `cancelled` и игнорирование `AbortError` при закрытии списка.
  - Кастомный dropdown с обработкой `mousedown` / `e.preventDefault()`, выбором элемента и кнопкой сворачивания стрелкой в футере без сброса строки поиска.
- **Управление состоянием и кэширование (`src/store/search`)**
  - Кэширование результатов поиска по ключу `${query}|${lang}|${topic}` и обновление кэша при догрузке страниц (`fetchMoreBooks`).
  - Защита от дублирующих запросов через `condition` в `createAsyncThunk` (в том числе с учётом `pending`-статуса и React StrictMode).
  - Отдельные состояния для главного редакторского блока (`heroBooks`), полок главной страницы (`mainSections`), пагинации и модального окна книги (`BookModal`).
- **Редакторские разделы и устойчивость UI**
  - Главная витрина с `EditorialHero` и `HomeShelves`, архив подборок (`EditorialArchive`), статья подборки (`EditorialArticle`) и фильтрация по категориям (`CategoryList`, `CategoryHeader`).
  - `ErrorBoundary` вокруг ключевых блоков и модального окна, а также интеграция `@hawk.so/javascript` для трекинга ошибок.
- **Качество кода и окружение**
  - Строгая проверка типов (`tsc -b`), ESLint (включая `perfectionist`, `unused-imports`, `import`), Stylelint (`stylelint-order`, SCSS), Prettier, Husky + `lint-staged` и Commitizen.
  - Модульные тесты на Vitest + Testing Library (`src/test`).
  - Бэкенд/БД на Render: PostgreSQL 18.7 (`gutendex-db-2`, регион Frankfurt) и API-сервис Gutendex.

## Стек

- **Frontend**: React `^19.1.1`, React DOM `^19.1.1`, Redux Toolkit `^2.14.0`, React Redux `^9.3.1`, TypeScript `~5.8.3`, Vite `^7.1.7`, Sass `^1.108.0`, React Icons `^5.7.0`.
- **Линтинг и коммиты**: ESLint 9, Stylelint 16, Prettier 3, Husky 9, lint-staged 16, Commitizen.
- **Тесты**: Vitest 5, `@testing-library/react`, `@testing-library/jest-dom`, `jsdom`.

## Структура проекта

```text
src/
├── assets/
│   ├── fonts/
│   │   ├── BitcountSingle-VariableFont_CRSV,ELSH,ELXP,slnt,wght.ttf
│   │   ├── EBGaramond-VariableFont_wght.ttf
│   │   ├── Fondamento-Italic.ttf
│   │   ├── Fondamento-Regular.ttf
│   │   ├── NotoSerif-VariableFont_wdth,wght.ttf
│   │   └── fonts.scss
│   ├── images/
│   │   └── book-loader.png
│   └── react.svg
├── components/
│   ├── BookCard.tsx
│   ├── BookList.tsx
│   ├── BookModal.tsx
│   ├── CategoryHeader.tsx
│   ├── CategoryList.tsx
│   ├── CategoryShelf.tsx
│   ├── CollectionView.tsx
│   ├── EditorialArchive.tsx
│   ├── EditorialArticle.tsx
│   ├── EditorialHero.tsx
│   ├── ErrorBoundary.tsx
│   ├── Footer.tsx
│   ├── Header.tsx
│   ├── HeaderMenu.tsx
│   ├── HomeShelves.tsx
│   ├── Loader.tsx
│   ├── SearchForm/
│   │   ├── README.md
│   │   └── SearchForm.tsx
│   └── ui/
│       ├── BackButton.tsx
│       └── BookCover.tsx
├── constants/
│   └── editorialHero.ts
├── hooks/
│   ├── README.md
│   └── store.ts
├── scss/
│   ├── common.blocks/
│   │   ├── _book-modal.scss
│   │   ├── _book-rows.scss
│   │   ├── _books-list.scss
│   │   ├── _category-list.scss
│   │   ├── _category-shelf.scss
│   │   ├── _category-showcase.scss
│   │   ├── _editorial-archive.scss
│   │   ├── _editorial-article.scss
│   │   ├── _editorial-hero.scss
│   │   ├── _footer.scss
│   │   ├── _header.scss
│   │   ├── _loader.scss
│   │   ├── _logo-snow.scss
│   │   └── _search-bar.scss
│   └── styles.scss
├── store/
│   ├── index.ts
│   └── search/
│       ├── api.ts
│       ├── index.ts
│       ├── README.md
│       ├── slice.ts
│       ├── thunks.ts
│       └── types.ts
├── test/
│   └── setup.ts
├── types/
│   └── api.ts
├── utils/
│   └── formatAuthorName.ts
├── App.tsx
├── main.tsx
└── vite-env.d.ts
```
