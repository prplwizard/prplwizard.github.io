import { useEffect, useState } from 'react';
import { darkQuery, isDark } from '../env.js';
import { Moon, Sun } from './icons.jsx';

export default function Nav() {
  const [dark, setDark] = useState(isDark);

  useEffect(() => {
    const sync = () => setDark(isDark());
    darkQuery.addEventListener('change', sync);
    return () => darkQuery.removeEventListener('change', sync);
  }, []);

  const toggle = () => {
    const next = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem('theme', next); } catch (e) { /* the choice simply isn't remembered */ }
    setDark(!dark);
  };

  return (
    <header className="nav">
      <div className="wrap">
        <a className="brand" href="#">Briac Dassier</a>
        <nav className="links" aria-label="Sections">
          <a href="#methode">Méthode</a>
          <a href="#projets">Projets</a>
          <a href="#contact">Contact</a>
          <button className="mode" type="button" onClick={toggle} aria-label={dark ? 'Passer en mode jour' : 'Passer en mode nuit'}>
            {dark ? <Sun /> : <Moon />}
          </button>
        </nav>
      </div>
    </header>
  );
}
