import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import Studio from './components/Studio.jsx';
import InfoModal from './components/InfoModal.jsx';
import Footer from './components/Footer.jsx';
import './styles/app.css';

const THEME_KEY = 'signature-studio-theme';

function getInitialTheme() {
  if (typeof window === 'undefined') return 'light';
  try {
    const stored = window.localStorage.getItem(THEME_KEY);
    if (stored === 'light' || stored === 'dark') return stored;
  } catch {}
  // Default to light for new visitors. (OS preference is honored only if user
  // has explicitly toggled before — keeps onboarding clean and bright.)
  return 'light';
}

export default function App() {
  const [showInfo, setShowInfo] = useState(false);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try { window.localStorage.setItem(THEME_KEY, theme); } catch {}
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  return (
    <div className="app-shell">
      <Header
        onInfoClick={() => setShowInfo(true)}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      <main className="app-main">
        <Studio />
      </main>
      <Footer onInfoClick={() => setShowInfo(true)} />
      {showInfo && <InfoModal onClose={() => setShowInfo(false)} />}
    </div>
  );
}
