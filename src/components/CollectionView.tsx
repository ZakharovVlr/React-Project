/*
 src/components/CollectionView.tsx
*/
import { EDITORIAL_COLLECTIONS } from '../constants/editorialHero';
import { useAppDispatch, useAppSelector } from '../hooks/store';
import { selectHeroBooks, selectHeroBooksStatus } from '../store/search/index';
import { setActiveCollectionId } from '../store/search/slice';
import BookCard from './BookCard';
import Loader from './Loader';

import type { ReactElement } from 'react';

type CollectionViewProps = {
  collectionId: string;
};

export default function CollectionView({
  collectionId,
}: CollectionViewProps): ReactElement | null {
  const dispatch = useAppDispatch();
  const heroBooks = useAppSelector(selectHeroBooks);
  const heroBooksStatus = useAppSelector(selectHeroBooksStatus);

  const collection = EDITORIAL_COLLECTIONS.find((item) => item.id === collectionId);

  if (!collection) return null;

  const books = heroBooks.filter((book) => collection.bookIds.includes(book.id));

  return (
    <section className='category-showcase'>
      <nav className='category-showcase__breadcrumbs' aria-label='Навигация'>
        <button
          type='button'
          className='category-showcase__back-btn'
          onClick={() => dispatch(setActiveCollectionId(null))}
        >
          Главная
        </button>
        <span className='category-showcase__separator'>/</span>
        <span className='category-showcase__current'>{collection.title}</span>
      </nav>

      <h1 className='category-showcase__title'>{collection.title}</h1>
      <p className='category-showcase__lead'>{collection.lead}</p>

      {heroBooksStatus === 'loading' ? (
        <Loader />
      ) : books.length > 0 ? (
        <div className='books-list'>
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      ) : (
        <div className='books-list__empty'>В этой подборке пока нет книг.</div>
      )}
    </section>
  );
}
