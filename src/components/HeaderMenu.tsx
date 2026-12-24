/* src/components/HeaderMenu.tsx */
import {
  FaBookOpen,
  FaBug,
  FaGithub,
  FaGlobe,
  FaHome,
  FaInfoCircle,
  FaMoon,
  FaSun,
} from 'react-icons/fa';
import { NavLink } from 'react-router-dom';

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
  const getNavLinkClass = ({ isActive }: { isActive: boolean }): string =>
    `header__menu-btn${isActive ? ' header__menu-btn--active' : ''}`;

  return (
    <>
      <nav className={`header__menu ${isOpen ? 'header__menu--open' : ''}`}>
        <div className='header__menu-top'>
          <button
            aria-label='Закрыть меню'
            className='header__close-button'
            onClick={onClose}
            type='button'
          >
            <span />
            <span />
          </button>
        </div>

        <ul className='header__menu-list'>
          <li className='header__menu-item'>
            <NavLink className={getNavLinkClass} end onClick={onClose} to='/'>
              <FaHome size={24} />
              <span>Главная</span>
            </NavLink>
          </li>

          <li className='header__menu-item'>
            <NavLink className={getNavLinkClass} onClick={onClose} to='/archive'>
              <FaBookOpen size={24} />
              <span>Архив подборок</span>
            </NavLink>
          </li>

          <li className='header__menu-item'>
            <button className='header__menu-btn' type='button'>
              <FaInfoCircle size={24} />
              <span>О проекте</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <button className='header__menu-btn' type='button'>
              <FaBug size={24} />
              <span>Сообщить об ошибке</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <button className='header__menu-btn' onClick={onToggleTheme} type='button'>
              {theme === 'dark' ? <FaSun size={24} /> : <FaMoon size={24} />}
              <span>{theme === 'dark' ? 'Светлая тема' : 'Тёмная тема'}</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <button className='header__menu-btn' type='button'>
              <FaGlobe size={24} />
              <span>Язык</span>
            </button>
          </li>

          <li className='header__menu-item'>
            <a
              aria-label='Исходный код на GitHub'
              href='https://github.com/ZakharovVlr/React-Project'
              rel='noreferrer'
              target='_blank'
            >
              <FaGithub size={24} />
            </a>
          </li>

          <li className='header__menu-item header__version'>v1.0.0</li>
        </ul>
      </nav>

      <div
        aria-hidden='true'
        className={`header__overlay ${isOpen ? 'header__overlay--open' : ''}`}
        onClick={onClose}
      />
    </>
  );
}
