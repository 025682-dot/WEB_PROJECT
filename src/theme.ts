import type { ThemeMode } from './types/course';

function isThemeMode(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark';
}

document.addEventListener('DOMContentLoaded', () => {
  const toggleBtn = document.getElementById('theme-toggle');
  if (!(toggleBtn instanceof HTMLButtonElement)) {
    return;
  }

  const savedTheme = localStorage.getItem('theme');
  if (isThemeMode(savedTheme)) {
    document.documentElement.setAttribute('data-theme', savedTheme);
    toggleBtn.textContent = savedTheme === 'dark' ? '☀️ Світла' : '🌙 Темна';
  }

  toggleBtn.addEventListener('click', () => {
    const currentAttr = document.documentElement.getAttribute('data-theme');
    const newTheme: ThemeMode = currentAttr === 'dark' ? 'light' : 'dark';

    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
    toggleBtn.textContent = newTheme === 'dark' ? '☀️ Світла' : '🌙 Темна';
  });
});
