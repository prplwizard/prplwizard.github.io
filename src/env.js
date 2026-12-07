// Visitor preferences shared by the animations.
export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const darkQuery = matchMedia('(prefers-color-scheme: dark)');
export const wideQuery = matchMedia('(min-width: 900px)');

// Dark mode follows the system until the visitor picks one with the button.
export const isDark = () => {
  const t = document.documentElement.dataset.theme;
  return t ? t === 'dark' : darkQuery.matches;
};

export const wait = ms => new Promise(r => setTimeout(r, ms));
