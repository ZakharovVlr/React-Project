//src/store/search/search.ts
//Этот файл собирает всё из папки search и отдает наружу.

export { default } from './slice';
export {
  bookSlice,
  setSearchQuery,
  setLanguage,
  setTopic,
  setActiveBook,
  setActiveCollectionId,
  clearSuggestions,
} from './slice';

export {
  fetchBooks,
  fetchHeroBooks,
  fetchMoreBooks,
  fetchMainPageSections,
  fetchSuggestions,
} from './thunks';
//ре-экспорт селекторов
export {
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
} from './slice';

export { initialState } from './types';
export type { SearchState, MainSectionsData } from './types';
