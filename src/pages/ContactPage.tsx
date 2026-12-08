import { useState } from 'react';
import type { FormEvent } from 'react';
import type { ThemeMode } from '../types/course';
import { Layout } from '../components/Layout';

export interface ContactPageProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export function ContactPage({ theme, onToggleTheme }: ContactPageProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (name.trim().length < 2 || !email.includes('@') || message.trim().length < 5) {
      setError('Будь ласка, заповніть коректно ім’я, пошту та текст звернення.');
      setSent(false);
      return;
    }
    setError(null);
    setSent(true);
    setName('');
    setEmail('');
    setMessage('');
  };

  const sidebar = (
    <>
      <h3>Довідка</h3>
      <p>Контрольована React-форма з миттєвою перевіркою полів.</p>
    </>
  );

  return (
    <Layout theme={theme} onToggleTheme={onToggleTheme} sidebar={sidebar}>
      <h1>Форма зворотного зв&apos;язку</h1>
      <form onSubmit={handleSubmit} className="styled-form" noValidate>
        <fieldset>
          <legend>Контактні дані</legend>
          <div className="form-group">
            <label htmlFor="name">Ім&apos;я здобувача:</label>
            <input
              type="text"
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Вкажіть ПІБ"
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Електронна пошта:</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@domain.com"
            />
          </div>
        </fieldset>
        <fieldset>
          <legend>Параметри запиту</legend>
          <div className="form-group">
            <label htmlFor="message">Зміст звернення:</label>
            <textarea
              id="message"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Опишіть ваше запитання"
            />
          </div>
        </fieldset>
        {error ? <p style={{ color: 'crimson', marginBottom: '0.75rem' }}>{error}</p> : null}
        {sent ? (
          <p style={{ color: 'green', marginBottom: '0.75rem' }}>
            Повідомлення успішно надіслано!
          </p>
        ) : null}
        <button type="submit" className="btn-primary">
          Надіслати повідомлення
        </button>
      </form>
    </Layout>
  );
}
