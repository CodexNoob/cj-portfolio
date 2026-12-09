(() => {
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = prefersDark ? 'dark' : 'light';

  try {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || savedTheme === 'light') theme = savedTheme;
  } catch {
    // Use the system preference when browser storage is unavailable.
  }

  document.documentElement.setAttribute('data-theme', theme);
})();
