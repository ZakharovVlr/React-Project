/* src/components/HeaderMenu.tsx */
import { BsFillSunFill } from 'react-icons/bs';
import { FaGithub, FaGlobe, FaInfoCircle, FaMoon } from 'react-icons/fa';
import { GoAlertFill, GoArchive, GoHomeFill } from 'react-icons/go';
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
              <GoHomeFill size={24} />
              <span>Главная</span>
            </NavLink>
          </li>

          <li className='header__menu-item'>
            <NavLink className={getNavLinkClass} onClick={onClose} to='/archive'>
              <GoArchive size={24} />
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
            <NavLink className={getNavLinkClass} onClick={onClose} to='/report'>
              <GoAlertFill size={24} />
              <span>Служба поддержки</span>
            </NavLink>
          </li>

          <li className='header__menu-item'>
            <button className='header__menu-btn' onClick={onToggleTheme} type='button'>
              {theme === 'dark' ? <BsFillSunFill size={24} /> : <FaMoon size={24} />}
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
