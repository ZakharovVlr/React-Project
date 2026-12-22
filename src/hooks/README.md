# Типизированные хуки Redux (`src/hooks/store.ts`)

Этот файл создаёт обёртки (`useAppDispatch` и `useAppSelector`) над стандартными хуками библиотеки `react-redux`, чтобы научить TypeScript понимать структуру именно нашего хранилища (`store`).

В актуальном варианте используется современный API `react-redux` (`.withTypes<...>()`), убран устаревший `TypedUseSelectorHook`, а импорт сокращён до `../store`.

## Что изменилось и почему

| Было                                                                           | Стало                                                                 | Зачем это нужно                                                                                                                                  |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `export const useAppDispatch = (): AppDispatch => useDispatch<AppDispatch>();` | `export const useAppDispatch = useDispatch.withTypes<AppDispatch>();` | Нативный способ RTK / React-Redux задать типы для `dispatch`, без ручной обёртки-функции и лишнего дублирования сигнатуры.                       |
| `export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;`  | `export const useAppSelector = useSelector.withTypes<RootState>();`   | `TypedUseSelectorHook` считается устаревшим (deprecated) в актуальном `react-redux`; `.withTypes` короче и согласован с `useDispatch.withTypes`. |
| `import type { RootState, AppDispatch } from '../store/index';`                | `import type { AppDispatch, RootState } from '../store';`             | Не привязывает импорт к конкретному имени файла `index`, путь короче и чище.                                                                     |
| `import type { TypedUseSelectorHook } from 'react-redux';`                     | Удалён                                                                | Больше не нужен после перехода на `useSelector.withTypes<RootState>()`.                                                                          |

> **Ограничение совместимости:** метод `.withTypes()` появился в `react-redux` начиная с v9.1. Если в проекте используется более ранняя версия, старый вариант с `TypedUseSelectorHook` остаётся рабочим фолбэком.

## Актуальный код

```ts
// src/hooks/store.ts
import { useDispatch, useSelector } from 'react-redux';

import type { AppDispatch, RootState } from '../store';

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();
```

## Возможные вопросы на собеседовании по этому файлу

1. **Зачем создавать `useAppDispatch` и `useAppSelector`, если в `react-redux` уже есть обычные `useDispatch` и `useSelector`?**
   - _Ответ:_ Стандартные хуки из `react-redux` ничего не знают о структуре хранилища конкретного проекта. Без обёрток пришлось бы в каждом компоненте вручную указывать тип `state: RootState`, а обычный `useDispatch` не понимает асинхронные санки (`createAsyncThunk`) и вызывает ошибки TypeScript при их вызове.

2. **Зачем в импортах написано `import type` вместо обычного `import`?**
   - _Ответ:_ Ключевое слово `type` говорит сборщику (Vite / TypeScript), что мы импортируем только «чертёж» (тип), который существует только на этапе проверки кода и полностью удаляется при сборке в JavaScript. Также это предотвращает циклические зависимости между файлами `hooks/store.ts` и `store/index.ts`.

3. **Почему мы ушли от `TypedUseSelectorHook` к `useSelector.withTypes<RootState>()`?**
   - _Ответ:_ В современном `react-redux` (9.1+) `.withTypes()` — рекомендуемый паттерн от авторов библиотеки. Он унифицирует создание типизированных хуков для `dispatch` и `selector`, снижает бойлерплейт и избавляет от необходимости тащить отдельный тип `TypedUseSelectorHook`.

## Атомарный разбор кода (слово за словом)

### Строка 1. Импорт стандартных хуков

```ts
import { useDispatch, useSelector } from 'react-redux';
```

- **`import { ... } from 'react-redux'`** — встроенный синтаксис JavaScript. Достаёт готовые функции из установленного пакета `react-redux` (библиотека-мост между React и Redux).
- **`useDispatch`** — встроенный хук `react-redux`. Возвращает функцию `dispatch` («пульт управления»), через которую компоненты отправляют приказы (экшены) в хранилище.
- **`useSelector`** — встроенный хук `react-redux`. Позволяет компоненту подписаться на хранилище и достать из него нужные данные (например, список книг).

### Строка 3. Импорт типов (чертежей)

```ts
import type { AppDispatch, RootState } from '../store';
```

- **`import type`** — специальная конструкция **TypeScript**. Означает: «Забери из файла только описание типов, не тащи реальный исполняемый код».
  - _Что будет, если убрать слово `type`:_ В строгой конфигурации ESLint (`@typescript-eslint/consistent-type-imports`) линтер выдаст ошибку, а сборщик может создать циклическую зависимость между хранилищем и хуками.
- **`../store`** — путь к точке входа хранилища (`src/store/index.ts`). Суффикс `/index` убран, чтобы не завязываться на имя файла при рефакторинге.
- **`RootState`** — собственный тип, экспортируемый из `src/store/index.ts`. Описывает форму всего объекта хранилища целиком (включая ветку `search`).
- **`AppDispatch`** — собственный тип из `src/store/index.ts`. Описывает, какие именно команды (синхронные экшены и асинхронные санки вроде `fetchBooks`) умеет принимать `dispatch`.

### Строка 5. Типизированный хук отправки команд (`useAppDispatch`)

```ts
export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
```

- **`export const useAppDispatch`** — создаём и экспортируем хук `useAppDispatch` (префикс `use` обязателен по правилам хуков React).
- **`= useDispatch.withTypes<AppDispatch>()`** — вызываем фабричный метод `.withTypes`, передавая в угловых скобках `<AppDispatch>` тип нашего диспетчера. На выходе получаем готовый хук, который уже знает о middleware `thunk`, `rejectValue` и типах экшенов хранилища.
  - _Что будет, если использовать в компонентах обычный `useDispatch()` вместо `useAppDispatch()`:_ При попытке написать `dispatch(fetchBooks())` TypeScript выдаст ошибку, так как базовый `useDispatch` не привязан к `AppDispatch` нашего проекта.

### Строка 6. Типизированный хук чтения данных (`useAppSelector`)

```ts
export const useAppSelector = useSelector.withTypes<RootState>();
```

- **`export const useAppSelector`** — создаём и экспортируем типизированный хук `useAppSelector`.
- **`= useSelector.withTypes<RootState>()`** — привязываем стандартный `useSelector` к корневому типу `RootState` через `.withTypes`. В отличие от прежнего варианта с `TypedUseSelectorHook<RootState>`, нам не нужно отдельно импортировать этот тип и писать ручную аннотацию переменной.
  - _Что будет, если использовать в компонентах обычный `useSelector((state) => state.search.books)`:_ TypeScript пометит `state` как `unknown` (или не даст автодополнение по веткам хранилища), и придётся вручную писать `(state: RootState) => ...` в каждом месте.

## Связанные файлы

- **`src/store/index.ts`** — источник типов `RootState` и `AppDispatch`, которые импортируются сюда.
- **`src/components/SearchForm/SearchForm.tsx`**, **`src/components/BookList.tsx`**, **`src/components/EditorialHero.tsx`**, **`src/components/HomeShelves.tsx`**, **`src/App.tsx`** — все основные компоненты проекта импортируют `useAppDispatch` и `useAppSelector` именно отсюда вместо прямого обращения к `react-redux`.
