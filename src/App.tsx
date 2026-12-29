// src/App.tsx
import { useEffect, useState } from 'react';
import { Route, Routes, useLocation, useNavigate, useParams } from 'react-router-dom';

import BookList from './components/BookList';
import BookModal from './components/BookModal';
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
import ReportPage from './components/PagesSite/ReportPage';
import SearchForm from './components/SearchForm/SearchForm';
import { useAppDispatch, useAppSelector } from './hooks/store';
import {
  selectActiveCollectionId,
  selectError,
  selectLanguage,
  selectLoadingStatus,
  selectSearchQuery,
  selectTopic,
  setActiveCollectionId,
  setTopic,
} from './store/search/slice';
import { fetchBooks } from './store/search/thunks';

import type { ReactElement } from 'react';
import type { Location } from 'react-router-dom';

// Отдельный экран категории для динамического маршрута /category/:topic
function CategoryPage(): ReactElement {
  // Извлекаем параметр :topic из URL (useParams автоматически декодирует %20 обратно в пробелы)
  const { topic: routeTopic = '' } = useParams<{ topic: string }>();
  const dispatch = useAppDispatch();

  const status = useAppSelector(selectLoadingStatus);
  const error = useAppSelector(selectError);
  const storeTopic = useAppSelector(selectTopic);

  // Синхронизируем тему из URL с Redux: нужно при прямом переходе по ссылке или обновлении страницы (F5)
  useEffect(() => {
    if (routeTopic && storeTopic !== routeTopic) {
      dispatch(setTopic(routeTopic));
    }
  }, [routeTopic, storeTopic, dispatch]);

  return (
    <>
      <SearchForm />
      <CategoryHeader />
      {status === 'loading' && <Loader />}
      {status === 'failed' && <div className='error-message'>{error}</div>}
      <ErrorBoundary>
        <BookList />
      </ErrorBoundary>
    </>
  );
}

export default function App(): ReactElement {
  const navigate = useNavigate();
  // Получаем текущий объект адреса, чтобы отслеживать возврат на главную страницу ('/')
  const location = useLocation();
  const [isArchiveOpen, setIsArchiveOpen] = useState(false);

  // Извлекаем сохранённый фоновый маршрут, если пользователь открыл модальное окно книги поверх страницы
  const backgroundLocation = (location.state as { backgroundLocation?: Location } | null)
    ?.backgroundLocation;

  const status = useAppSelector(selectLoadingStatus);
  const error = useAppSelector(selectError);
  const searchQuery = useAppSelector(selectSearchQuery);
  const language = useAppSelector(selectLanguage);
  const topic = useAppSelector(selectTopic);
  const activeCollectionId = useAppSelector(selectActiveCollectionId);
  const dispatch = useAppDispatch();

  // Очищаем выбранную категорию в Redux при возврате на '/' (по клику на «Главная» или стрелке «Назад» в браузере)
  useEffect(() => {
    if (location.pathname === '/' && topic) {
      dispatch(setTopic(''));
    }
  }, [location.pathname, topic, dispatch]);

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

  // Программный возврат на главную со страницы /archive по кнопке «Назад к библиотеке»
  const handleCloseArchiveRoute = (): void => {
    dispatch(setActiveCollectionId(null));
    void navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <>
      {/* Основной диспетчер маршрутов: при открытой модалке рендерит backgroundLocation, чтобы фон не пропадал */}
      <Routes location={backgroundLocation ?? location}>
        <Route path='/' element={<Layout />}>
          <Route index element={mainContent} />
          <Route path='category/:topic' element={<CategoryPage />} />
          <Route
            path='archive'
            element={
              <ErrorBoundary>
                <EditorialArchive onClose={handleCloseArchiveRoute} />
              </ErrorBoundary>
            }
          />
          <Route
            path='article/:articleId'
            element={
              <ErrorBoundary>
                <EditorialArticle />
              </ErrorBoundary>
            }
          />
          <Route
            path='book/:bookId'
            element={
              <ErrorBoundary>
                <BookModal />
              </ErrorBoundary>
            }
          />
          <Route
            path='report'
            element={
              <ErrorBoundary>
                <ReportPage />
              </ErrorBoundary>
            }
          />
        </Route>

        {/* Вынесли за пределы Layout, чтобы страница 404 рендерилась без Header и Footer */}
        <Route path='*' element={<NotFoundPage />} />
      </Routes>

      {/* Второй диспетчер маршрутов: рендерит модальное окно поверх фоновой страницы при клике с сайта */}
      {backgroundLocation && (
        <Routes>
          <Route
            path='/book/:bookId'
            element={
              <ErrorBoundary>
                <BookModal />
              </ErrorBoundary>
            }
          />
        </Routes>
      )}
    </>
  );
}
