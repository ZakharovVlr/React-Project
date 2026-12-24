// src/components/PagesSite/NotFoundPage.tsx
import { Link } from 'react-router-dom';

import type { ReactElement } from 'react';

export default function NotFoundPage(): ReactElement {
  return (
    <section className='not-found'>
      <h1 className='not-found__title'>404</h1>
      <p className='not-found__text'>Страница, которую вы ищете, не найдена.</p>
      <Link to='/' className='not-found__link'>
        Вернуться на главную
      </Link>
    </section>
  );
}
