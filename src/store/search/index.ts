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

export { initialState } from './types';
export type { SearchState, MainSectionsData } from './types';
