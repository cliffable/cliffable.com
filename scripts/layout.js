(() => {
  const root = document.documentElement;
  const toggle = document.createElement('button');
  toggle.className = 'theme-switch';
  toggle.setAttribute('aria-label', 'Dark mode');
  toggle.title = 'Toggle dark mode';
  toggle.innerHTML = '<span class="sun"></span><span class="moon"></span>';
  const sync = () => toggle.setAttribute('aria-pressed', root.dataset.theme === 'dark');
  toggle.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    sync();
    try { localStorage.setItem('cliffable-theme', root.dataset.theme); } catch {}
  };
  sync();
  document.querySelector('.header-inner').append(toggle);
  for (const a of document.querySelectorAll('.main-nav a')) {
    if (location.pathname.startsWith(a.pathname)) a.setAttribute('aria-current', 'true');
  }

  const meta = document.querySelector('.engineering-note-article-meta');
  if (meta) {
    const labels = meta.textContent.split('•');
    meta.classList.add('tags');
    meta.replaceChildren(...labels.map(label => {
      const span = document.createElement('span');
      span.textContent = label.trim();
      return span;
    }));
    meta.parentElement.append(meta);
  }
  const article = document.querySelector('.engineering-note-content-section > .container, section > .container:has(> .content-block)');
  if (!article) return;
  const headings = [...article.querySelectorAll('h2')];
  if (!headings.length) return;
  const layout = document.createElement('div');
  layout.className = 'reading-layout container';
  article.before(layout);
  const contents = document.createElement('details');
  contents.className = 'contents';
  contents.innerHTML = '<summary>On this page</summary><nav aria-label="On this page"></nav>';
  const nav = contents.querySelector('nav');
  layout.append(contents, article);
  const wide = matchMedia('(min-width: 960px)');
  const resize = () => { contents.open = wide.matches; };
  resize();
  wide.addEventListener('change', resize);

  const links = headings.map((h, index) => {
    const name = h.textContent.trim().replace(/\s+/g, ' ');
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
    if (!h.id) h.id = slug && !document.getElementById(slug) ? slug : 'section-' + index;
    const link = document.createElement('a');
    link.href = '#' + h.id;
    link.textContent = name;
    link.onclick = () => { if (!wide.matches) contents.open = false; };
    nav.append(link);
    const kind = [
      [/^key decisions|design decision/i, 'decision'],
      [/^costs?\b/i, 'cost'],
      [/^challenges?/i, 'challenge'],
      [/^security|^preventive controls/i, 'security'],
      [/^outcome|^lessons learned|^what I learned|^conclusion/i, 'result']
    ].find(([pattern]) => pattern.test(name));
    if (kind) h.dataset.kind = kind[1];
    return link;
  });
  let current;
  function highlight() {
    const end = window.scrollY + innerHeight >= root.scrollHeight - 2;
    const index = end ? headings.length - 1 : Math.max(0, headings.findLastIndex(h => h.getBoundingClientRect().top <= 90));
    if (links[index] === current) return;
    current?.removeAttribute('aria-current');
    current = links[index];
    current.setAttribute('aria-current', 'location');
    if (wide.matches && contents.open) {
      const offset = current.getBoundingClientRect().top - nav.getBoundingClientRect().top;
      if (offset < 0 || offset + current.offsetHeight > nav.clientHeight)
        nav.scrollTop += offset - nav.clientHeight / 2;
    }
  }
  addEventListener('scroll', highlight, { passive: true });
  addEventListener('resize', highlight);
  highlight();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
})();
