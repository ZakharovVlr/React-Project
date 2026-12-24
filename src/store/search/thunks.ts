//src/store/search/thunks.ts
//сетевой слой: все асинхронные запросы к API, обёрнутые в createAsyncThunk
import { createAsyncThunk } from '@reduxjs/toolkit';

import { BASE_URL, handleThunkError } from './api';

import type { Book, APIResponse } from '../../types/api';
import type { RootState } from '../index';
import type { MainSectionsData } from './types';

export const fetchBooks = createAsyncThunk<
  APIResponse & { cacheKey: string; fromCache: boolean },
  void,
  { rejectValue: string }
>('search/fetchBooks', async (_, thunkAPI) => {
  const state = thunkAPI.getState() as RootState;
  const query = state.search.searchQuery;
  const lang = state.search.language;
  const topic = state.search.topic;

  const cacheKey = `${query}|${lang}|${topic}`;
  const cached = state.search.cache[cacheKey];

  if (cached) {
    // Данные уже есть — отдаём их без похода на сервер
    return {
      count: cached.count,
      next: cached.next,
      previous: null,
      results: cached.results,
      cacheKey,
      fromCache: true,
    };
  }

  try {
    const params = new URLSearchParams();
    if (query) params.append('search', query);
    if (lang) params.append('languages', lang);
    if (topic) params.append('topic', topic);

    const response = await fetch(`${BASE_URL}/books/?${params.toString()}`, {
      signal: thunkAPI.signal,
    });

    if (!response.ok) {
      return thunkAPI.rejectWithValue('Не удалось загрузить книги с сервера');
    }

    const data = (await response.json()) as APIResponse;
    return { ...data, cacheKey, fromCache: false };
  } catch (error) {
    return handleThunkError(error, thunkAPI, 'Сбой сети, сервер недоступен');
  }
});

export const fetchHeroBooks = createAsyncThunk<
  Book[],
  number[], // Принимаем массив ID книг из вашего конфига EDITORIAL_HERO_DATA.bookIds
  { rejectValue: string }
>(
  'search/fetchHeroBooks',
  async (ids, thunkAPI) => {
    const state = thunkAPI.getState() as RootState;
    if (state.search.heroBooks.length > 0) {
      return state.search.heroBooks;
    }

    try {
      const response = await fetch(`${BASE_URL}/books/?ids=${ids.join(',')}`, {
        signal: thunkAPI.signal,
      });

      if (!response.ok) {
        return thunkAPI.rejectWithValue('Не удалось загрузить книги для главного блока');
      }

      const data = (await response.json()) as APIResponse;
      const sortedBooks = [...data.results].sort(
        (a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)
      );
      return sortedBooks;
    } catch (error) {
      return handleThunkError(error, thunkAPI, 'Ошибка сети при загрузке подборок');
    }
  }, // <-- Закрыли async-функцию и поставили запятую!
  {
    condition: (_, { getState }) => {
      const { search } = getState() as RootState;
      // Не запускаем повторно, если книги уже загружены или запрос прямо сейчас в полёте
      return search.heroBooks.length === 0 && search.heroBooksStatus !== 'loading';
    },
  }
);

export const fetchMoreBooks = createAsyncThunk<
  APIResponse,
  string, // Тип аргумента, который мы передаём при вызове (это ссылка nextUrl)
  { rejectValue: string }
>('search/fetchMoreBooks', async (nextUrl, thunkAPI) => {
  try {
    // Защита от Mixed Content: меняем http:// на https://, если сервер вернул http
    const secureUrl = nextUrl.replace(/^http:\/\//i, 'https://');
    // Прокидываем сигнал отмены, чтобы прерывать запрос при размонтировании или новом вызове
    const response = await fetch(secureUrl, { signal: thunkAPI.signal });

    if (!response.ok) {
      return thunkAPI.rejectWithValue('Ошибка загрузки');
    }

    const data = (await response.json()) as APIResponse;
    return data;
  } catch (error) {
    return handleThunkError(error, thunkAPI, 'Сбой сети при подгрузке книг');
  }
});

export const fetchMainPageSections = createAsyncThunk<
  MainSectionsData,
  void,
  { rejectValue: string; state: RootState }
>(
  'search/fetchMainPageSections',
  async (_, thunkAPI) => {
    const state = thunkAPI.getState();
    if (state.search.mainSections) {
      return state.search.mainSections;
    }

    try {
      // Каждому ключу секции соответствует свой topic-запрос к Gutendex
      const sections: { key: keyof MainSectionsData; topic: string }[] = [
        { key: 'classics', topic: 'classic' },
        { key: 'thrillers', topic: 'horror' },
        { key: 'loveStories', topic: 'romance' },
        { key: 'cookery', topic: 'cooking' },
      ];

      const responses = await Promise.all(
        sections.map(({ topic }) =>
          fetch(`${BASE_URL}/books/?topic=${topic}`, { signal: thunkAPI.signal })
        )
      );

      if (responses.some((response) => !response.ok)) {
        return thunkAPI.rejectWithValue('Не удалось загрузить подборки книг');
      }

      const datasets = await Promise.all(
        responses.map((response) => response.json() as Promise<APIResponse>)
      );

      const result = {} as MainSectionsData;
      sections.forEach(({ key }, index) => {
        result[key] = datasets[index].results;
      });

      return result;
    } catch (error) {
      return handleThunkError(error, thunkAPI, 'Ошибка сети при загрузке подборок');
    }
  },
  // 3-й аргумент: Фейс-контроль перед запуском санки
  {
    condition: (_, { getState }) => {
      const { search } = getState();
      // Если подборки уже загружены ИЛИ прямо сейчас грузятся — запрещаем запуск
      if (search.mainSections || search.mainSectionsStatus === 'loading') {
        return false;
      }
      return true;
    },
  }
);

export const fetchSuggestions = createAsyncThunk<
  Book[],
  string,
  { rejectValue: string }
>('search/fetchSuggestions', async (query, thunkAPI) => {
  const trimmed = query.trim();
  if (trimmed.length < 1) return [];

  try {
    const url = `${BASE_URL}/books/suggest/?q=${encodeURIComponent(trimmed)}&limit=7`;
    const response = await fetch(url, { signal: thunkAPI.signal });

    if (!response.ok) {
      return thunkAPI.rejectWithValue('Не удалось загрузить подсказки');
    }

    return (await response.json()) as Book[];
  } catch (error) {
    return handleThunkError(error, thunkAPI, 'Сбой сети при загрузке подсказок');
  }
});

export const fetchBookById = createAsyncThunk<Book, number, { rejectValue: string }>(
  'search/fetchBookById',
  async (bookId, thunkAPI) => {
    try {
      const response = await fetch(`${BASE_URL}/books/${bookId}/`, {
        signal: thunkAPI.signal,
      });

      if (!response.ok) {
        return thunkAPI.rejectWithValue('Книга не найдена');
      }

      return (await response.json()) as Book;
    } catch (error) {
      return handleThunkError(error, thunkAPI, 'Ошибка сети при загрузке книги');
    }
  }
);
