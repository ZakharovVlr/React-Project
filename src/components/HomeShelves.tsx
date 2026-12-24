// src/components/HomeShelves.tsx
import { useEffect } from 'react';

import { useAppDispatch, useAppSelector } from '../hooks/store';
//экспортируем селекторы
import {
  selectMainSections,
  selectMainSectionsStatus,
  selectMainSectionsError,
} from '../store/search/slice';
import { fetchMainPageSections } from '../store/search/thunks';
import CategoryShelf from './CategoryShelf';
import Loader from './Loader';

import type { ReactElement } from 'react';

export default function HomeShelves(): ReactElement | null {
  const dispatch = useAppDispatch();
  const sections = useAppSelector(selectMainSections);
  const status = useAppSelector(selectMainSectionsStatus);
  const error = useAppSelector(selectMainSectionsError);

  useEffect(() => {
    if (status === 'idle') {
      void dispatch(fetchMainPageSections());
    }
  }, [status, dispatch]);

  if (status === 'loading') {
    return <Loader />;
  }

  if (status === 'failed') {
    return <div className='error-message'>{error}</div>;
  }

  if (!sections) {
    return null;
  }

  return (
    <div className='home-shelves'>
      <CategoryShelf title='Классика' topicKey='classic' books={sections.classics} />
      <CategoryShelf
        title='Триллеры и хорроры'
        topicKey='horror'
        books={sections.thrillers}
      />
      <CategoryShelf title='Романтика' topicKey='romance' books={sections.loveStories} />
      <CategoryShelf title='Кулинария' topicKey='cooking' books={sections.cookery} />
    </div>
  );
}
