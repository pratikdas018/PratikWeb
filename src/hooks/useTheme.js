import { useEffect, useState } from 'react';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
  } catch { /* Storage can be disabled by the browser. */ }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

export const useTheme = () => {
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('light', theme === 'light');
    root.dataset.theme = theme;
    root.style.colorScheme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#101217' : '#f8f9fc');
    try { localStorage.setItem('theme', theme); } catch { /* The theme still works without persistence. */ }
  }, [theme]);

  return [theme, () => setTheme((current) => current === 'dark' ? 'light' : 'dark')];
};
