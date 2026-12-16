/* src/components/HeaderMenu.tsx */
import { FaGithub, FaInfoCircle, FaBug, FaMoon, FaSun, FaGlobe } from 'react-icons/fa';

import type { ReactElement } from 'react';

type HeaderMenuProps = {
  isOpen: boolean;
  onClose: () => void;
  theme: 'dark' | 'light';
  onToggleTheme: () => void;
};

export default function HeaderMenu({
  isOpen,
  onClose,
  theme,
  onToggleTheme,
}: HeaderMenuProps): ReactElement {
  return (
    <>
      <nav className={`header__menu ${isOpen ? 'header__menu--open' : ''}`}>
        <div className='header__menu-top'>
          <button
            type='button'
            className='header__close-button'
            aria-label='Закрыть меню'
            onClick={onClose}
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
            <button type='button' className='header__menu-btn' onClick={onToggleTheme}>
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
        className={`header__overlay ${isOpen ? 'header__overlay--open' : ''}`}
        onClick={onClose}
        aria-hidden='true'
      />
    </>
  );
}
