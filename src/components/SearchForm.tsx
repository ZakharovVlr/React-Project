{
  /*
   src/components/SearchForm.tsx
*/
}
import { useEffect, useState, useRef } from 'react';

import { useAppDispatch, useAppSelector } from '../hooks/store';
import {
  setSearchQuery,
  clearSuggestions,
  fetchSuggestions,
} from '../store/search/index';

// Импортируем синхронный экшен ввода и асинхронный экшен запроса
import type { ReactElement, SubmitEvent, SyntheticEvent, ChangeEvent } from 'react';

export default function SearchForm(): ReactElement {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector((state) => state.search.searchQuery);
  const suggestions = useAppSelector((state) => state.search.suggestions);
  const [inputValue, setInputValue] = useState(searchQuery);
  const [isOpen, setIsOpen] = useState<boolean>(false); // Открыт ли выпадающий список
  const formRef = useRef<HTMLFormElement>(null); // Ссылка на форму для отслеживания кликов снаружи

  useEffect(() => {
    //Как только пользователь ввел минимум 1 символ
    if (inputValue.trim().length < 1) {
      dispatch(clearSuggestions());
      setIsOpen(false);
      return;
    }

    let promise: { abort: () => void; unwrap: () => Promise<unknown> } | null = null;

    const timer = setTimeout(() => {
      promise = dispatch(fetchSuggestions(inputValue));
      promise
        .unwrap()
        .then(() => setIsOpen(true))
        .catch(() => {
          // Отменённый запрос (AbortError) или ошибка сети — просто не открываем список
        });
    }, 100);

    return (): void => {
      clearTimeout(timer);
      promise?.abort();
    };
  }, [inputValue, dispatch]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent): void => {
      if (formRef.current && !formRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return (): void => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== searchQuery) {
        dispatch(setSearchQuery(inputValue));
      }
    }, 350);

    return (): void => clearTimeout(timer);
  }, [inputValue, searchQuery, dispatch]);

  // 1. Обработчик изменения (onChange)
  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    setInputValue(e.target.value);
  };

  // 2. Обработчик отправки формы по Enter (onSubmit)
  const handleSubmit = (e: SubmitEvent<HTMLFormElement>): void => {
    e.preventDefault();
    dispatch(setSearchQuery(inputValue));
    setIsOpen(false);
  };

  // 3. Обработчик сброса формы (onReset)
  const handleReset = (e: SyntheticEvent<HTMLFormElement>): void => {
    e.preventDefault();
    setInputValue('');
    dispatch(setSearchQuery(''));
    dispatch(clearSuggestions());
    setIsOpen(false);
  };

  return (
    <form
      ref={formRef}
      className='search-bar'
      onSubmit={handleSubmit}
      onReset={handleReset}
    >
      <input
        type='text'
        className='search-bar__input'
        value={inputValue}
        onChange={handleChange}
        placeholder='Книги, авторы, жанры'
        autoComplete='off'
        onFocus={() => {
          if (suggestions.length > 0) setIsOpen(true);
        }}
      />
      {isOpen && suggestions.length > 0 && (
        <ul className='search-bar__suggestions'>
          {suggestions.map((book) => (
            <li
              key={book.id}
              className='search-bar__suggestion-item'
              onClick={() => {
                setInputValue(book.title);
                dispatch(setSearchQuery(book.title));
                setIsOpen(false);
              }}
            >
              <span className='search-bar__suggestion-title'>{book.title}</span>
              {book.authors[0] && (
                <span className='search-bar__suggestion-author'>
                  {book.authors[0].name}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      {inputValue && (
        <button
          type='reset'
          className='search-bar__clear-btn'
          aria-label='Очистить поиск'
        >
          ✕
        </button>
      )}
    </form>
  );
}
