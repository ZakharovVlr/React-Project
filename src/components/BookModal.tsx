/*
 src/components/BookModal.tsx
*/
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate, useParams } from 'react-router-dom';

import { useAppDispatch, useAppSelector } from '../hooks/store';
import { selectActiveBook, setActiveBook, setSearchQuery } from '../store/search/slice';
import { fetchBookById } from '../store/search/thunks';
import { formatAuthorName } from '../utils/formatAuthorName';
import BookCover from './ui/BookCover';

import type { ReactElement } from 'react';

export default function BookModal(): ReactElement | null {
  const { bookId } = useParams<{ bookId: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const book = useAppSelector(selectActiveBook);
  const dispatch = useAppDispatch();

  const backgroundLocation = (location.state as { backgroundLocation?: unknown } | null)
    ?.backgroundLocation;

  // Подгружаем книгу по ID из URL при прямом открытии ссылки /book/:bookId или после F5
  useEffect(() => {
    const numericId = Number(bookId);
    if (!bookId || Number.isNaN(numericId)) return;
    if (book?.id === numericId) return;

    const promise = dispatch(fetchBookById(numericId));
    return (): void => {
      promise.abort();
    };
  }, [bookId, book, dispatch]);

  const handleClose = (): void => {
    dispatch(setActiveBook(null));
    if (backgroundLocation) {
      void navigate(-1);
    } else {
      void navigate('/', { replace: true });
    }
  };

  useEffect(() => {
    if (!book) return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return (): void => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  });

  if (!book) return null;

  const modalRoot = document.getElementById('react-modals');
  if (!modalRoot) return null;

  const coverUrl = book.formats['image/jpeg'];

  const authors =
    book.authors.map((a) => formatAuthorName(a.name)).join(', ') || 'Неизвестный автор';

  const readUrl =
    book.formats['text/html'] ||
    book.formats['text/plain; charset=utf-8'] ||
    book.formats['text/plain; charset=us-ascii'];

  // Объединяем subjects и bookshelves, убираем дубликаты и технические префиксы
  const rawTags = [...(book.subjects ?? []), ...(book.bookshelves ?? [])];
  const cleanedTags = Array.from(
    new Set(rawTags.map((tag) => tag.replace(/^(Category:|Browsing:)\s*/i, '').trim()))
  );

  const handleTagClick = (tag: string): void => {
    dispatch(setSearchQuery(''));
    dispatch(setActiveBook(null));
    void navigate(`/category/${encodeURIComponent(tag)}`);
  };

  return createPortal(
    <div className='book-modal-backdrop' onClick={handleClose}>
      <div className='book-modal' onClick={(e) => e.stopPropagation()}>
        <button
          type='button'
          className='book-modal__close'
          onClick={handleClose}
          aria-label='Закрыть'
        >
          ✕
        </button>

        <div className='book-modal__container'>
          <div className='book-modal__left'>
            <div className='book-modal__cover-wrapper'>
              <BookCover
                src={coverUrl}
                alt={book.title}
                className='book-modal__cover'
                fallbackClassName='book-modal__no-cover'
                iconSize={32}
              />
            </div>
          </div>

          <div className='book-modal__right'>
            <span className='book-modal__type-tag'>Книга</span>
            <h2 className='book-modal__title'>{book.title}</h2>
            <p className='book-modal__author'>{authors}</p>

            <div className='book-modal__actions'>
              {readUrl && (
                <a
                  href={readUrl}
                  target='_blank'
                  rel='noreferrer'
                  className='book-modal__btn-read'
                >
                  Читать
                </a>
              )}
              <span className='book-modal__downloads'>
                ⬇ {book.download_count.toLocaleString('ru-RU')} скачиваний
              </span>
            </div>

            <div className='book-modal__details'>
              <div className='book-modal__about'>
                <h3>О книге</h3>
                {book.summaries && book.summaries.length > 0 ? (
                  <p className='book-modal__description'>{book.summaries[0]}</p>
                ) : (
                  <p className='book-modal__description'>
                    {book.subjects && book.subjects.length > 0
                      ? `Жанры и темы: ${book.subjects.slice(0, 4).join(', ')}.`
                      : 'Этот текст является общественным достоянием и предоставлен каталогом библиотеки.'}
                  </p>
                )}
              </div>

              {cleanedTags.length > 0 && (
                <div className='book-modal__tags-section'>
                  <span className='book-modal__tags-label'>Категории и темы:</span>
                  <div className='book-modal__tags'>
                    {cleanedTags.map((tag) => (
                      <button
                        key={tag}
                        type='button'
                        className='book-modal__tag'
                        onClick={() => handleTagClick(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {book.languages.length > 0 && (
                <div className='book-modal__meta-item'>
                  <strong>Язык оригинала:</strong>{' '}
                  {book.languages.join(', ').toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    modalRoot
  );
}
