// src/components/EditorialArticle.tsx
import { useEffect } from 'react';
import { Navigate, useNavigate, useParams, useLocation } from 'react-router-dom';

import { EDITORIAL_COLLECTIONS } from '../constants/editorialHero';
import { useAppDispatch, useAppSelector } from '../hooks/store';
import {
  selectActiveCollectionId,
  selectHeroBooks,
  setActiveBook,
  setActiveCollectionId,
} from '../store/search/slice';
import { fetchHeroBooks } from '../store/search/thunks';
import { formatAuthorName } from '../utils/formatAuthorName';
import BackButton from './ui/BackButton';
import BookCover from './ui/BookCover';

import type { ReactElement } from 'react';

export default function EditorialArticle(): ReactElement {
  const { articleId } = useParams<{ articleId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useAppDispatch();

  const activeCollectionId = useAppSelector(selectActiveCollectionId);
  const heroBooks = useAppSelector(selectHeroBooks);

  useEffect(() => {
    if (heroBooks.length > 0) return;

    const allIds = Array.from(
      new Set(EDITORIAL_COLLECTIONS.flatMap((item) => item.bookIds))
    );
    void dispatch(fetchHeroBooks(allIds));
  }, [heroBooks.length, dispatch]);

  const collectionId = articleId ?? activeCollectionId;
  const collection = EDITORIAL_COLLECTIONS.find((item) => item.id === collectionId);

  if (!collection) {
    return <Navigate to='/archive' replace />;
  }

  const collectionBooks = collection.bookIds
    .map((id) => heroBooks.find((book) => book.id === id))
    .filter((book): book is NonNullable<typeof book> => Boolean(book));

  const handleBack = (): void => {
    dispatch(setActiveCollectionId(null));
    void navigate('/');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (book: (typeof collectionBooks)[number]): void => {
    dispatch(setActiveBook(book));
    void navigate(`/book/${book.id}`, {
      state: { backgroundLocation: location },
    });
  };

  return (
    <article className='editorial-article'>
      <BackButton
        label='Назад к библиотеке'
        onClick={handleBack}
        className='editorial-article__back'
      />

      <header className='editorial-article__header'>
        <span className='editorial-article__kicker'>{collection.kicker}</span>
        <h1 className='editorial-article__title'>{collection.title}</h1>
        <p className='editorial-article__lead'>{collection.lead}</p>
      </header>

      {collection.coverImage && (
        <figure className='editorial-article__hero-media'>
          <img
            src={collection.coverImage}
            alt={collection.title}
            className='editorial-article__hero-image'
          />
          {collection.imageCredit && (
            <figcaption className='editorial-article__credit'>
              {collection.imageCredit}
            </figcaption>
          )}
        </figure>
      )}

      <div className='editorial-article__list'>
        {collectionBooks.map((book) => {
          const coverUrl = book.formats['image/jpeg'];
          const authors =
            book.authors.map((a) => formatAuthorName(a.name)).join(', ') ||
            'Неизвестный автор';
          const note =
            collection.editorNotes?.[book.id] ??
            book.summaries?.[0] ??
            'Классическое произведение из каталога библиотеки, доступное для бесплатного чтения.';

          return (
            <section key={book.id} className='editorial-article__book'>
              <div
                className='editorial-article__book-cover-wrap'
                onClick={() => handleOpenBook(book)}
              >
                <BookCover
                  src={coverUrl}
                  alt={book.title}
                  className='editorial-article__book-cover'
                  fallbackClassName='editorial-article__no-cover'
                  iconSize={28}
                />
              </div>

              <h2 className='editorial-article__book-heading'>
                <button
                  type='button'
                  className='editorial-article__book-title-btn'
                  onClick={() => handleOpenBook(book)}
                >
                  {book.title}
                </button>
                <span className='editorial-article__book-author'>, {authors}</span>
              </h2>

              <p className='editorial-article__book-note'>{note}</p>

              <button
                type='button'
                className='editorial-article__read-link'
                onClick={() => handleOpenBook(book)}
              >
                Открыть книгу →
              </button>
            </section>
          );
        })}
      </div>
    </article>
  );
}
