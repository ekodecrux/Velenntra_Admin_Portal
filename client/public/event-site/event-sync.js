(() => {
  const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
  const key = type => `velentra-${type}-${eventId}`;
  const read = type => { try { return JSON.parse(localStorage.getItem(key(type)) || '[]'); } catch { return []; } };
  const write = (type, rows) => { localStorage.setItem(key(type), JSON.stringify(rows)); window.dispatchEvent(new CustomEvent('velentra:event-data-changed', { detail: { type, eventId } })); };
  const style = document.createElement('style');
  style.textContent = '.velentra-sync-backdrop{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;padding:18px;background:rgba(8,25,32,.58)}.velentra-sync-modal{width:min(620px,100%);max-height:92vh;overflow:auto;padding:24px;border-radius:12px;background:#fff;box-shadow:0 20px 70px rgba(0,0,0,.3);font-family:Arial,sans-serif}.velentra-sync-modal h2{margin:0 0 5px;color:#163b46;font-size:22px}.velentra-sync-modal p{margin:0 0 18px;color:#66777b;font-size:13px}.velentra-sync-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}.velentra-sync-grid label{display:grid;gap:5px;color:#405257;font-size:12px;font-weight:700}.velentra-sync-grid label.wide{grid-column:1/-1}.velentra-sync-grid input,.velentra-sync-grid textarea,.velentra-sync-grid select{width:100%;box-sizing:border-box;padding:10px;border:1px solid #ccd9dc;border-radius:5px;font:inherit;font-weight:400}.velentra-sync-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}.velentra-sync-actions button{padding:10px 16px;border:0;border-radius:5px;cursor:pointer}.velentra-sync-cancel{background:#edf2f3;color:#405257}.velentra-sync-submit{background:#1f7b85;color:#fff}@media(max-width:560px){.velentra-sync-grid{grid-template-columns:1fr}.velentra-sync-grid label.wide{grid-column:auto}}';
  document.head.appendChild(style);
  const open = (type, href) => {
    if (document.querySelector('.velentra-sync-backdrop')) return;
    const abstract = type === 'abstract';
    const backdrop = document.createElement('div'); backdrop.className = 'velentra-sync-backdrop';
    const form = document.createElement('form'); form.className = 'velentra-sync-modal';
    form.innerHTML = abstract ? `<h2>Submit Abstract</h2><p>Your submission will be synchronized to the event Employee/Admin Abstracts page.</p><div class="velentra-sync-grid"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Country<input name="country" required></label><label>Phone No<input name="phone"></label><label>Category<input name="category"></label><label>Track Name<input name="trackName"></label><label class="wide">Abstract Title<input name="abstractTitle" required></label><label class="wide">Address<input name="address"></label><label><span>Interested</span><select name="interested"><option>Yes</option><option>No</option></select></label><label>Organization<input name="organization"></label><label>Date<input name="date" type="date" value="${new Date().toISOString().slice(0,10)}"></label></div><div class="velentra-sync-actions"><button type="button" class="velentra-sync-cancel">Cancel</button><button class="velentra-sync-submit">Submit Abstract</button></div>` : `<h2>Brochure Download</h2><p>Enter your details to continue. The record will appear in the event Brochure Download page.</p><div class="velentra-sync-grid"><label>Name<input name="name" required></label><label>Email<input name="email" type="email" required></label><label>Country<input name="country" required></label><label>Phone No<input name="phone"></label><label class="wide">Address<textarea name="address" rows="3"></textarea></label></div><div class="velentra-sync-actions"><button type="button" class="velentra-sync-cancel">Cancel</button><button class="velentra-sync-submit">Continue</button></div>`;
    backdrop.appendChild(form); document.body.appendChild(backdrop);
    form.querySelector('.velentra-sync-cancel').addEventListener('click', () => backdrop.remove());
    form.addEventListener('submit', event => { event.preventDefault(); const data = Object.fromEntries(new FormData(form).entries()); if (abstract) { const rows = read('abstracts'); rows.push({ id: `abstract-${Date.now()}`, ...data }); write('abstracts', rows); } else { const rows = read('brochure-downloads'); rows.push({ id: `download-${Date.now()}`, serial: rows.length + 1, date: new Date().toISOString().slice(0,10), name: data.name || '—', email: data.email || '—', country: data.country || '—', phone: data.phone || '—', address: data.address || '—', href }); write('brochure-downloads', rows); } backdrop.remove(); alert(abstract ? 'Abstract submitted successfully.' : 'Details saved. Opening the brochure.'); if (!abstract && href) window.open(href, '_blank', 'noopener,noreferrer'); });
  };
  document.addEventListener('click', event => { const link = event.target.closest?.('a[href]'); if (!link) return; const href = link.href || ''; if (/submit-abstract/i.test(href)) { event.preventDefault(); window.location.href = `/event-site/submit-abstract.html?event=${encodeURIComponent(eventId)}`; } else if (/brochure|initial-announcement|final-program|abstract-book/i.test(href)) { event.preventDefault(); window.location.href = `/event-site/conference-brochure.html?event=${encodeURIComponent(eventId)}&resource=${encodeURIComponent(href)}`; } });
})();

