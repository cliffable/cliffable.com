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
    panel.hidden = !!choice && !editing;
    status.textContent = choice ? 'Current choice: ' + (allow ? 'accepted.' : 'rejected.') : '';
  }

  const panel = document.createElement('section');
  panel.className = 'analytics-choice';
  panel.setAttribute('aria-labelledby', 'analytics-title');
  panel.innerHTML = `
    <div class="container">
      <div>
        <h2 id="analytics-title" tabindex="-1">Analytics cookies</h2>
        <p>May I use Google Analytics to see which pages people visit and how they use Cliffable?
        You can use the whole site either way.</p>
        <details>
          <summary>How your choice works</summary>
          <p>If you accept, Google receives information such as page addresses, referring sites,
          device details and cookie identifiers. The _ga and _ga_L41X6NGBMK cookies help distinguish
          visitors and sessions for up to 180 days. Advertising features are switched off in the site tag.
          <a href="https://policies.google.com/technologies/partner-sites" rel="noreferrer">How Google uses this data</a>.</p>
          <p>Cliff Smith uses these statistics to improve Cliffable. This browser remembers either choice
          for 180 days if storage is available. Change it any time in Cookie settings in the footer.
          Rejecting stops future analytics and clears these cookies on this site.
          <a href="/contact.html">Contact Cliff Smith</a> about your data.</p>
        </details>
        <span role="status"></span>
      </div>
      <div class="analytics-actions">
        <button type="button" value="yes">Accept analytics</button>
        <button type="button" value="no">Reject analytics</button>
      </div>
    </div>`;
  const status = panel.querySelector('[role=status]');
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'analytics-settings';
  settings.textContent = 'Cookie settings';
  document.querySelector('footer .footer-meta').append(settings);
  const main = document.querySelector('main');
  main.before(panel);
  settings.onclick = () => {
    editing = true;
    panel.hidden = false;
    panel.querySelector('h2').focus();
    panel.scrollIntoView({block: 'center'});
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
      const target = editing ? settings : main;
      editing = false;
      apply(choice);
      if (target === main) main.tabIndex = -1;
      target.focus({preventScroll: target === main});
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
