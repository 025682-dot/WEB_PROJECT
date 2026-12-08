import { NavLink } from 'react-router-dom';
import type { ThemeMode } from '../types/course';

export interface HeaderProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function Header({ theme, onToggleTheme }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="header-brand">WEB_PROJECT</div>
      <nav className="main-nav" aria-label="Головна навігація">
        <ul>
          <li>
            <NavLink to="/" end>
              Головна
            </NavLink>
          </li>
          <li>
            <NavLink to="/catalog">Каталог</NavLink>
          </li>
          <li>
            <NavLink to="/contact">Контакти</NavLink>
          </li>
        </ul>
      </nav>
      <button
        id="theme-toggle"
        className="theme-toggle-btn"
        type="button"
        onClick={onToggleTheme}
      >
        {theme === 'dark' ? '☀ Світла' : '☾ Темна'}
      </button>
    </header>
  );
}
