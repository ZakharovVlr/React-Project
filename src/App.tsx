/*
 src/App.tsx
*/
import { useEffect, useState } from 'react';

import BookList from './components/BookList';
import BookModal from './components/BookModal';
import CategoryHeader from './components/CategoryHeader';
import CategoryList from './components/CategoryList';
import EditorialArchive from './components/EditorialArchive';
import EditorialArticle from './components/EditorialArticle';
import EditorialHero from './components/EditorialHero';
import { ErrorBoundary } from './components/ErrorBoundary';
import Footer from './components/Footer';
import Header from './components/Header';
import HomeShelves from './components/HomeShelves';
import Loader from './components/Loader';
import SearchForm from './components/SearchForm/SearchForm';
import { useAppDispatch, useAppSelector } from './hooks/store';
// Импортируем селекторы
import {
  setActiveCollectionId,
  selectLoadingStatus,
  selectError,
  selectSearchQuery,
  selectLanguage,
  selectTopic,
  selectActiveCollectionId,
} from './store/search/slice';
import { fetchBooks } from './store/search/thunks';

import type { ReactElement } from 'react';

export default function App(): ReactElement {
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  const status = useAppSelector(selectLoadingStatus);
  const error = useAppSelector(selectError);
  const searchQuery = useAppSelector(selectSearchQuery);
  const language = useAppSelector(selectLanguage);
  const topic = useAppSelector(selectTopic);
  const activeCollectionId = useAppSelector(selectActiveCollectionId);
  const dispatch = useAppDispatch();

  // Если пользователь начал поиск или выбрал категорию, закрываем архив
  const effectiveArchiveOpen = isArchiveOpen && !searchQuery && !topic;
  const isHomeView =
    !searchQuery && !topic && !activeCollectionId && !effectiveArchiveOpen;

  useEffect(() => {
    if (isHomeView || activeCollectionId || effectiveArchiveOpen) return;

    const promise = dispatch(fetchBooks());
    return (): void => {
      promise.abort();
    };
  }, [
    searchQuery,
    language,
    topic,
    isHomeView,
    activeCollectionId,
    effectiveArchiveOpen,
    dispatch,
  ]);

  const handleOpenArchive = (): void => {
    setIsArchiveOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCloseArchive = (): void => {
    setIsArchiveOpen(false);
    dispatch(setActiveCollectionId(null));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className='page'>
      <Header />
      <main className='page__content'>
        {!activeCollectionId && !effectiveArchiveOpen && <SearchForm />}
        {!topic && !activeCollectionId && !effectiveArchiveOpen && <CategoryList />}

        {isHomeView ? (
          <ErrorBoundary>
            <>
              <EditorialHero onOpenArchive={handleOpenArchive} />
              <HomeShelves />
            </>
          </ErrorBoundary>
        ) : activeCollectionId ? (
          <ErrorBoundary>
            <EditorialArticle />
          </ErrorBoundary>
        ) : effectiveArchiveOpen ? (
          <ErrorBoundary>
            <EditorialArchive onClose={handleCloseArchive} />
          </ErrorBoundary>
        ) : (
          <>
            <CategoryHeader />
            {status === 'loading' && <Loader />}
            {status === 'failed' && <div className='error-message'>{error}</div>}
            <ErrorBoundary>
              <BookList />
            </ErrorBoundary>
          </>
        )}
      </main>
      <ErrorBoundary>
        <BookModal />
      </ErrorBoundary>
      <Footer />
    </div>
  );
}
