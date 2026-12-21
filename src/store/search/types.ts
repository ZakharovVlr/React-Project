//src/store/search/types.ts
// это файл с описанием формы (shape) состояния этого slice'а, без какой-либо логики
import type { Book } from '../../types/api';

export type MainSectionsData = {
  classics: Book[];
  thrillers: Book[];
  loveStories: Book[];
  cookery: Book[];
};

export type SearchState = {
  searchQuery: string;
  language: string;
  topic: string;
  books: Book[];
  // поле для открытой в модалке книги
  activeBook: Book | null;
  loadingStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  error: string | null;
  cache: Record<string, { results: Book[]; next: string | null; count: number }>;
  nextUrl: string | null;
  isLoadingMore: boolean;
  totalCount: number;
  mainSections: MainSectionsData | null;
  mainSectionsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  mainSectionsError: string | null;
  heroBooks: Book[];
  heroBooksStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
  activeCollectionId: string | null;
  // подсказки автодополнения в поиске
  suggestions: Book[];
  suggestionsStatus: 'idle' | 'loading' | 'succeeded' | 'failed';
};

export const initialState: SearchState = {
  searchQuery: '',
  language: '',
  topic: '',
  books: [],
  activeBook: null,
  loadingStatus: 'idle',
  error: null,
  cache: {},
  nextUrl: null,
  isLoadingMore: false,
  totalCount: 0,
  mainSections: null,
  mainSectionsStatus: 'idle',
  mainSectionsError: null,
  heroBooks: [],
  heroBooksStatus: 'idle',
  activeCollectionId: null,
  suggestions: [],
  suggestionsStatus: 'idle',
};
