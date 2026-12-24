// src/App.tsx
import { useEffect, useState } from 'react';
import { Route, Routes, useNavigate } from 'react-router-dom';

import BookList from './components/BookList';
import CategoryHeader from './components/CategoryHeader';
import CategoryList from './components/CategoryList';
import EditorialArchive from './components/EditorialArchive';
import EditorialArticle from './components/EditorialArticle';
import EditorialHero from './components/EditorialHero';
import { ErrorBoundary } from './components/ErrorBoundary';
import HomeShelves from './components/HomeShelves';
import Loader from './components/Loader';
import Layout from './components/PagesSite/Layout';
import NotFoundPage from './components/PagesSite/NotFoundPage';
import SearchForm from './components/SearchForm/SearchForm';
import { useAppDispatch, useAppSelector } from './hooks/store';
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
  const navigate = useNavigate();
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  const status = useAppSelector(selectLoadingStatus);
  const error = useAppSelector(selectError);
  const searchQuery = useAppSelector(selectSearchQuery);
  const language = useAppSelector(selectLanguage);
  const topic = useAppSelector(selectTopic);
  const activeCollectionId = useAppSelector(selectActiveCollectionId);
  const dispatch = useAppDispatch();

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

  const mainContent = (
    <>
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
    </>
  );

  const handleCloseArchiveRoute = (): void => {
    dispatch(setActiveCollectionId(null));
    void navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <Routes>
      <Route path='/' element={<Layout />}>
        <Route index element={mainContent} />
        <Route
          path='archive'
          element={
            <ErrorBoundary>
              <EditorialArchive onClose={handleCloseArchiveRoute} />
            </ErrorBoundary>
          }
        />
        <Route
          path='article'
          element={
            <ErrorBoundary>
              <EditorialArticle />
            </ErrorBoundary>
          }
        />
        <Route path='*' element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
