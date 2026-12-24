// src/components/PagesSite/Layout.tsx
import { Outlet } from 'react-router-dom';

import Footer from '../Footer';
import Header from '../Header';

import type { ReactElement } from 'react';

export default function Layout(): ReactElement {
  return (
    <div className='page'>
      <Header />
      <main className='page__content'>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
