# SearchForm — компонент живого поиска с автодополнением

Компонент отвечает за ввод поискового запроса, отображение выпадающего списка подсказок, его сворачивание, отправку поиска в Redux и сброс фильтра.

---

## 1. Возможные вопросы на собеседовании по этому файлу

1. **Зачем здесь два разных `setTimeout` (на 100 мс и 150 мс)? Что такое `debounce`?**
   - _Ответ:_ `debounce` (дребезг) — это откладывание выполнения функции до тех пор, пока пользователь не сделает паузу в действиях. Короткий таймер (100 мс) нужен для быстрого появления подсказок при наборе текста, а таймер на 150 мс — чтобы не дёргать основной поиск на каждом символе.

2. **Как решена проблема «гонки запросов» (Race Condition), когда ответ на старый запрос приходит позже нового?**
   - _Ответ:_ Используется отмена через `AbortController` в `createAsyncThunk` (`promise?.abort()` в cleanup) плюс локальный флаг `cancelled`. В `.catch()` игнорируется `AbortError`, чтобы отменённый запрос не закрывал актуальный список.

3. **Зачем нужен метод `.unwrap()` при вызове `dispatch(fetchSuggestions(...))`?**
   - _Ответ:_ По умолчанию `dispatch` thunk'а в Redux Toolkit возвращает разрешённый промис даже при ошибке. `.unwrap()` позволяет обработать успех и ошибку в `.then()` / `.catch()` и управлять локальным `isOpen`.

4. **Почему для закрытия выпадающего списка по клику снаружи используется `useRef` и событие `mousedown`, а по подсказкам — `onMouseDown` с `e.preventDefault()`?**
   - _Ответ:_ `useRef` даёт доступ к DOM-узлу `<form>` без лишних ререндеров. `mousedown` срабатывает раньше `blur`/`click`, а `e.preventDefault()` на пунктах списка и кнопке сворачивания не даёт фокусу сбиваться при взаимодействии с выпадающим меню.

5. **Зачем в `handleSubmit` и `handleReset` вызывать `e.preventDefault()`?**
   - _Ответ:_ Чтобы отменить перезагрузку страницы при отправке или сбросе формы в SPA.

---

## 2. Атомарный (построчный) разбор кода

### Импорты и хуки состояния

- `import { useEffect, useState, useRef } from 'react';` — стандартные хуки React для побочных эффектов, локального состояния и ссылки на DOM.
- `useAppDispatch` / `useAppSelector` — типизированные хуки из `src/hooks/store.ts`.
- `setSearchQuery`, `clearSuggestions`, `selectSearchQuery`, `selectSuggestions` — экшены и селекторы из `src/store/search/slice.ts`, а `fetchSuggestions` — санка из `src/store/search/thunks.ts`.
- `const [inputValue, setInputValue] = useState(searchQuery);` — локальный стейт поля ввода для мгновенного отклика при печати.
- `const [isOpen, setIsOpen] = useState<boolean>(false);` — управляет видимостью выпадающего списка подсказок.
- `const formRef = useRef<HTMLFormElement>(null);` — ссылка на `<form>` для проверки клика снаружи.

### Эффекты (`useEffect`)

1. **Эффект подсказок:**
   - При пустом `inputValue.trim()` очищает подсказки в сторе и закрывает список.
   - Запускает `fetchSuggestions(inputValue)` через 100 мс, при успехе открывает список (если эффект не отменён), при ошибке (кроме `AbortError`) закрывает.
   - В cleanup сбрасывает таймер, ставит `cancelled = true` и вызывает `abort()` у запущенного запроса.

2. **Эффект клика снаружи:**
   - По `mousedown` на `document` проверяет `formRef.current && !formRef.current.contains(event.target as Node)` и закрывает список.
   - В cleanup снимает слушатель.

3. **Эффект основного поиска:**
   - Через 150 мс проверяет `inputValue !== searchQuery` и диспатчит `setSearchQuery(inputValue)`.

### Обработчики событий формы

- `handleChange` — обновляет `inputValue`.
- `handleSubmit` — отменяет отправку по умолчанию, диспатчит `setSearchQuery(inputValue)` и закрывает список.
- `handleReset` — сбрасывает `inputValue`, `searchQuery`, `suggestions` и закрывает список.

### Разметка (JSX)

- `<form ref={formRef} className='search-bar' onSubmit={handleSubmit} onReset={handleReset}>` — корневая форма поиска.
- `<input ... autoComplete='off' onFocus={...} />` — отключает автодополнение браузера; при фокусе открывает список, если в сторе уже есть подсказки.
- `{isOpen && suggestions.length > 0 && (...)}` — рендерит `ul.search-bar__suggestions` с элементами `li.search-bar__suggestion-item` (выбор по `onMouseDown` с `e.preventDefault()`) и нижней кнопкой сворачивания `▴` (`li.search-bar__suggestions-footer` → `button.search-bar__toggle-btn`).
- `{inputValue && (<button type='reset' className='search-bar__clear-btn'>✕</button>)}` — кнопка полного сброса поиска.

---

## 3. Связанные файлы

- **`src/components/Header.tsx`** — родительский компонент, рендерящий `SearchForm`.
- **`src/store/search/slice.ts`** — состояние поиска (`searchQuery`, `suggestions`), экшены (`setSearchQuery`, `clearSuggestions`) и селекторы (`selectSearchQuery`, `selectSuggestions`).
- **`src/store/search/thunks.ts`** — асинхронный запрос подсказок (`fetchSuggestions`).
- **`src/hooks/store.ts`** — типизированные хуки `useAppDispatch` и `useAppSelector`.
- **`src/App.tsx`** — реагирует на изменение `searchQuery` и запускает загрузку основного списка книг.
- **`src/scss/common.blocks/search-bar.scss`** — стили формы, списка подсказок, футера со стрелкой и кнопки очистки.
