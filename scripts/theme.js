// Set the theme before the stylesheet paints. Storage is optional.
try {
  if (localStorage.getItem('cliffable-theme') === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  }
} catch {}
