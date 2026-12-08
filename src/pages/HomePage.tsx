import { Link } from 'react-router-dom';
import type { ThemeMode } from '../types/course';
import { Layout } from '../components/Layout';

export interface HomePageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function HomePage({ theme, onToggleTheme }: HomePageProps) {
  const sidebar = (
    <>
      <h3>Новини курсу</h3>
      <p>ЛР № 7: Перехід на компонентну архітектуру React із маршрутизацією.</p>
    </>
  );

  return (
    <Layout theme={theme} onToggleTheme={onToggleTheme} sidebar={sidebar}>
      <h1>Навчальний вебпроєкт студента</h1>
      <section>
        <h2>Про вебресурс</h2>
        <p>
          Цей сайт адаптовано для комфортної роботи на трьох контрольних ширинах:
          мобільних смартфонах (360px), планшетах (768px) та великих дисплеях (1280px)
          із підтримкою повноцінної світлої та темної теми.
        </p>
      </section>
      <section>
        <h2>Тематичні напрямки</h2>
        <p>
          У межах проєкту побудовано систему дизайн-токенів на HSL-палітрі,
          запроваджено React-компоненти, типізацію на суворому TypeScript та
          маршрутизацію між сторінками.
        </p>
        <p style={{ marginTop: '1rem' }}>
          <Link to="/catalog" className="btn-primary" style={{ display: 'inline-block', textDecoration: 'none' }}>
            Відкрити каталог дисциплін →
          </Link>
        </p>
      </section>
    </Layout>
  );
}
