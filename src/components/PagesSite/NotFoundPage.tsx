// src/components/PagesSite/NotFoundPage.tsx
import { Link } from 'react-router-dom';

import type { ReactElement } from 'react';

export default function NotFoundPage(): ReactElement {
  return (
    <section className='not-found' aria-labelledby='not-found-title'>
      <div className='not-found__card'>
        <span className='not-found__code'>404</span>
        <h1 className='not-found__title' id='not-found-title'>
          Эта страница не найдена
        </h1>
        <p className='not-found__text'>
          Возможно, ссылка устарела или в адресе опечатка. Вы можете вернуться в
          читальный зал, чтобы выбрать книгу или подборку.
        </p>
        <Link className='not-found__btn' to='/'>
          На главную страницу
        </Link>
      </div>
    </section>
  );
}
