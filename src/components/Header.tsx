/* src/components/Header.tsx */
import { useEffect, useState, type ReactElement } from 'react';
import { FaGithub, FaInfoCircle, FaBug, FaMoon, FaSun, FaGlobe } from 'react-icons/fa';

export default function Header(): ReactElement {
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

        <span className='header__logo'>Colbook</span>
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

      <nav className={`header__menu ${isMenuOpen ? 'header__menu--open' : ''}`}>
        <div className='header__menu-top'>
          <button
            type='button'
            className='header__close-button'
            aria-label='Закрыть меню'
            onClick={() => setMenuOpen(false)}
          >
            <span />
            <span />
          </button>
        </div>

        <ul className='header__menu-list'>
          <li className='header__menu-item'>
            <button type='button' className='header__menu-btn'>
              <FaInfoCircle size={24} />
              <span>О проекте</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <button type='button' className='header__menu-btn'>
              <FaBug size={24} />
              <span>Сообщить об ошибке</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <button type='button' className='header__menu-btn' onClick={toggleTheme}>
              {theme === 'dark' ? <FaSun size={24} /> : <FaMoon size={24} />}
              <span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <button type='button' className='header__menu-btn'>
              <FaGlobe size={24} />
              <span>Язык</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <a
              href='https://github.com/ZakharovVlr/React-Project'
              target='_blank'
              rel='noreferrer'
              aria-label='Исходный код на GitHub'
            >
              <FaGithub size={24} />
            </a>
          </li>

          <li className='header__menu-item header__version'>v1.0.0</li>
        </ul>
      </nav>

      <div
        className={`header__overlay ${isMenuOpen ? 'header__overlay--open' : ''}`}
        onClick={() => setMenuOpen(false)}
        aria-hidden='true'
      />
    </header>
  );
}
