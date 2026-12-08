import { Link } from 'react-router-dom';
import type { ThemeMode } from '../types/course';
import { Layout } from '../components/Layout';

export interface NotFoundPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function NotFoundPage({ theme, onToggleTheme }: NotFoundPageProps) {
  return (
    <Layout theme={theme} onToggleTheme={onToggleTheme}>
      <div className="status-box">
        <h1>404 — Сторінку не знайдено</h1>
        <p style={{ margin: '0.75rem 0' }}>
          Такого маршруту не існує. Перевірте адресу або поверніться на головну.
        </p>
        <Link to="/" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
          На головну
        </Link>
      </div>
    </Layout>
  );
}
