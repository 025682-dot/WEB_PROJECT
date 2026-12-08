import type { ReactNode } from 'react';
import type { ThemeMode } from '../types/course';
import { Header } from './Header';

export interface LayoutProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  sidebar?: ReactNode;
  children: ReactNode;
}

export function Layout({ theme, onToggleTheme, sidebar, children }: LayoutProps) {
  return (
    <div className="site-layout">
      <Header theme={theme} onToggleTheme={onToggleTheme} />
      <main className="site-main">{children}</main>
      {sidebar ? <aside className="site-sidebar">{sidebar}</aside> : null}
      <footer className="site-footer">
        <p>&copy; 2026 Навчальний проєкт. Херсонський державний університет.</p>
      </footer>
    </div>
  );
}
