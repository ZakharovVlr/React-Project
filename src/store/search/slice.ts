//src/store/search/slice.ts
import { createSlice } from '@reduxjs/toolkit';

import {
  fetchBooks,
  fetchHeroBooks,
  fetchMoreBooks,
  fetchMainPageSections,
  fetchSuggestions,
  fetchBookById,
} from './thunks';
import { initialState } from './types';

import type { Book } from '../../types/api';
import type { PayloadAction } from '@reduxjs/toolkit';
//createSlice — функция из Redux Toolkit («создать кусок хранилища»)
export const bookSlice = createSlice({
  name: 'search', //Это префикс (имя раздела). Из-за того, что тут написано 'search', Redux Toolkit автоматически склеит его с именем функции ниже и создаст строку типа 'search/setSearchQuery'
  initialState, //пустые массивы books, heroBooks, cache, строку поиска searchQuery и т. д.
  reducers: {
    setSearchQuery: (state, action: PayloadAction<string>) => {
      state.searchQuery = action.payload;
    },
    setLanguage: (state, action: PayloadAction<string>) => {
      state.language = action.payload;
    },
    setTopic: (state, action: PayloadAction<string>) => {
      state.topic = action.payload;
    },
    // Экшен для записи выбранной книги (для модального окна)
    setActiveBook: (state, action: PayloadAction<Book | null>) => {
      state.activeBook = action.payload;
    },
    setActiveCollectionId: (state, action: PayloadAction<string | null>) => {
      state.activeCollectionId = action.payload;
    },
    clearSuggestions: (state) => {
      state.suggestions = [];
      state.suggestionsStatus = 'idle';
    },
  },
  // 1. Добавляем «окошки выдачи» (селекторы) для всех основных полей слайса
  selectors: {
    selectSearchQuery: (state) => state.searchQuery,
    selectLanguage: (state) => state.language,
    selectTopic: (state) => state.topic,
    selectBooks: (state) => state.books,
    selectActiveBook: (state) => state.activeBook,
    selectLoadingStatus: (state) => state.loadingStatus,
    selectError: (state) => state.error,
    selectNextUrl: (state) => state.nextUrl,
    selectIsLoadingMore: (state) => state.isLoadingMore,
    selectTotalCount: (state) => state.totalCount,
    selectMainSections: (state) => state.mainSections,
    selectMainSectionsStatus: (state) => state.mainSectionsStatus,
    selectMainSectionsError: (state) => state.mainSectionsError,
    selectHeroBooks: (state) => state.heroBooks,
    selectHeroBooksStatus: (state) => state.heroBooksStatus,
    selectActiveCollectionId: (state) => state.activeCollectionId,
    selectSuggestions: (state) => state.suggestions,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchBooks.pending, (state) => {
        state.loadingStatus = 'loading';
        state.error = null;
      })
      .addCase(fetchBooks.fulfilled, (state, action) => {
        state.loadingStatus = 'succeeded';
        state.books = action.payload.results;
        state.nextUrl = action.payload.next; // Сохраняем ссылку на 2-ю страницу
        state.totalCount = action.payload.count;

        if (!action.payload.fromCache) {
          state.cache[action.payload.cacheKey] = {
            results: action.payload.results,
            next: action.payload.next,
            count: action.payload.count,
          };
        }
      })
      .addCase(fetchBooks.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.loadingStatus = 'failed';
        state.error = action.payload ?? 'Произошла неизвестная ошибка';
      })

      // Обработка кнопки «Показать еще»
      .addCase(fetchMoreBooks.pending, (state) => {
        state.isLoadingMore = true;
      })
      .addCase(fetchMoreBooks.fulfilled, (state, action) => {
        state.isLoadingMore = false;
        state.books = [...state.books, ...action.payload.results];
        state.nextUrl = action.payload.next;

        const cacheKey = `${state.searchQuery}|${state.language}|${state.topic}`;
        if (state.cache[cacheKey]) {
          state.cache[cacheKey] = {
            results: state.books,
            next: state.nextUrl,
            count: state.totalCount,
          };
        }
      })
      .addCase(fetchMoreBooks.rejected, (state) => {
        state.isLoadingMore = false;
      })

      // Обработка полок на главной странице
      .addCase(fetchMainPageSections.pending, (state) => {
        state.mainSectionsStatus = 'loading';
        state.mainSectionsError = null;
      })
      .addCase(fetchMainPageSections.fulfilled, (state, action) => {
        state.mainSectionsStatus = 'succeeded';
        state.mainSections = action.payload;
      })
      .addCase(fetchMainPageSections.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.mainSectionsStatus = 'failed';
        state.mainSectionsError = action.payload ?? 'Ошибка загрузки подборок';
      })
      // Обработка книг для главного редакторского блока
      .addCase(fetchHeroBooks.pending, (state) => {
        state.heroBooksStatus = 'loading';
      })
      .addCase(fetchHeroBooks.fulfilled, (state, action) => {
        state.heroBooksStatus = 'succeeded';
        state.heroBooks = action.payload;
      })
      .addCase(fetchHeroBooks.rejected, (state, action) => {
        if (action.meta.aborted) {
          state.heroBooksStatus = 'idle';
          return;
        }
        state.heroBooksStatus = 'failed';
      })

      // Обработка подсказок автодополнения
      .addCase(fetchSuggestions.pending, (state) => {
        state.suggestionsStatus = 'loading';
      })
      .addCase(fetchSuggestions.fulfilled, (state, action) => {
        state.suggestionsStatus = 'succeeded';
        state.suggestions = action.payload;
      })
      .addCase(fetchSuggestions.rejected, (state, action) => {
        if (action.meta.aborted) return;
        state.suggestionsStatus = 'failed';
        state.suggestions = [];
      })
      .addCase(fetchBookById.fulfilled, (state, action) => {
        state.activeBook = action.payload;
      });
  },
});

export const {
  setSearchQuery,
  setLanguage,
  setTopic,
  setActiveBook,
  setActiveCollectionId,
  clearSuggestions,
} = bookSlice.actions;

// 2. Достаём и экспортируем все селекторы наружу
export const {
  selectSearchQuery,
  selectLanguage,
  selectTopic,
  selectBooks,
  selectActiveBook,
  selectLoadingStatus,
  selectError,
  selectNextUrl,
  selectIsLoadingMore,
  selectTotalCount,
  selectMainSections,
  selectMainSectionsStatus,
  selectMainSectionsError,
  selectHeroBooks,
  selectHeroBooksStatus,
  selectActiveCollectionId,
  selectSuggestions,
} = bookSlice.selectors;

export default bookSlice.reducer;
