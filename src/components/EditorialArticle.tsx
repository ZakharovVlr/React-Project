import { FaArrowLeft, FaBookOpen } from 'react-icons/fa';

import { EDITORIAL_COLLECTIONS } from '../constants/editorialHero';
import { useAppDispatch, useAppSelector } from '../hooks/store';
import { setActiveBook, setActiveCollectionId } from '../store/SearchSlice';
import { formatAuthorName } from '../utils/formatAuthorName';

import type { ReactElement } from 'react';

export default function EditorialArticle(): ReactElement | null {
  const dispatch = useAppDispatch();
  const activeCollectionId = useAppSelector((state) => state.search.activeCollectionId);
  const heroBooks = useAppSelector((state) => state.search.heroBooks);

  if (!activeCollectionId) return null;

  const collection = EDITORIAL_COLLECTIONS.find(
    (item) => item.id === activeCollectionId
  );

  if (!collection) return null;

  // Сохраняем порядок книг из конфига подборки
  const collectionBooks = collection.bookIds
    .map((id) => heroBooks.find((book) => book.id === id))
    .filter((book): book is NonNullable<typeof book> => Boolean(book));

  const handleBack = (): void => {
    dispatch(setActiveCollectionId(null));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <article className='editorial-article'>
      <button type='button' className='editorial-article__back' onClick={handleBack}>
        <FaArrowLeft size={12} />
        <span>Назад к библиотеке</span>
      </button>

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
                onClick={() => dispatch(setActiveBook(book))}
              >
                {coverUrl ? (
                  <img
                    src={coverUrl}
                    alt={book.title}
                    className='editorial-article__book-cover'
                  />
                ) : (
                  <div className='editorial-article__no-cover'>
                    <FaBookOpen size={28} />
                  </div>
                )}
              </div>

              <h2 className='editorial-article__book-heading'>
                <button
                  type='button'
                  className='editorial-article__book-title-btn'
                  onClick={() => dispatch(setActiveBook(book))}
                >
                  {book.title}
                </button>
                <span className='editorial-article__book-author'>, {authors}</span>
              </h2>

              <p className='editorial-article__book-note'>{note}</p>

              <button
                type='button'
                className='editorial-article__read-link'
                onClick={() => dispatch(setActiveBook(book))}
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
