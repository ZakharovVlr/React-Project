/*
 src/components/BookCard.tsx
*/
import { memo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

import { useAppDispatch } from '../hooks/store';
import { setActiveBook } from '../store/search/slice';
import { formatAuthorName } from '../utils/formatAuthorName';
import BookCover from './ui/BookCover';

import type { Book } from '../types/api';
import type { ReactElement } from 'react';

type BookCardProps = {
  book: Book;
};

function BookCard({ book }: BookCardProps): ReactElement {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const coverUrl = book.formats['image/jpeg'];
  const authors =
    book.authors.map((a) => formatAuthorName(a.name)).join(', ') || 'Неизвестный автор';

  const handleOpenBook = (): void => {
    dispatch(setActiveBook(book));
    // Переходим на URL книги, сохраняя текущий маршрут в backgroundLocation для отрисовки фоном
    void navigate(`/book/${book.id}`, {
      state: { backgroundLocation: location },
    });
  };

  return (
    <article className='book-card' onClick={handleOpenBook}>
      <div className='book-card__cover-wrapper'>
        <BookCover
          src={coverUrl}
          alt={book.title}
          className='book-card__cover'
          fallbackClassName='book-card__no-cover'
          iconSize={32}
        />
      </div>

      <div className='book-card__info'>
        <h3 className='book-card__title' title={book.title}>
          {book.title}
        </h3>
        <p className='book-card__author' title={authors}>
          {authors}
        </p>
      </div>
    </article>
  );
}

export default memo(BookCard);
