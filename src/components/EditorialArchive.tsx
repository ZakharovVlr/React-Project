// src/components/EditorialArchive.tsx
import { useState } from 'react';
import { FaSearch } from 'react-icons/fa';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { EDITORIAL_COLLECTIONS } from '../constants/editorialHero';
import { useAppSelector } from '../hooks/store';
import { selectHeroBooks } from '../store/search/slice';
import BackButton from './ui/BackButton';

import type { ChangeEvent, ReactElement } from 'react';

type EditorialArchiveProps = {
  onClose: () => void;
};

export default function EditorialArchive({
  onClose,
}: EditorialArchiveProps): ReactElement {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const heroBooks = useAppSelector(selectHeroBooks);

  const query = searchParams.get('q') ?? '';
  const [activeTab, setActiveTab] = useState<'latest' | 'search'>(() =>
    query ? 'search' : 'latest'
  );

  const handleSearchChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const value = e.target.value;
    if (value) {
      setSearchParams({ q: value });
    } else {
      setSearchParams({});
    }
  };

  const handleSelectTab = (tab: 'latest' | 'search'): void => {
    setActiveTab(tab);
    if (tab === 'latest' && query) {
      setSearchParams({});
    }
  };

  const filteredCollections = EDITORIAL_COLLECTIONS.filter((item) => {
    if (activeTab === 'latest' || !query.trim()) return true;
    const q = query.toLowerCase();
    return (
      item.title.toLowerCase().includes(q) ||
      item.lead.toLowerCase().includes(q) ||
      item.kicker.toLowerCase().includes(q)
    );
  });

  return (
    <section className='editorial-archive'>
      <BackButton
        label='Назад к библиотеке'
        onClick={onClose}
        className='editorial-archive__back'
      />

      <div className='editorial-archive__tabs'>
        <button
          type='button'
          className={`editorial-archive__tab ${activeTab === 'latest' ? 'editorial-archive__tab--active' : ''}`}
          onClick={() => handleSelectTab('latest')}
        >
          Все выпуски
        </button>
        <button
          type='button'
          className={`editorial-archive__tab ${activeTab === 'search' ? 'editorial-archive__tab--active' : ''}`}
          onClick={() => handleSelectTab('search')}
        >
          <FaSearch size={12} />
          <span>Поиск по статьям</span>
        </button>
      </div>

      {activeTab === 'search' && (
        <div className='editorial-archive__search-box'>
          <input
            type='text'
            className='editorial-archive__search-input'
            placeholder='Найти подборку по теме или названию...'
            value={query}
            onChange={handleSearchChange}
            autoFocus
          />
        </div>
      )}

      <div className='editorial-archive__list'>
        {filteredCollections.map((item) => {
          const fallbackBook = heroBooks.find((b) => b.id === item.bookIds[0]);
          const thumbUrl = item.coverImage ?? fallbackBook?.formats['image/jpeg'];

          return (
            <article
              key={item.id}
              className='editorial-archive__row'
              onClick={() => {
                void navigate(`/article/${item.id}`);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            >
              <time className='editorial-archive__date'>{item.publishedAt}</time>

              <div className='editorial-archive__body'>
                <span className='editorial-archive__kicker'>{item.kicker}</span>
                <h2 className='editorial-archive__title'>{item.title}</h2>
                <p className='editorial-archive__lead'>{item.lead}</p>
                <span className='editorial-archive__author'>
                  {item.author ?? 'Редакция Colbook'} · {item.bookIds.length} книг
                </span>
              </div>

              {thumbUrl && (
                <div className='editorial-archive__media'>
                  <img
                    src={thumbUrl}
                    alt={item.title}
                    className='editorial-archive__thumb'
                    loading='lazy'
                  />
                </div>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
