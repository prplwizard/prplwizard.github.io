const line = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true };

export const Moon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2" {...line}><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
);

export const Sun = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" strokeWidth="2" {...line}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
  </svg>
);

export const Check = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" strokeWidth="3.5" {...line}><path d="M5 12l5 5L20 7" /></svg>
);

export const Person = () => (
  <svg width="56" height="56" viewBox="0 0 24 24" strokeWidth="1.2" {...line}><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7" /></svg>
);
