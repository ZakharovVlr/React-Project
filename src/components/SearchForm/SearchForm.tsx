// src/components/SearchForm.tsx

import { useEffect, useState, useRef } from 'react';

import { useAppDispatch, useAppSelector } from '../../hooks/store';
import {
  setSearchQuery,
  clearSuggestions,
  selectSearchQuery,
  selectSuggestions,
} from '../../store/search/slice';
import { fetchSuggestions } from '../../store/search/thunks';

import type { ReactElement, SubmitEvent, SyntheticEvent, ChangeEvent } from 'react';

export default function SearchForm(): ReactElement {
  const dispatch = useAppDispatch();
  const searchQuery = useAppSelector(selectSearchQuery);
  const suggestions = useAppSelector(selectSuggestions);
  const [inputValue, setInputValue] = useState(searchQuery);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const formRef = useRef<HTMLFormElement>(null);
  const isTypingRef = useRef(false);

  useEffect(() => {
    if (inputValue.trim().length < 1) {
      dispatch(clearSuggestions());
      setIsOpen(false);
      return;
    }

    if (!isTypingRef.current) return;

    let cancelled = false;
    let promise: ReturnType<typeof dispatch> | null = null;

    const timer = setTimeout(() => {
      const req = dispatch(fetchSuggestions(inputValue));
      promise = req as unknown as ReturnType<typeof dispatch>;
      req
        .unwrap()
        .then(() => {
          if (!cancelled && isTypingRef.current) setIsOpen(true);
        })
        .catch((err: unknown) => {
          if (cancelled) return;
          const isAbort = err instanceof Error && err.name === 'AbortError';
          if (!isAbort) setIsOpen(false);
        });
    }, 100);

    return (): void => {
      cancelled = true;
      clearTimeout(timer);
      (promise as { abort?: () => void } | null)?.abort?.();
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
    const timer = setTimeout(() => {
      if (inputValue !== searchQuery) {
        dispatch(setSearchQuery(inputValue));
      }
    }, 150);

    return (): void => clearTimeout(timer);
  }, [inputValue, searchQuery, dispatch]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>): void => {
    isTypingRef.current = true;
    setInputValue(e.target.value);
  };

  const handleSubmit = (e: SubmitEvent<HTMLFormElement>): void => {
    isTypingRef.current = false;
    e.preventDefault();
    dispatch(setSearchQuery(inputValue));
    setIsOpen(false);
  };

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
              onMouseDown={(e) => {
                e.preventDefault();
                isTypingRef.current = false;
                dispatch(clearSuggestions());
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
          <li className='search-bar__suggestions-footer'>
            <button
              type='button'
              className='search-bar__toggle-btn'
              aria-expanded={isOpen}
              aria-label='Скрыть подсказки'
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => setIsOpen(false)}
            >
              <svg
                xmlns='http://www.w3.org/2000/svg'
                viewBox='0 0 24 24'
                height='24px'
                width='24px'
                fill='currentColor'
                aria-hidden='true'
              >
                <path d='M6.4,13.4L5,12l7-7l7,7l-1.4,1.4L12,7.82L6.4,13.4Z' />
              </svg>
            </button>
          </li>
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
