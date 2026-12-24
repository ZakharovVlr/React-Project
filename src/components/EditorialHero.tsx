// src/components/EditorialHero.tsx
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { EDITORIAL_COLLECTIONS } from '../constants/editorialHero';
import { useAppDispatch } from '../hooks/store';
import { fetchHeroBooks } from '../store/search/thunks';

import type { ReactElement } from 'react';

type EditorialHeroProps = {
  onOpenArchive?: () => void;
};

function formatBooksCount(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return `${count} книга`;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return `${count} книги`;
  return `${count} книг`;
}

export default function EditorialHero({
  onOpenArchive,
}: EditorialHeroProps): ReactElement {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const featuredCollections = EDITORIAL_COLLECTIONS.filter((c) => c.isFeatured);

  useEffect(() => {
    const allIds = Array.from(
      new Set(EDITORIAL_COLLECTIONS.flatMap((collection) => collection.bookIds))
    );

    void dispatch(fetchHeroBooks(allIds));
  }, [dispatch]);

  const handleOpenCollection = (collectionId: string): void => {
    void navigate(`/article/${collectionId}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenArchiveClick = (): void => {
    if (onOpenArchive) {
      onOpenArchive();
    }
    void navigate('/archive');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className='editorial-hero' aria-label='Выбор редакции'>
      <div className='editorial-hero__grid'>
        {featuredCollections.map((collection) => (
          <article
            key={collection.id}
            className={`editorial-card editorial-card_size_${collection.size} editorial-card_accent_${collection.accentTheme}`}
            onClick={() => handleOpenCollection(collection.id)}
          >
            {collection.coverImage && (
              <div className='editorial-card__media'>
                <img
                  className='editorial-card__image'
                  src={collection.coverImage}
                  alt={collection.title}
                  loading='lazy'
                />
                {collection.imageCredit && (
                  <span className='editorial-card__credit'>
                    {collection.imageCredit}
                  </span>
                )}
              </div>
            )}

            <div className='editorial-card__content'>
              <span className='editorial-card__kicker'>{collection.kicker}</span>
              <h2 className='editorial-card__title'>{collection.title}</h2>
              <p className='editorial-card__lead'>{collection.lead}</p>
              <span className='editorial-card__meta'>
                {formatBooksCount(collection.bookIds.length)} в подборке →
              </span>
            </div>
          </article>
        ))}
      </div>

      <div className='editorial-hero__footer'>
        <button
          type='button'
          className='editorial-hero__archive-btn'
          onClick={handleOpenArchiveClick}
        >
          Все подборки редакции ({EDITORIAL_COLLECTIONS.length}) →
        </button>
      </div>
    </section>
  );
}
