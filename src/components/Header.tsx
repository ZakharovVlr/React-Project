/* src/components/Header.tsx */
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { useAppDispatch } from '../hooks/store';
import { setActiveCollectionId, setSearchQuery, setTopic } from '../store/search/slice';
import HeaderMenu from './HeaderMenu';

import type { ReactElement } from 'react';

export default function Header(): ReactElement {
  const dispatch = useAppDispatch();

  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('colbook-theme');
    return saved === 'light' ? 'light' : 'dark';
  });

  const [isMenuOpen, setMenuOpen] = useState(false);

  // Синхронизация темы с DOM и localStorage
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('colbook-theme', theme);
  }, [theme]);

  // Закрытие меню по Escape и блокировка скролла фона
  useEffect(() => {
    if (!isMenuOpen) return;

    const handleKeyDown = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return (): void => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMenuOpen]);

  const toggleTheme = (): void => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  };

  const handleLogoClick = (): void => {
    dispatch(setSearchQuery(''));
    dispatch(setTopic(''));
    dispatch(setActiveCollectionId(null));
  };

  return (
    <header className='header'>
      <div className='header__logo-wrap'>
        <div className='header__snow' aria-hidden='true'>
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>

        <Link to='/' className='header__logo' onClick={handleLogoClick}>
          Colbook
        </Link>
      </div>

      <button
        type='button'
        className='header__burger'
        aria-label='Открыть меню'
        aria-expanded={isMenuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span />
        <span />
        <span />
      </button>
      <HeaderMenu
        isOpen={isMenuOpen}
        onClose={() => setMenuOpen(false)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
    </header>
  );
}
