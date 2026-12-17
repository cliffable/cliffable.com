(() => {
  const id = 'G-L41X6NGBMK';
  const key = 'cliffable-analytics-v1';
  const lifetime = 180 * 86400;
  const disabled = 'ga-disable-' + id;
  let loaded = false;
  let editing = false;
  let timer;
  let temporary;

  function read() {
    try {
      const value = temporary || JSON.parse(localStorage.getItem(key));
      if (value && typeof value.allow === 'boolean' && Number.isFinite(value.until) &&
          value.until > Date.now()) return value;
    } catch {}
    return null;
  }

  function clearCookies() {
    for (const name of ['_ga', '_ga_' + id.slice(2)]) {
      for (const domain of ['', '; Domain=cliffable.com']) {
        document.cookie = name + '=; Max-Age=0; Path=/' + domain;
      }
    }
  }

  function apply(choice) {
    clearTimeout(timer);
    const allow = choice?.allow === true;
    window[disabled] = !allow;
    if (!allow) {
      try { clearCookies(); } catch {}
    } else if (!loaded) {
      loaded = true;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('consent', 'default', {
        analytics_storage: 'granted', ad_storage: 'denied',
        ad_user_data: 'denied', ad_personalization: 'denied'
      });
      window.gtag('js', new Date());
      window.gtag('config', id, {
        cookie_expires: lifetime, cookie_update: false,
        allow_google_signals: false, allow_ad_personalization_signals: false
      });
      const tag = document.createElement('script');
      tag.async = true;
      tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
      document.head.append(tag);
    }
    if (choice) {
      timer = setTimeout(refresh, Math.min(2147483647, Math.max(1, choice.until - Date.now())));
    }
    if (editing || (!choice && !document.querySelector('main.privacy-page'))) {
      if (!panel.open) panel.showModal();
    } else if (panel.open) panel.close();
    status.textContent = choice ? 'Current choice: ' + (allow ? 'accepted.' : 'rejected.') : '';
  }

  const panel = document.createElement('dialog');
  if (!panel.showModal) return;
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-labelledby', 'analytics-title');
  panel.setAttribute('aria-describedby', 'analytics-description');
  panel.innerHTML = `
    <h2 id="analytics-title" tabindex="-1" autofocus>Analytics cookies</h2>
    <p id="analytics-description">Google Analytics cookies help me see which pages people visit.</p>
    <details>
      <summary>Cookie details</summary>
      <p>If you accept, Google receives page addresses, referring sites, device details and cookie identifiers.
      The _ga and _ga_L41X6NGBMK cookies distinguish visitors and sessions for up to 180 days.
      <a href="https://policies.google.com/technologies/partner-sites" rel="noreferrer" target="_blank">How Google uses this data</a>.</p>
      <p>Your browser remembers either choice for 180 days if storage is available.
      Change it any time in Cookie settings in the footer. Rejecting stops analytics and clears these cookies.</p>
    </details>
    <a class="privacy-link" href="/privacy.html" target="_blank" rel="noopener">Privacy policy</a>
    <p role="status"></p>
    <div class="analytics-actions">
      <button type="button" value="yes">Accept</button>
      <button type="button" value="no">Reject</button>
    </div>`;
  const status = panel.querySelector('[role=status]');
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = 'Cookie settings';
  document.querySelector('footer .footer-meta').append(settings);
  document.body.append(panel);
  panel.onclose = () => {
    editing = false;
    panel.querySelector('details').open = false;
  };
  settings.onclick = () => {
    editing = true;
    panel.showModal();
  };

  panel.querySelectorAll('button').forEach(button => {
    button.onclick = () => {
      const choice = {allow: button.value === 'yes', until: Date.now() + lifetime * 1000};
      try {
        localStorage.setItem(key, JSON.stringify(choice));
        temporary = null;
      } catch {
        temporary = choice;
        try { localStorage.removeItem(key); } catch {}
      }
      editing = false;
      apply(choice);
    };
  });

  function refresh() { apply(read()); }
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      temporary = null;
      refresh();
    }
  });
  window.addEventListener('pageshow', refresh);
  refresh();
})();