// Show the header logo in the footer too
(() => {
  const syncFooterLogo = () => {
    const headerLogo = document.querySelector('.top-header img.top-logo');
    if (!headerLogo || !headerLogo.getAttribute('src')) return;

    document.querySelectorAll('#footer .f-logo img').forEach(footerLogo => {
      ['src', 'alt', 'title'].forEach(attr => {
        const value = headerLogo.getAttribute(attr);
        if (value !== null && footerLogo.getAttribute(attr) !== value) {
          footerLogo.setAttribute(attr, value);
        }
      });
      footerLogo.style.maxWidth = '100%';
      footerLogo.style.height = 'auto';
    });
  };

  // Runs again when the saved logo loads from the database after the page opens
  new MutationObserver(syncFooterLogo).observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['src', 'alt', 'title']
  });

  syncFooterLogo();
})();
// Footer colours from Site Settings → Theme Settings
(() => {
  const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
  const key = `velentra-section-content-${eventId}`;
  const style = document.createElement('style');
  document.head.appendChild(style);

  const isHex = c => /^#[0-9a-f]{6}$/i.test(c || '');

  // White text on dark colours, dark text on light colours
  const textFor = hex => {
    const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
    return (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#111111' : '#ffffff';
  };

  const paint = (selector, bg) => `
    ${selector} { background: ${bg} !important; }
    ${selector}, ${selector} :is(a, p, h4, h5, li, b, strong, div, i) { color: ${textFor(bg)} !important; }`;

  const apply = raw => {
    try {
      const content = JSON.parse(raw);
      const theme = { ...content['theme-settings'], ...content.theme };
      const main = theme.themeColor;
      const accent = isHex(theme.accentColor) ? theme.accentColor : main;
      if (!isHex(main)) return;
      style.textContent =
        paint('#footer', main) +
        paint('#footer .footer-content', accent) +
        '#footer .copyright-content, #footer .footer-content .container { background: transparent !important; }';
    } catch { /* no saved theme yet */ }
  };

  const load = async () => {
    apply(sessionStorage.getItem(key) || localStorage.getItem(key) || '{}');
    try {
      const res = await fetch(`/api/state?eventId=${encodeURIComponent(eventId)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const { rows = [] } = await res.json();
      const row = rows.find(r => r.storageKey === key);
      if (row) apply(row.value);
    } catch { /* API unavailable */ }
  };

  window.addEventListener('message', e => { if (e.data?.type === 'velentra-config-sync') load(); });
  window.addEventListener('storage', load);
  load();
})();
// Header and footer menu from Site Settings → Header Section
(() => {
  const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
  const key = `velentra-section-content-${eventId}`;
  let items = null;

  const el = (tag, props = {}, ...kids) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...kids);
    return node;
  };
  const link = (item, text = item.label) => {
    const url = String(item.url || '#').trim();
    return el('a', { href: /^javascript:/i.test(url) ? '#' : url }, text);
  };

  const draw = () => {
    if (!items) return;
    const header = document.querySelector('#mainMenu nav > ul');
    header?.replaceChildren(...items.map(item => {
      if (item.children?.length) {
        const button = el('button', { type: 'button', className: 'dropdown-toggle-btn' },
          `${item.label} `, el('i', { className: 'fa fa-angle-down' }));
        return el('li', { className: 'dropdown' }, button,
          el('ul', { className: 'dropdown-menu' }, ...item.children.map(c => el('li', {}, link(c)))));
      }
      const special = /submit-abstract/i.test(item.url) ? 'spl-1' : /register/i.test(item.url) ? 'spl-2' : '';
      return el('li', { className: special }, link(item, special ? el('span', {}, item.label) : item.label));
    }));
  };
  const apply = raw => {
    try {
      const content = JSON.parse(raw);
      const list = (content.header || content['header-section'])?.navbarItems;
      if (Array.isArray(list)) { items = list; draw(); }
    } catch { /* nothing saved yet */ }
  };

  const load = async () => {
    apply(sessionStorage.getItem(key) || localStorage.getItem(key) || '{}');
    try {
      const res = await fetch(`/api/state?eventId=${encodeURIComponent(eventId)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const { rows = [] } = await res.json();
      const row = rows.find(r => r.storageKey === key);
      if (row) apply(row.value);
    } catch { /* API unavailable */ }
  };

  // Mobile dropdown open/close
  document.addEventListener('click', e => {
    const button = e.target.closest?.('#mainMenu .dropdown-toggle-btn');
    if (!button || window.innerWidth >= 992) return;
    e.stopPropagation();
    const menu = button.nextElementSibling;
    const open = button.parentElement.classList.toggle('resp-active');
    menu.style.cssText = open ? 'display:block;opacity:1;visibility:visible;' : '';
  }, true);

  window.addEventListener('message', e => { if (e.data?.type === 'velentra-config-sync') load(); });
  window.addEventListener('storage', load);
  load();
})();
// Footer menu copies the header menu, with hover dropdowns
(() => {
  const header = document.querySelector('#mainMenu nav > ul');
  const footer = document.querySelector('#footer .footer-nav > ul');
  if (!header || !footer) return;

  const style = document.createElement('style');
  style.textContent = `
    #footer .vf-menu { display:flex; flex-wrap:wrap; justify-content:center; gap:4px 18px; }
    #footer .vf-menu > li { position:relative; border:0; padding:0; }
    #footer .vf-menu > li > a { display:block; padding:8px 0; text-transform:uppercase; }
    #footer .vf-menu .vf-sub { display:none; position:absolute; bottom:100%; left:0; z-index:1000; min-width:220px; margin:0; padding:6px 0; list-style:none; text-align:left; background:#fff !important; border-radius:4px; box-shadow:0 4px 16px rgba(0,0,0,.25); }
    #footer .vf-menu > li.vf-open > .vf-sub, #footer .vf-menu > li:focus-within > .vf-sub { display:block; }
    #footer .vf-menu .vf-sub li { display:block; border:0; margin:0; padding:0; }
    #footer .vf-menu .vf-sub a { display:block; padding:7px 14px; color:#222 !important; }
    #footer .vf-menu .vf-sub a:hover { background:#f0f0f0; }`;
  document.head.appendChild(style);

  const copyLink = (source, text) => {
    const a = document.createElement('a');
    a.href = source?.getAttribute('href') || '#';
    a.textContent = text;
    if (a.getAttribute('href') === '#') a.addEventListener('click', e => e.preventDefault());
    return a;
  };

  const build = () => {
    footer.classList.add('vf-menu');
    footer.replaceChildren(...Array.from(header.children).map(item => {
      const li = document.createElement('li');
      const top = item.querySelector(':scope > a, :scope > button');
      const subs = item.querySelectorAll(':scope > ul a');
      const name = top?.textContent.trim() || '';
      li.append(copyLink(top, subs.length ? `${name} ▾` : name));
      if (subs.length) {
        const ul = document.createElement('ul');
        ul.className = 'vf-sub';
        subs.forEach(sub => {
          const row = document.createElement('li');
          row.append(copyLink(sub, sub.textContent.trim()));
          ul.append(row);
        });
        li.append(ul);
      }
      return li;
    }));
  };

  // Rebuild when the saved menu replaces the header
  new MutationObserver(build).observe(header, { childList: true });
  build();
    // Open on click; close on second click or clicking outside
  document.addEventListener('click', e => {
    const li = e.target.closest?.('#footer .vf-menu > li > a')?.parentElement;
    const hasSub = !!li?.querySelector('.vf-sub');
    if (hasSub) e.preventDefault();
    footer.querySelectorAll(':scope > li').forEach(other => {
      other.classList.toggle('vf-open', hasSub && other === li && !other.classList.contains('vf-open'));
    });
  });
})();
// Conference schedule from the database
(() => {
  const box = document.getElementById('vf-schedule');
  if (!box) return;
  const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
  let active;

  const add = (parent, tag, text, css) => {
    const node = document.createElement(tag);
    node.textContent = text || '';
    node.style.cssText = css || '';
    parent.append(node);
    return node;
  };

  const draw = list => {
    box.replaceChildren();
    const days = [...new Set(list.map(s => s.day))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
    if (!days.includes(active)) active = days[0];
    const tabs = add(box, 'div', '', 'display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:15px;');
    days.forEach(day => {
      const date = list.find(s => s.day === day).date;
      const button = add(tabs, 'button', `${day} | ${date}`, `padding:10px 18px;border:1px solid #fff;cursor:pointer;background:${day === active ? '#fff' : 'transparent'};color:${day === active ? '#000' : '#fff'};`);
      button.onclick = () => { active = day; draw(list); };
    });
    list.filter(s => s.day === active)
      .sort((a, b) => a.time.localeCompare(b.time, undefined, { numeric: true }))
      .forEach(s => {
        const row = add(box, 'div', '', 'display:flex;flex-wrap:wrap;gap:15px;padding:12px;border-bottom:1px solid #444;color:#fff;');
        add(row, 'div', s.time, 'min-width:130px;');
        const info = add(row, 'div', '', 'flex:1;');
        add(info, 'strong', s.title);
        add(info, 'div', [s.speaker, s.venue].filter(Boolean).join(' | '), 'font-size:12px;opacity:.8;');
      });
  };

  const load = async () => {
    try {
      const res = await fetch(`/api/state?eventId=${encodeURIComponent(eventId)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const { rows = [] } = await res.json();
      const row = rows.find(r => r.storageKey === `velentra-schedule2-${eventId}`);
      draw(JSON.parse(row?.value || '[]').filter(s => s.status === 'Published'));
    } catch { /* API unavailable */ }
  };
  // Past videos and gallery from the database
(() => {
  const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';

  const draw = (id, list) => {
    const box = document.getElementById(id);
    if (!box) return;
    box.style.cssText = 'display:flex;gap:20px;overflow-x:auto;padding-bottom:15px;';
    box.closest('section').style.display = list.length ? '' : 'none';
    box.replaceChildren(...list.map(item => {
      const a = document.createElement('a');
      a.href = /^javascript:/i.test(item.url) ? '#' : item.url;
      a.target = '_blank';
      a.rel = 'noopener';
      a.style.cssText = 'flex:0 0 min(340px,85%);color:#fff;text-align:center;';
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title;
      img.style.cssText = 'width:100%;height:220px;object-fit:cover;';
      const name = document.createElement('div');
      name.textContent = item.title;
      name.style.padding = '8px';
      a.append(img, name);
      return a;
    }));
  };

  const load = async () => {
    try {
      const res = await fetch(`/api/state?eventId=${encodeURIComponent(eventId)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const { rows = [] } = await res.json();
      const read = name => JSON.parse(rows.find(r => r.storageKey === `velentra-${name}-${eventId}`)?.value || '[]')
        .filter(r => r.status === 'Published');

      draw('vf-videos', read('videos2').map(v => {
        const yt = v.videoUrl?.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/)?.[1];
        return { title: v.title, url: v.videoUrl, image: v.posterImage || (yt ? `https://img.youtube.com/vi/${yt}/hqdefault.jpg` : '') };
      }));

      const cards = new Map();
      read('gallery2').forEach(g => {
        if (!cards.has(g.eventSlug)) cards.set(g.eventSlug, { title: g.eventTitle || g.title, url: g.url, image: g.image });
      });
      draw('vf-gallery', [...cards.values()]);
    } catch { /* API unavailable */ }
  };

  window.addEventListener('message', e => { if (e.data?.type === 'velentra-config-sync') load(); });
  load();
})();
  // Testimonials from the database
(() => {
  const box = document.getElementById('vf-testimonials');
  if (!box) return;
  const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
  const rank = p => p === 'First' ? -1 : p === 'Middle' ? 500 : p === 'Last' ? 999 : Number(p) || 0;

  const add = (parent, tag, text, css) => {
    const node = document.createElement(tag);
    node.textContent = text || '';
    node.style.cssText = css || '';
    parent.append(node);
    return node;
  };

  const load = async () => {
    try {
      const res = await fetch(`/api/state?eventId=${encodeURIComponent(eventId)}`, { cache: 'no-store' });
      if (!res.ok) return;
      const { rows = [] } = await res.json();
      const row = rows.find(r => r.storageKey === `velentra-testimonials2-${eventId}`);
      const list = JSON.parse(row?.value || '[]')
        .filter(t => t.status === 'Active')
        .sort((a, b) => rank(a.position) - rank(b.position));

      box.style.cssText = 'display:flex;gap:20px;overflow-x:auto;padding-bottom:15px;';
      box.closest('section').style.display = list.length ? '' : 'none';
            // Remove the empty space and centre the cards
      const section = box.closest('section');
      section.style.cssText += 'height:auto !important;min-height:0 !important;padding-bottom:30px !important;margin-bottom:0 !important;';
      [...box.parentElement.children].forEach(el => {
        if (el !== box && el.tagName !== 'H3') el.style.display = 'none';
      });
      box.style.justifyContent = 'safe center';
      box.replaceChildren();
      list.forEach(t => {
        const card = add(box, 'div', '', 'flex:0 0 min(340px,85%);background:#fff;color:#333;padding:20px;border-radius:8px;text-align:center;');
        if (t.image) add(card, 'img', '', 'width:80px;height:80px;border-radius:50%;object-fit:cover;').src = t.image;
        add(card, 'p', t.comment, 'margin:12px 0;color:#333;');
        add(card, 'strong', t.name, 'display:block;color:#111;');
        add(card, 'small', t.designation, 'color:#555;');
      });
    } catch { /* API unavailable */ }
  };

  window.addEventListener('message', e => { if (e.data?.type === 'velentra-config-sync') load(); });
  load();
})();

  window.addEventListener('message', e => { if (e.data?.type === 'velentra-config-sync') load(); });
  load();
})();
