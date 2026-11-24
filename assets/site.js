/* jamjar projects: tiny progressive enhancement. The contact form works without JS too (plain POST to Web3Forms). */
{
  const form = document.getElementById('contact-form');
  if (form) {
    const sent = document.getElementById('form-sent');
    const failed = document.getElementById('form-failed');
    const btn = form.querySelector('button[type="submit"]');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      failed.hidden = true;
      btn.disabled = true;
      btn.textContent = 'sending...';
      fetch(form.action, { method: 'POST', headers: { Accept: 'application/json' }, body: new FormData(form) })
        .then((r) => r.json())
        .then((d) => {
          if (!d || !d.success) throw new Error('send failed');
          form.hidden = true;
          sent.hidden = false;
          sent.focus();
        })
        .catch(() => {
          failed.hidden = false;
          btn.disabled = false;
          btn.textContent = 'send it';
        });
    });
  }
}

/* Old one-page links (e.g. /#contact) now live on their own pages. */
{
  const moved = { about: 'about.html', work: 'work.html', talks: 'work.html#talks', contact: 'work.html#contact', privacy: 'privacy.html' };
  const isHome = /(^\/$|index\.html$)/.test(location.pathname) || location.pathname.endsWith('/');
  const key = location.hash.slice(1);
  if (isHome && moved[key]) location.replace(moved[key]);
}
