(() => {
  let scientificApiSessions = [];
  let mediaApiPartners = [];
  const apply = () => {
    try {
      if (!document.getElementById('velentra-video-review-preview-style')) {
        const style = document.createElement('style');
        style.id = 'velentra-video-review-preview-style';
        style.textContent = `
          #slider.velentra-gallery-section { position: relative; }
          #slider.velentra-gallery-section .owl-stage-outer { overflow: hidden !important; width: 100% !important; }
          #slider.velentra-gallery-section .owl-nav, #slider.velentra-gallery-section .owl-dots, #slider.velentra-gallery-section .owl-prev, #slider.velentra-gallery-section .owl-next { display: none !important; }
          #slider.velentra-gallery-section .owl-stage.velentra-gallery-stage { display: flex !important; flex-wrap: nowrap !important; gap: 20px !important; width: 100% !important; max-width: 100% !important; height: auto !important; min-height: 300px !important; position: relative !important; left: auto !important; transition: transform .6s ease; will-change: transform; }
          #slider.velentra-gallery-section .owl-stage-outer { display: block !important; height: auto !important; min-height: 300px !important; }
          #slider.velentra-gallery-section .owl-item.velentra-gallery-card { display: block !important; visibility: visible !important; opacity: 1 !important; position: static !important; flex: 0 0 calc((100% - 40px) / 3) !important; width: calc((100% - 40px) / 3) !important; max-width: calc((100% - 40px) / 3) !important; height: auto !important; margin: 0 !important; box-sizing: border-box !important; }
          #slider.velentra-gallery-section .photoGalleryBox { display: block !important; visibility: visible !important; opacity: 1 !important; height: 100% !important; min-height: 300px; background: #fff !important; overflow: hidden !important; }
          #slider.velentra-gallery-section .photoGalleryBox img { display: block; width: 100%; height: 250px; object-fit: cover; }
          #slider.velentra-gallery-section .photoGalleryBox h3 { min-height: 68px; margin: 0; padding: 16px 14px; color: #fff !important; background: rgba(32,35,64,.9); font-size: 16px; line-height: 1.35; text-align: center; }
          .velentra-gallery-arrow { position: absolute; top: 56%; z-index: 5; width: 46px; height: 46px; border: 2px solid #202340; border-radius: 50%; background: rgba(255,255,255,.94); color: #202340; font-size: 32px; line-height: 36px; cursor: pointer; }
          .velentra-gallery-arrow:hover { background: #202340; color: #fff; }
          .velentra-gallery-prev { left: 12px; }
          .velentra-gallery-next { right: 12px; }
          @media (max-width: 900px) { #slider.velentra-gallery-section .owl-item.velentra-gallery-card { flex-basis: calc((100% - 20px) / 2) !important; width: calc((100% - 20px) / 2) !important; max-width: calc((100% - 20px) / 2) !important; } }
          @media (max-width: 560px) { #slider.velentra-gallery-section .owl-item.velentra-gallery-card { flex-basis: 100% !important; width: 100% !important; max-width: 100% !important; } }
          .banner-arrows .owl-stage-outer, .banner-arrows .owl-stage { height: auto !important; min-height: 240px !important; }
          .banner-arrows .owl-item.active { display: block !important; visibility: visible !important; opacity: 1 !important; height: auto !important; min-height: 240px !important; }
          .banner-arrows .owl-item.active .owl-bg-img, .banner-arrows .owl-item.active img { display: block !important; visibility: visible !important; opacity: 1 !important; }
          #header .top-logo, .top-header .top-logo { display: block; width: auto !important; max-width: 100% !important; height: auto !important; max-height: 100% !important; object-fit: contain !important; object-position: center !important; }
          .top-header .col-md-6 > a { display: flex; width: 100%; height: 120px; align-items: center; justify-content: flex-start; overflow: hidden; }
          body { background: #fff !important; }
          .top-header, .top-header .container, .top-header .m-bg { background-color: var(--velentra-theme-color, #a4112b) !important; }
          .top-header h1, .top-header h1 * { color: #000 !important; }
          .top-header .top-add-text-1 { font-family: 'Open Sans', sans-serif; line-height: 1.55; }
          .top-header .top-contact-details { margin-top: 10px; color: #fff; font-family: 'Open Sans', sans-serif; font-size: 13px; line-height: 1.55; }
          .top-header .top-contact-details a { color: #fff; text-decoration: none; }
          .top-header .top-contact-details a:hover { text-decoration: underline; }
          .flash-bar { font-family: 'Open Sans', sans-serif; min-height: 34px; }
          .flash-bar .mobile_notification ul { display: flex; align-items: center; justify-content: center; gap: 22px; margin: 0; padding: 7px 12px; list-style: none; }
          .flash-bar .mobile_notification li { display: inline-flex; align-items: center; gap: 7px; margin: 0; font-size: 13px; line-height: 20px; }
          .flash-bar .mobile_notification li i { color: currentColor; font-size: 13px; }
          .flash-bar .mobile_notification a { color: inherit; font-weight: 600; text-decoration: none; }
          @media (max-width: 767px) { .flash-bar .mobile_notification ul { flex-wrap: wrap; gap: 5px 14px; } .flash-bar .mobile_notification li { font-size: 12px; } }
          #header .logo, .top-header .logo { overflow: hidden; display: flex; align-items: center; justify-content: center; }
          @media (max-width: 767px) { .top-header .col-md-6 > a { height: 90px; justify-content: center; } }
          .velentra-media-carousel { position: relative; display: flex !important; justify-content: center !important; overflow: hidden; width: 100%; }
          .velentra-media-track { display: flex; justify-content: center; gap: 24px; width: 100%; transition: transform .65s ease; }
          .velentra-media-card { flex: 0 0 calc((100% - 48px) / 3); min-width: 0; text-align: center; }
          .velentra-media-card a { display: block; padding: 12px; background: #fff; border: 1px solid #e5e7eb; }
          .velentra-media-card img { display: block; width: 100%; height: 105px; object-fit: contain; }
          @media (max-width: 700px) { .velentra-media-card { flex-basis: calc((100% - 24px) / 2); } }
          @media (max-width: 480px) { .velentra-media-card { flex-basis: 100%; } }
          #past-conference-video-review, #video-reviews, .past-conference-video-review { height: auto !important; max-height: none !important; overflow: visible !important; background: #ad0b2d !important; padding: 42px 0 48px !important; }
          #past-conference-video-review .container, #video-reviews .container, .past-conference-video-review .container { position: relative; max-width: 1120px; margin: 0 auto; padding: 0 54px; }
          .velentra-video-review-heading { color: #fff !important; text-align: center; margin: 0 0 24px; font-size: 30px; line-height: 1.2; font-weight: 600; }
          .velentra-video-review-viewport { position: relative; width: 100% !important; max-width: 100% !important; overflow: hidden !important; clip-path: inset(0); }
          .velentra-video-review-grid { display: flex !important; flex-wrap: nowrap !important; gap: 20px !important; width: 100% !important; max-width: 100% !important; height: auto !important; overflow: visible !important; transition: transform .6s ease; will-change: transform; }
          .velentra-video-review-card { flex: 0 0 calc((100% - 40px) / 3) !important; width: calc((100% - 40px) / 3) !important; min-width: 0 !important; max-width: calc((100% - 40px) / 3) !important; box-sizing: border-box !important; overflow: hidden; border: 0; border-radius: 0; background: #080808 !important; color: #fff !important; box-shadow: none; }
          .velentra-video-review-media { aspect-ratio: 16/9; min-height: 150px; display: grid; place-items: center; overflow: hidden; background: #050505; }
          .velentra-video-review-media iframe, .velentra-video-review-media video, .velentra-video-review-media img { display: block; width: 100%; height: 100%; min-height: 150px; border: 0; object-fit: cover; }
          .velentra-video-review-link { position: relative; display: block; width: 100%; height: 100%; min-height: 150px; color: #fff; text-decoration: none; }
          .velentra-video-review-link img { transition: transform .2s ease, filter .2s ease; }
          .velentra-video-review-link:hover img { transform: scale(1.03); filter: brightness(.72); }
          .velentra-video-review-play { position: absolute; inset: 50% auto auto 50%; transform: translate(-50%, -50%); display: grid; place-items: center; width: 54px; height: 54px; border-radius: 50%; background: #f01f18; color: #fff; font-size: 25px; padding-left: 3px; }
          .velentra-video-review-watch { display: none; }
          .velentra-video-review-card h4 { display: block !important; margin: 0 !important; padding: 17px 10px 18px !important; min-height: 80px; background: #080808 !important; color: #fff !important; font-size: 16px; line-height: 1.35; font-weight: 400; opacity: 1 !important; }
          .velentra-video-review-card p { display: none !important; }
          .velentra-video-review-arrow { position: absolute; top: 50%; z-index: 2; transform: translateY(-50%); width: 48px; height: 48px; border: 2px solid #090909; border-radius: 50%; background: #ad0b2d; color: #fff; font-size: 34px; line-height: 38px; cursor: pointer; }
          .velentra-video-review-arrow:hover { background: #d51b43; }
          .velentra-video-review-prev { left: 0; }
          .velentra-video-review-next { right: 0; }
          @media (max-width: 900px) { .velentra-video-review-card { flex-basis: calc((100% - 20px) / 2) !important; width: calc((100% - 20px) / 2) !important; max-width: calc((100% - 20px) / 2) !important; } }
          @media (max-width: 560px) { .velentra-video-review-card { flex-basis: 100% !important; width: 100% !important; max-width: 100% !important; } }
          .velentra-scientific-detail { margin-top: 22px; padding: 24px; background: #fff; }
          .velentra-scientific-detail h3 { color: #9e1d38; margin: 0 0 12px; }
          .velentra-scientific-detail p { line-height: 1.8; margin: 0 0 18px; }
          .velentra-scientific-detail h4 { color: #202340; margin: 14px 0 10px; }
          .velentra-related-session-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
          .velentra-related-session-grid a { display: block; padding: 12px; border-radius: 4px; background: #202340; color: #fff; text-decoration: none; }
          .velentra-scientific-detail-back { display: inline-block; margin-top: 18px; padding: 9px 14px; border-radius: 4px; background: #9e1d38; color: #fff; text-decoration: none; }
          @media (max-width: 600px) { .velentra-related-session-grid { grid-template-columns: 1fr; } }
          @media (max-width: 560px) { #past-conference-video-review .container, #video-reviews .container, .past-conference-video-review .container { padding: 0 45px; } .velentra-video-review-heading { font-size: 24px; } }
        `;
        document.head.appendChild(style);
        document.documentElement.style.overflowY = 'auto';
        document.body.style.overflowY = 'auto';
      }
      const eventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
      const isEmbeddedPreview = window.location.pathname === '/event-site' || window.location.pathname.startsWith('/event-site/');
      const isStandaloneScientificTemplate = window.location.pathname === '/event-site/scientific-session-detail.html';
      const mirroredScientificSlugs = new Set();
      const scientificDetailHref = slug => {
        const encodedSlug = encodeURIComponent(slug);
        if (!isEmbeddedPreview) return `/program/scientific-sessions/${encodedSlug}`;
        return eventId === 'global' && mirroredScientificSlugs.has(String(slug).toLowerCase())
          ? `/event-site/mirror/program/scientific-sessions/${encodedSlug}/index.html`
          : `/event-site/scientific-session-detail.html?session=${encodedSlug}&event=${encodeURIComponent(eventId)}`;
      };
      const previewPageHref = route => route === '/' ? '/event-site/index.html' : `/event-site/mirror${route.endsWith('/') ? route : `${route}/`}index.html`;
      const normalizeInternalLinks = () => {
        const importedConferenceHosts = new Set(['biofuels-energy.magnusconferences.com', 'www.biofuels-energy.magnusconferences.com']);
        document.querySelectorAll('img[src],script[src],link[href]').forEach(element => {
          const attribute = element.hasAttribute('src') ? 'src' : 'href';
          const rawAsset = element.getAttribute(attribute) || '';
          if (/^\/\/uploads\//i.test(rawAsset)) element.setAttribute(attribute, `/event-site${rawAsset.slice(1)}`);
          else if (/^\/uploads\//i.test(rawAsset)) element.setAttribute(attribute, `/event-site${rawAsset}`);
        });
        document.querySelectorAll('a[href]').forEach(anchor => {
          const rawHref = anchor.getAttribute('href') || '';
          const relativeSessionPath = rawHref.match(/^\/program\/scientific-sessions\/([^/?#]+)\/?(?:[?#].*)?$/i);
          if (relativeSessionPath) {
            if (isEmbeddedPreview) {
              anchor.setAttribute('href', scientificDetailHref(relativeSessionPath[1]));
              anchor.removeAttribute('target');
              anchor.removeAttribute('rel');
            }
            return;
          }
          if (isEmbeddedPreview && rawHref.startsWith('/') && !rawHref.startsWith('/event-site/')) {
            anchor.setAttribute('href', previewPageHref(rawHref.split(/[?#]/)[0] || '/') + rawHref.slice(rawHref.split(/[?#]/)[0].length));
            anchor.removeAttribute('target');
            anchor.removeAttribute('rel');
            return;
          }
          if (!/^https?:\/\//i.test(rawHref)) return;
          try {
            const url = new URL(rawHref, window.location.href);
            if (!importedConferenceHosts.has(url.hostname.toLowerCase())) return;
            const sessionPath = url.pathname.match(/^\/program\/scientific-sessions\/([^/]+)\/?$/i);
            if (sessionPath) {
              // The preview is mounted at /event-site/index.html. A root
              // absolute URL would escape the iframe and hit the portal's
              // React router, which correctly returns 404 for this page.
              anchor.setAttribute('href', scientificDetailHref(sessionPath[1]));
            } else {
              anchor.setAttribute('href', isEmbeddedPreview
                ? `${previewPageHref(url.pathname || '/')}${url.search}${url.hash}`
                : `${url.pathname || '/'}${url.search}${url.hash}`);
            }
            anchor.removeAttribute('target');
            anchor.removeAttribute('rel');
          } catch {
            // Leave malformed or non-URL links untouched.
          }
        });
      };
      if (eventId !== 'global') {
        // The public page can be opened in a browser that has never visited
        // the admin portal, so do not validate against the admin-only browser
        // registry. The server-injected event ID and event-scoped API state
        // are authoritative for this public subdomain.
      }
      const scopedConfigKey = `velentra-site-config-${eventId}`;
      const raw = sessionStorage.getItem(scopedConfigKey) || localStorage.getItem(scopedConfigKey) || (eventId === 'global' ? sessionStorage.getItem('velentra-site-config-global') || localStorage.getItem('velentra-site-config-global') : null);
      const sectionRaw = sessionStorage.getItem(`velentra-section-content-${eventId}`) || localStorage.getItem(`velentra-section-content-${eventId}`);
      const sectionValues = sectionRaw ? JSON.parse(sectionRaw) : {};
      // Header Section is the Employee Portal source of truth for the public
      // header. Merge it last so an older Website Editor snapshot cannot
      // restore stale title, date, venue, address, color, or image values.
      const headerSectionValues = { ...(sectionValues.header || {}), ...(sectionValues['header-section'] || {}) };
      // Employee Site Settings writes canonical values under `footer` and
      // `theme`. Keep those values last so older Website Editor snapshots
      // cannot overwrite saved Footer or Theme Settings after a refresh.
      const values = { ...(raw ? JSON.parse(raw) : {}), ...(sectionValues.hero || {}), ...(sectionValues.about || {}), ...(sectionValues['past-conference'] || {}), ...(sectionValues['footer-section'] || {}), ...(sectionValues.footer || {}), ...(sectionValues['theme-settings'] || {}), ...(sectionValues.theme || {}), ...(sectionValues['conference-credits'] || {}), ...headerSectionValues };
      const configuredThemeColor = values.themeColor || values['Theme Color'] || values.backgroundColor || values['Primary color'];
      if (configuredThemeColor) document.documentElement.style.setProperty('--velentra-theme-color', configuredThemeColor);
      const heading = document.querySelector('.top-header h1');
      const subtitle = document.querySelector('.top-header h4');
      const logo = document.querySelector('.top-logo');
      const banner = document.querySelector('.owl-bg-img img');
      const topHeader = document.querySelector('.top-header');
      const header = document.querySelector('#header');
      const mainMenu = document.querySelector('#mainMenu');
      const flashBar = document.querySelector('.flash-bar');
      const configuredAccentColor = values.accentColor || values['Accent Color'] || values['Accent color'];
      if (values['Website title'] && heading) heading.textContent = values['Website title'];
      // Employee Portal > Site Settings > Header Section stores the main
      // heading as `heading`; Website Editor stores the equivalent as `title`.
      // Apply both forms to the imported public template.
      const configuredHeading = values.heading || values.title;
      if (configuredHeading && heading) heading.textContent = configuredHeading;
      if (heading) {
        heading.style.color = '#000';
        heading.querySelectorAll('*').forEach(node => { node.style.color = '#000'; });
      }
      if (values['Hero subtitle'] && subtitle) subtitle.textContent = values['Hero subtitle'];
      if (values['Header logo URL'] && logo) logo.src = values['Header logo URL'];
      if (values['Hero banner URL'] && banner) banner.src = values['Hero banner URL'];
      if (values['Primary color']) {
        if (topHeader) topHeader.style.backgroundColor = values['Primary color'];
        if (header) header.style.backgroundColor = values['Primary color'];
        if (mainMenu) mainMenu.style.backgroundColor = values['Primary color'];
      }
      if (values['Accent color'] && flashBar) flashBar.style.backgroundColor = values['Accent color'];
      if (values.topText && flashBar) flashBar.textContent = values.topText;
      if (values.backgroundColor) {
        if (topHeader) topHeader.style.backgroundColor = values.backgroundColor;
        if (header) header.style.backgroundColor = values.backgroundColor;
        if (mainMenu) mainMenu.style.backgroundColor = values.backgroundColor;
      }
      if (values.topTextColor) {
        document.querySelectorAll('.hybrid-text, .hybrid-text *').forEach(node => { node.style.color = values.topTextColor; });
      }
      if (values.logoUrl && logo) logo.src = values.logoUrl;
      if (values.conferenceLogoUrl && logo) logo.src = values.conferenceLogoUrl;
      if (logo) {
        logo.style.width = 'auto';
        logo.style.height = 'auto';
        logo.style.maxWidth = '100%';
        logo.style.maxHeight = '100%';
        logo.style.objectFit = 'contain';
        logo.style.objectPosition = 'center';
        logo.style.display = 'block';
      }
      if (values.title && heading) heading.textContent = values.title;
      if (values.heading && heading) heading.textContent = values.heading;
      if (values.subtitle && subtitle) subtitle.textContent = values.subtitle;
      if (values.imageUrl && banner) banner.src = values.imageUrl;
      if (values.themeBannerUrl && banner) banner.src = values.themeBannerUrl;
      if (values.themeColor) {
        if (topHeader) topHeader.style.backgroundColor = values.themeColor;
        if (header) header.style.backgroundColor = values.themeColor;
        if (mainMenu) mainMenu.style.backgroundColor = values.themeColor;
      }
      if (values.accentColor && flashBar) flashBar.style.backgroundColor = values.accentColor;
      if (configuredAccentColor) {
        if (mainMenu) mainMenu.style.backgroundColor = configuredAccentColor;
        if (flashBar) flashBar.style.backgroundColor = configuredAccentColor;
      }
      const hybridText = document.querySelector('.hybrid-text');
      if (values.topHeader && hybridText) hybridText.innerHTML = `<div>${String(values.topHeader).replace(/\n/g, '<br>')}</div>`;
      const navigationValue = values.navbarItems || values.navigation || values['Navigation links'];
      if (navigationValue) {
        const navigationItems = Array.isArray(navigationValue)
          ? navigationValue.map((item, index) => ({ id: item.id || `nav-${index}`, label: String(item.label || '').trim(), url: String(item.url || '#'), children: Array.isArray(item.children) ? item.children : [] })).filter(item => item.label)
          : String(navigationValue).split(/[,\n|]+/).map((label, index) => ({ id: `nav-${index}`, label: label.trim(), url: '#', children: [] })).filter(item => item.label);
        const menu = document.querySelector('#mainMenu nav > ul');
        if (menu) {
          menu.replaceChildren();
          navigationItems.forEach(item => {
            const listItem = document.createElement('li');
            const children = item.children.filter(child => child && String(child.label || '').trim());
            if (children.length) {
              listItem.className = 'dropdown';
              const button = document.createElement('button');
              button.type = 'button';
              button.className = 'dropdown-toggle-btn';
              button.setAttribute('aria-haspopup', 'true');
              button.setAttribute('aria-expanded', 'false');
              button.textContent = ` ${item.label} `;
              const icon = document.createElement('i');
              icon.className = 'fa fa-angle-down';
              button.appendChild(icon);
              const submenu = document.createElement('ul');
              submenu.className = 'dropdown-menu';
              submenu.style.display = 'none';
              children.forEach(child => {
                const childItem = document.createElement('li');
                const childLink = document.createElement('a');
                childLink.href = String(child.url || '#');
                childLink.textContent = String(child.label || '');
                childLink.title = childLink.textContent;
                childItem.appendChild(childLink);
                submenu.appendChild(childItem);
              });
              button.addEventListener('click', event => {
                event.preventDefault();
                const open = submenu.style.display !== 'none';
                submenu.style.display = open ? 'none' : 'block';
                button.setAttribute('aria-expanded', String(!open));
              });
              listItem.append(button, submenu);
            } else {
              const link = document.createElement('a');
              link.href = item.url || '#';
              link.textContent = ` ${item.label} `;
              link.title = item.label;
              listItem.appendChild(link);
            }
            menu.appendChild(listItem);
          });
        }
      }
      const quickLinksBox = document.querySelector('.quickLinks');
      const configuredQuickLinks = Array.isArray(values.quickLinks) ? values.quickLinks.filter(item => item && String(item.label || '').trim()) : null;
      if (quickLinksBox && configuredQuickLinks) {
        const title = quickLinksBox.querySelector('h2');
        if (title) title.textContent = values.quickLinksTitle || 'Quick Links';
        quickLinksBox.querySelectorAll('a').forEach(link => link.remove());
        configuredQuickLinks.forEach(item => {
          const link = document.createElement('a');
          link.className = 'btn btn-light btn-creative btn-icon-holder btn-shadow btn-light-hover';
          link.href = String(item.url || '#');
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          link.title = String(item.label || 'Quick link');
          link.appendChild(document.createTextNode(` ${String(item.label || '')} `));
          const icon = document.createElement('i');
          icon.className = 'fa fa-arrow-right';
          link.appendChild(icon);
          quickLinksBox.appendChild(link);
        });
      }
      const announcementValue = values.announcementBar || values['Announcement Bar'] || values.topText;
      if (announcementValue && flashBar) {
        const list = flashBar.querySelector('.mobile_notification ul');
        if (list) {
          list.replaceChildren();
          String(announcementValue).split(String.fromCharCode(10)).map(line => line.trim()).filter(Boolean).forEach((text, index) => {
            const item = document.createElement('li');
            const icon = document.createElement('i');
            icon.className = `fa ${index === 0 ? 'fa-bullhorn' : 'fa-angle-right'}`;
            icon.setAttribute('aria-hidden', 'true');
            const label = document.createElement('span');
            label.textContent = text;
            item.append(icon, label);
            list.appendChild(item);
          });
        }
      }
      const formatDate = value => {
        if (!value) return '';
        const parsed = new Date(`${value}T00:00:00`);
        return Number.isNaN(parsed.getTime()) ? String(value) : parsed.toLocaleDateString('en-US', { month: 'long', day: '2-digit', year: 'numeric' });
      };
      const dateRange = values.startDate || values.endDate ? `${formatDate(values.startDate)}${values.startDate && values.endDate ? ' - ' : ''}${formatDate(values.endDate)}` : '';
      if ((dateRange || values.venue) && subtitle) subtitle.textContent = `${dateRange}${dateRange && values.venue ? ' | ' : ''}${values.venue || ''}`;
      const dateBar = document.querySelector('.top-header .c-date');
      if ((dateRange || values.venue) && dateBar) dateBar.textContent = `${dateRange}${dateRange && values.venue ? ' | ' : ''}${values.venue || ''}`;
      const hotelAddress = document.querySelector('.top-header .top-add-text-1');
      if ((values.hotel || values.address) && hotelAddress) hotelAddress.innerHTML = [values.hotel, values.address].filter(Boolean).join('<br>');
      const topContact = document.querySelector('.top-header .top-contact-details');
      if (topContact) {
        topContact.replaceChildren();
        const contactItems = [
          ['Phone', values.headerPhone],
          ['Whatsapp', values.headerWhatsapp],
          ['Email', values.headerEmail],
        ].filter(([, value]) => String(value || '').trim());
        contactItems.forEach(([label, value], index) => {
          if (index) topContact.appendChild(document.createElement('br'));
          const line = document.createElement('span');
          const labelNode = document.createElement('strong');
          labelNode.textContent = `${label}: `;
          line.appendChild(labelNode);
          if (label === 'Email') {
            const link = document.createElement('a');
            link.href = `mailto:${String(value).trim()}`;
            link.textContent = String(value).trim();
            line.appendChild(link);
          } else {
            line.appendChild(document.createTextNode(String(value).trim()));
          }
          topContact.appendChild(line);
        });
      }
      const aboutBox = document.querySelector('.about-box');
      aboutBox?.querySelectorAll('img, .velentra-about-image').forEach(image => image.remove());
      const aboutHeading = aboutBox?.querySelector('.heading h3');
      const configuredAboutHeading = values.aboutHeading || values['About Heading'];
      if (configuredAboutHeading && aboutHeading) aboutHeading.textContent = configuredAboutHeading;
      const hasAboutContent = Object.prototype.hasOwnProperty.call(values, 'aboutContent') || Object.prototype.hasOwnProperty.call(values, 'About Content');
      const configuredAboutContent = Object.prototype.hasOwnProperty.call(values, 'aboutContent') ? values.aboutContent : values['About Content'];
      if (hasAboutContent && aboutBox) {
        const existingParagraphs = [...aboutBox.querySelectorAll(':scope > p')];
        const paragraphs = String(configuredAboutContent).split(/\n\s*\n/).map(value => value.trim()).filter(Boolean);
        existingParagraphs.forEach(paragraph => paragraph.remove());
        paragraphs.forEach(text => {
          const paragraph = document.createElement('p');
          paragraph.style.textAlign = 'justify';
          paragraph.textContent = text;
          aboutBox.appendChild(paragraph);
        });
      }
      const pastConferenceItems = Array.isArray(values.items) ? values.items.filter(item => item && String(item.title || '').trim() && String(item.status || 'Published') !== 'Hidden') : null;
      if (pastConferenceItems) {
        const pastSection = Array.from(document.querySelectorAll('section')).find(section => /past conference information/i.test(section.querySelector('h3')?.textContent || ''));
        if (pastSection) {
          pastSection.dataset.velentraManaged = 'true';
          pastSection.style.display = pastConferenceItems.length ? '' : 'none';
          const heading = pastSection.querySelector('h3');
          if (heading) heading.textContent = 'Past Conference Information';
          const tabs = pastSection.querySelector('.pciTabs, .tabs');
          if (tabs && pastConferenceItems.length) {
            tabs.replaceChildren();
            const navigation = document.createElement('ul');
            navigation.className = 'tabs-navigation';
            const content = document.createElement('div');
            content.className = 'tabs-content scrollTab';
            pastConferenceItems.forEach((item, index) => {
              const paneId = `velentra-past-conference-${index}`;
              const tabItem = document.createElement('li');
              if (index === 0) tabItem.className = 'active';
              const tabLink = document.createElement('a');
              tabLink.href = `#${paneId}`;
              tabLink.textContent = String(item.title || `Past Conference ${index + 1}`);
              tabItem.appendChild(tabLink);
              navigation.appendChild(tabItem);
              const pane = document.createElement('div');
              pane.className = `tab-pane${index === 0 ? ' active' : ''}`;
              pane.id = paneId;
              if (item.imageUrl) {
                const image = document.createElement('img');
                image.src = String(item.imageUrl);
                image.alt = String(item.title || 'Past conference');
                image.className = 'img-responsive';
                pane.appendChild(image);
              }
              String(item.text || '').split(/\n\s*\n/).map(text => text.trim()).filter(Boolean).forEach(text => {
                const paragraph = document.createElement('p');
                paragraph.style.textAlign = 'justify';
                paragraph.textContent = text;
                pane.appendChild(paragraph);
              });
              (Array.isArray(item.links) ? item.links : []).filter(link => link && String(link.label || '').trim() && String(link.url || '').trim()).forEach(link => {
                const anchor = document.createElement('a');
                anchor.href = String(link.url);
                anchor.textContent = String(link.label);
                anchor.style.display = 'block';
                pane.appendChild(anchor);
              });
              content.appendChild(pane);
            });
            tabs.append(navigation, content);
          }
        }
      }
      if (values.bottomBarColor && dateBar) dateBar.style.backgroundColor = values.bottomBarColor;
      const editableFooterAddress = document.querySelector('#footer .footer-organizer-sec .org-add, .footer-address, footer address, footer .address');
      if (values.footerAddress && editableFooterAddress) editableFooterAddress.innerHTML = values.footerAddress;
      const footerPhoneNodes = document.querySelectorAll('#footer .footer-organizer-sec .org-call');
      if (values.phone && footerPhoneNodes[0]) footerPhoneNodes[0].innerHTML = `<strong>Phone:</strong> ${values.phone}`;
      if (values.whatsapp && footerPhoneNodes[1]) footerPhoneNodes[1].innerHTML = `<strong>Whatsapp:</strong> ${values.whatsapp}`;
      const footerMailLinks = document.querySelectorAll('#footer .list-icon a[href^="mailto:"]');
      [values.email1, values.email2, values.email3].forEach((email, index) => {
        const link = footerMailLinks[index];
        if (email && link) { link.href = `mailto:${email}`; link.textContent = email; link.title = email; }
      });
      [[values.facebook, '#footer .social-facebook a'], [values.twitter, '#footer .social-twitter a'], [values.youtube, '#footer .social-youtube a']].forEach(([url, selector]) => {
        const link = url && document.querySelector(selector);
        if (link) link.href = url;
      });
      const scientificManagedRows = scientificApiSessions;
      const scientificManagedItems = scientificManagedRows.map(row => ({
        title: row.details?.['Session Title'] || row.title || '',
        link: row.details?.['Session Title'] && row.details?.Link && row.details?.Link.split('/').pop() !== String(row.details['Session Title']).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
          ? `/program/scientific-sessions/${String(row.details['Session Title']).toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')}`
          : (row.details?.Link || row.Link || ''),
        description: row.details?.['Session Description'] || '',
        fullDescription: row.details?.['Full Session Description'] || '',
        isNew: row.details?.__managedScientificSession === 'true',
        status: row.status || 'Active'
      })).filter(item => item.title);
      const scientificItems = [...scientificManagedItems];
      const scientificSlug = value => String(value || '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
      const detailMatch = window.location.pathname.match(/^\/program\/scientific-sessions\/([^/]+)\/?$/i)
        || new URLSearchParams(window.location.search).get('session')?.match(/^(.+)$/i);
      if (isEmbeddedPreview && detailMatch && !isStandaloneScientificTemplate) {
        const requestedSlug = decodeURIComponent(detailMatch[1]).toLowerCase();
        const selectedSession = scientificItems.find(item => {
          const linkedSlug = String(item.link || '').split('/').filter(Boolean).pop()?.toLowerCase();
          return scientificSlug(item.title) === requestedSlug || linkedSlug === requestedSlug;
        }) || {
          title: requestedSlug.split('-').map(word => word ? word[0].toUpperCase() + word.slice(1) : '').join(' '),
          description: 'Session details will be announced soon.',
          fullDescription: 'Session details will be announced soon.',
          status: 'Active'
        };
        if (selectedSession) {
          const wrapper = document.querySelector('#wrapper');
          const existingDetail = document.getElementById('velentra-scientific-session-detail');
          existingDetail?.remove();
          if (wrapper) {
            Array.from(wrapper.children).forEach(child => {
              if (child.tagName === 'SECTION' && !child.classList.contains('top-header') && !child.classList.contains('flash-bar')) child.style.display = 'none';
            });
            const detailSection = document.createElement('section');
            detailSection.id = 'velentra-scientific-session-detail';
            detailSection.className = 'p-t-20 p-b-40 background-white';
            const container = document.createElement('div'); container.className = 'container';
            const title = document.createElement('h2'); title.textContent = selectedSession.title || 'Scientific Session';
            const detail = document.createElement('div'); detail.className = 'velentra-scientific-detail';
            const detailTitle = document.createElement('h3'); detailTitle.textContent = selectedSession.title || 'Scientific Session'; detail.appendChild(detailTitle);
            const description = document.createElement('p'); description.textContent = selectedSession.fullDescription || selectedSession.description || 'Session details will be announced soon.'; detail.appendChild(description);
            const relatedHeading = document.createElement('h4'); relatedHeading.textContent = 'Related Sessions'; detail.appendChild(relatedHeading);
            const relatedGrid = document.createElement('div'); relatedGrid.className = 'velentra-related-session-grid';
            scientificItems.filter(item => item.title && item.title !== selectedSession.title && (item.status || 'Active') !== 'Hidden').slice(0, 6).forEach((item, index) => {
              const related = document.createElement('a'); related.href = scientificDetailHref(scientificSlug(item.title)); related.textContent = `${index + 1}. ${item.title}`; relatedGrid.appendChild(related);
            });
            detail.appendChild(relatedGrid);
            const back = document.createElement('a'); back.className = 'velentra-scientific-detail-back'; back.href = isEmbeddedPreview ? '/event-site/index.html' : '/'; back.textContent = 'Back to Home'; detail.appendChild(back);
            container.appendChild(title); container.appendChild(detail); detailSection.appendChild(container);
            const footer = wrapper.querySelector('footer'); wrapper.insertBefore(detailSection, footer || null);
          }
        }
      }
      if (isStandaloneScientificTemplate && detailMatch) {
        const requestedSlug = decodeURIComponent(detailMatch[1]).toLowerCase();
        const selectedSession = scientificItems.find(item => {
          const linkedSlug = String(item.link || '').split('/').filter(Boolean).pop()?.toLowerCase();
          return scientificSlug(item.title) === requestedSlug || linkedSlug === requestedSlug;
        }) || { title: requestedSlug.split('-').map(word => word ? word[0].toUpperCase() + word.slice(1) : '').join(' '), description: 'Session details will be announced soon.', fullDescription: 'Session details will be announced soon.', status: 'Active' };
        const title = selectedSession.title || 'Scientific Session';
        const pageTitleHeading = document.querySelector('.page-title h1');
        if (pageTitleHeading) pageTitleHeading.textContent = title;
        const breadcrumbTitle = document.querySelector('#page-title .breadcrumb li.active');
        if (breadcrumbTitle) breadcrumbTitle.textContent = ` ${title} `;
        const sessionTitle = document.querySelector('.session-individual .s-titel');
        if (sessionTitle) sessionTitle.textContent = title;
        const descriptionNode = document.querySelector('.session-individual .s-titel')?.parentElement?.querySelector('p');
        if (descriptionNode) descriptionNode.textContent = selectedSession.fullDescription || selectedSession.description || 'Session details will be announced soon.';
        const relatedList = document.querySelector('.session-individual .related-sessions > ul');
        if (relatedList && scientificItems.length) {
          relatedList.innerHTML = '';
          scientificItems.filter(item => item.title && item.title !== title && (item.status || 'Active') !== 'Hidden').forEach((item, index) => {
            const listItem = document.createElement('li');
            const link = document.createElement('a'); link.href = scientificDetailHref(scientificSlug(item.title)); link.title = item.title;
            const number = document.createElement('span'); number.textContent = `${index + 1}. `;
            link.appendChild(number); link.appendChild(document.createTextNode(item.title)); listItem.appendChild(link); relatedList.appendChild(listItem);
          });
        }
      }
      const scientificList = document.querySelector('.sessions-new ul.scientific');
      if (scientificList) scientificList.innerHTML = '';
      if (scientificItems.length) {
        if (scientificList) {
          const existingLinks = new Map(Array.from(scientificList.querySelectorAll('a')).map(anchor => [anchor.textContent.trim(), anchor.getAttribute('href') || '']));
          const visibleScientificItems = scientificItems.filter(item => (item.status || 'Active') !== 'Hidden').slice().sort((a, b) => Number(Boolean(b.isNew)) - Number(Boolean(a.isNew))).slice(0, 15);
          scientificList.innerHTML = '';
          visibleScientificItems.forEach(item => {
            const li = document.createElement('li'); const link = document.createElement('a');
            link.href = existingLinks.get(item.title) || item.link || '#';
            link.textContent = item.title || 'Scientific Session'; link.title = item.title || '';
            li.appendChild(link); scientificList.appendChild(li);
          });
        }
      }
      const footerAddress = document.querySelector('.footer-address, footer address, footer .address');
      if (values.footerAddress && footerAddress) footerAddress.innerHTML = values.footerAddress;
      const readManagedRecords = (kind) => {
        const listId = kind === 'banner' ? 'banner-images' : 'media-partner';
        const sectionId = kind === 'banner' ? 'hero' : 'media-partner';
        if (kind === 'media') {
          return mediaApiPartners
            .filter(item => (item.status || 'Published') !== 'Hidden')
            .map(item => ({ partnerName: item.name || '', partnerUrl: item.websiteUrl || '', partnerLogoUrl: item.logoUrl || '', status: item.status || 'Published' }))
            .filter(item => item.partnerName && item.partnerLogoUrl);
        }
        const defaults = kind === 'banner'
          ? [{ title: 'Biofuels Conferences 2027', imageUrl: '/event-site/uploads/banners/2nd-edition-of-global-conference-on-3685.jpg', altText: 'Biofuels Conferences 2027', status: 'Published' }]
          : [{ partnerName: 'Conference Alerts', partnerUrl: 'https://www.conferencealerts.in/eventdetail/2855037', partnerLogoUrl: '/event-site/uploads/logos/conference-alerts-8149.png', status: 'Published' }];
        const candidates = [];
        const normalize = value => value?.values ? { ...value.values, title: value.title || value.values.title, status: value.status || value.values.Status } : value?.details ? { ...value.details, title: value.title, status: value.status, isOriginal: value.details.__managedOriginal === 'true' } : value;
        const push = value => { if (!value) return; if (Array.isArray(value)) value.forEach(push); else if (value.items) push(value.items); else candidates.push(normalize(value)); };
        // Banner records retain their existing local preview behavior. Media Partner records use the database branch above.
        if (!['banner', 'media'].includes(kind)) push(sectionValues[sectionId]);
        if (eventId === 'global') {
          try { push(JSON.parse(localStorage.getItem(`velentra-admin-media-${listId}`) || sessionStorage.getItem(`velentra-admin-media-${listId}`) || 'null')); } catch {}
        }
        try {
          const managed = JSON.parse(localStorage.getItem(`velentra-managed-media-${eventId}`) || sessionStorage.getItem(`velentra-managed-media-${eventId}`) || '{}');
          push(managed[listId]);
        } catch {}
        const normalized = [...candidates].map(item => item.values ? item.values : item).filter(item => (item.status || item.displayStatus || 'Published') !== 'Hidden');
        const original = defaults[0];
        const isOriginal = item => kind === 'banner'
          ? item.title === original.title || item.isOriginal === true
          : (item.partnerName || item['Partner name']) === original.partnerName || item.isOriginal === true || item.__managedOriginal === true;
        const managedOriginal = normalized.find(isOriginal);
        const additions = normalized.filter(item => !isOriginal(item) && (kind === 'banner' ? item.title !== original.title : (item.partnerName || item['Partner name']) !== original.partnerName));
        const rows = [managedOriginal || original, ...additions];
        const unique = rows.filter((item, index, list) => index === list.findIndex(other => (kind === 'banner' ? (other.imageUrl || other.Image || other['Image URL'] || other.title) : (other.partnerUrl || other.WebsiteURL || other['Website URL'] || other.partnerName)) === (kind === 'banner' ? (item.imageUrl || item.Image || item['Image URL'] || item.title) : (item.partnerUrl || item.WebsiteURL || item['Website URL'] || item.partnerName))));
        if (kind === 'banner') return unique.map(item => ({ ...item, imageUrl: item.imageUrl || item.Image || item['Image URL'] || item['Image'] || '/event-site/uploads/banners/2nd-edition-of-global-conference-on-3685.jpg' }));
        return unique;
      };
      const bannerRecords = readManagedRecords('banner');
      const bannerHost = document.querySelector('.banner-arrows');
      const bannerStage = bannerHost?.querySelector('.owl-stage');
      const bannerPrev = bannerHost?.querySelector('.owl-prev');
      const bannerNext = bannerHost?.querySelector('.owl-next');
      if (bannerHost && bannerStage && bannerRecords.length) {
        bannerStage.innerHTML = '';
        bannerStage.style.width = '100%';
        bannerStage.style.display = 'flex';
        bannerStage.style.visibility = 'visible';
        bannerStage.style.opacity = '1';
        bannerStage.style.height = 'auto';
        const bannerOuter = bannerStage.parentElement; if (bannerOuter) { bannerOuter.style.height = 'auto'; bannerOuter.style.overflow = 'hidden'; }
        const bannerCarousel = bannerHost.querySelector('.owl-carousel'); if (bannerCarousel) bannerCarousel.style.height = 'auto';
        bannerStage.style.transition = 'transform .55s ease';
        bannerStage.style.transform = 'translate3d(0,0,0)';
        bannerRecords.forEach((item, index) => {
          const outer = document.createElement('div'); outer.className = `owl-item ${index === 0 ? 'active' : ''}`; outer.style.setProperty('display', 'block', 'important'); outer.style.setProperty('visibility', 'visible', 'important'); outer.style.setProperty('opacity', '1', 'important'); outer.style.setProperty('flex', '0 0 100%', 'important'); outer.style.setProperty('width', '100%', 'important'); outer.style.marginRight = '0';
          const box = document.createElement('div'); box.className = 'owl-bg-img'; box.style.height = 'auto'; box.style.visibility = 'visible'; box.style.opacity = '1';
          const image = document.createElement('img'); image.className = 'img-responsive'; image.style.display = 'block'; image.style.width = '100%'; image.style.height = 'auto'; image.style.minHeight = '240px'; image.style.objectFit = 'cover'; image.loading = 'eager'; image.src = values.themeBannerUrl || item.imageUrl || item.Image || item['Image URL'] || item['Image'] || '/event-site/uploads/banners/2nd-edition-of-global-conference-on-3685.jpg'; image.alt = item.altText || item['Alt text'] || item.title || 'Conference banner';
          box.appendChild(image); outer.appendChild(box); bannerStage.appendChild(outer);
        });
        const dots = bannerHost.querySelector('.owl-dots');
        if (dots) { dots.innerHTML = bannerRecords.map((_, index) => `<div class="owl-dot ${index === 0 ? 'active' : ''}"><span></span></div>`).join(''); }
        let bannerIndex = 0;
        const moveBanner = direction => {
          bannerIndex += direction; if (bannerIndex >= bannerRecords.length) bannerIndex = 0; if (bannerIndex < 0) bannerIndex = bannerRecords.length - 1;
          bannerStage.style.transform = `translate3d(-${bannerIndex * 100}%,0,0)`;
          bannerStage.querySelectorAll('.owl-item').forEach((item, index) => item.classList.toggle('active', index === bannerIndex));
          dots?.querySelectorAll('.owl-dot').forEach((dot, index) => dot.classList.toggle('active', index === bannerIndex));
        };
        if (bannerRecords.length > 1) { if (bannerPrev) bannerPrev.onclick = event => { event.preventDefault(); moveBanner(-1); }; if (bannerNext) bannerNext.onclick = event => { event.preventDefault(); moveBanner(1); }; }
      }
      const mediaRecords = readManagedRecords('media');
      const mediaHeading = [...document.querySelectorAll('h3')].find(node => /media partner/i.test(node.textContent || ''));
      const mediaSection = mediaHeading?.closest('section');
      const mediaRow = mediaSection?.querySelector('.row, .velentra-media-carousel');
      if (mediaSection && mediaRow) {
        mediaRow.innerHTML = ''; mediaRow.className = 'velentra-media-carousel';
        const mediaTrack = document.createElement('div'); mediaTrack.className = 'velentra-media-track';
        mediaRecords.forEach(item => { const card = document.createElement('div'); card.className = 'velentra-media-card'; const link = document.createElement('a'); link.href = item.partnerUrl || item.WebsiteURL || item['Website URL'] || '#'; link.target = '_blank'; link.rel = 'noopener noreferrer'; const image = document.createElement('img'); image.src = item.partnerLogoUrl || item.Logo || item['Logo URL'] || ''; image.alt = item.partnerName || item['Partner name'] || 'Media partner'; link.appendChild(image); card.appendChild(link); mediaTrack.appendChild(card); });
        mediaRow.appendChild(mediaTrack);
        if (mediaSection._velentraMediaTimer) clearInterval(mediaSection._velentraMediaTimer);
        let mediaIndex = 0; const moveMedia = () => { const visible = window.innerWidth <= 480 ? 1 : window.innerWidth <= 700 ? 2 : 3; const max = Math.max(0, mediaRecords.length - visible); if (!max) return; mediaIndex = mediaIndex >= max ? 0 : mediaIndex + 1; const card = mediaTrack.querySelector('.velentra-media-card'); const gap = 24; const step = card ? card.getBoundingClientRect().width + gap : 0; mediaTrack.style.transform = `translateX(-${mediaIndex * step}px)`; };
        if (mediaRecords.length > 1) mediaSection._velentraMediaTimer = setInterval(moveMedia, 3200);
      }
      const sessionsRaw = localStorage.getItem(`velentra-conference-sessions-${eventId}`) || sessionStorage.getItem(`velentra-conference-sessions-${eventId}`);
      const sessions = sessionsRaw ? JSON.parse(sessionsRaw).filter(item => item.status !== 'Hidden') : [];
      const sessionStartMinutes = value => { const match = String(value || '').trim().match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i); if (!match) return Number.POSITIVE_INFINITY; let hour = Number(match[1]); const minute = Number(match[2]); if (match[3]) { const period = match[3].toUpperCase(); if (period === 'PM' && hour < 12) hour += 12; if (period === 'AM' && hour === 12) hour = 0; } return hour * 60 + minute; };
      const schedule = document.querySelector('#schedule');
      const scheduleTabs = schedule?.querySelector('.tabs-content');
      if (schedule && scheduleTabs && sessions.length) {
        const groups = [...new Set(sessions.map(item => item.day || 'Day 1'))];
        const navigation = schedule.querySelector('.tabs-navigation');
        if (navigation) {
          navigation.innerHTML = groups.map((day, index) => { const date = sessions.find(item => (item.day || 'Day 1') === day)?.date || ''; return `<li class="${index === 0 ? 'active' : ''}"><a href="#velentra-event-${index + 1}">${day}<br><span>${date}</span></a></li>`; }).join('');
          }
        scheduleTabs.innerHTML = groups.map((day, index) => { const rows = sessions.filter(item => (item.day || 'Day 1') === day).sort((a, b) => sessionStartMinutes(a.time) - sessionStartMinutes(b.time)); return `<div class="tab-pane ${index === 0 ? 'active' : ''}" id="velentra-event-${index + 1}">${rows.map(item => `<div class="row schedule-item"><div class="col-md-3 col-sm-6 col-xs-12"><div class="velentra-schedule-time">${item.time || 'Time to be announced'}</div></div><div class="col-md-9 col-sm-6 col-xs-12"><h4>${item.title || ''}</h4><small>${item.venue || ''}${item.speaker ? ` · ${item.speaker}` : ''}</small></div></div>`).join('')}</div>`; }).join('');
        if (navigation) navigation.querySelectorAll('a').forEach(anchor => anchor.addEventListener('click', event => { event.preventDefault(); const target = anchor.getAttribute('href'); if (!target) return; navigation.querySelectorAll('li').forEach(item => item.classList.remove('active')); anchor.closest('li')?.classList.add('active'); scheduleTabs.querySelectorAll('.tab-pane').forEach(pane => pane.classList.toggle('active', `#${pane.id}` === target)); }));
      }
      const galleryRaw = sessionStorage.getItem(`velentra-gallery-${eventId}`) || localStorage.getItem(`velentra-gallery-${eventId}`);
      const galleryRows = galleryRaw ? JSON.parse(galleryRaw).filter(item => item.status !== 'Hidden') : [];
      const galleryStage = document.querySelector('#slider .owl-stage');
      if (galleryStage && galleryRows.length) {
        const eventCards = [];
        const seenEvents = new Set();
        galleryRows.forEach(item => {
          const key = item.eventSlug || item.url || item.eventTitle || item.title;
          if (!key || seenEvents.has(key)) return;
          seenEvents.add(key);
          eventCards.push(item);
        });
        galleryStage.innerHTML = '';
        galleryStage.classList.add('velentra-gallery-stage');
        galleryStage.style.setProperty('width', '100%', 'important');
        galleryStage.style.setProperty('height', 'auto', 'important');
        galleryStage.style.transform = 'translateX(0)';
        const gallerySection = document.querySelector('#slider');
        gallerySection?.classList.add('velentra-gallery-section');
        gallerySection?.querySelectorAll('.owl-nav, .owl-dots, .owl-prev, .owl-next, .velentra-gallery-arrow').forEach(node => node.remove());
        eventCards.forEach(item => {
          const outer = document.createElement('div'); outer.className = 'owl-item velentra-gallery-card';
          outer.style.display = 'block';
          outer.style.visibility = 'visible';
          const box = document.createElement('div'); box.className = 'photoGalleryBox';
          const link = document.createElement('a'); link.href = item.url || '#'; link.target = '_blank'; link.rel = 'noreferrer'; link.title = item.eventTitle || item.title || 'Past conference gallery';
          if (item.image) { const image = document.createElement('img'); image.src = item.image; image.alt = item.eventTitle || item.title || 'Past conference'; link.appendChild(image); }
          const title = document.createElement('h3'); title.textContent = item.eventTitle || item.title || ''; link.appendChild(title); box.appendChild(link); outer.appendChild(box); galleryStage.appendChild(outer);
        });
        const galleryContainer = gallerySection?.querySelector('.container') || gallerySection;
        if (galleryContainer && eventCards.length > 3) {
          galleryContainer.querySelectorAll('.velentra-gallery-arrow').forEach(button => button.remove());
          const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'velentra-gallery-arrow velentra-gallery-prev'; prev.setAttribute('aria-label', 'Previous past conference galleries'); prev.textContent = '‹';
          const next = document.createElement('button'); next.type = 'button'; next.className = 'velentra-gallery-arrow velentra-gallery-next'; next.setAttribute('aria-label', 'Next past conference galleries'); next.textContent = '›';
          galleryContainer.appendChild(prev); galleryContainer.appendChild(next);
          let index = 0;
          const step = () => { const card = galleryStage.querySelector('.velentra-gallery-card'); return card ? card.getBoundingClientRect().width + 20 : 0; };
          const move = direction => { const visible = window.innerWidth <= 560 ? 1 : window.innerWidth <= 900 ? 2 : 3; const max = Math.max(0, eventCards.length - visible); index += direction; if (index > max) index = 0; if (index < 0) index = max; galleryStage.style.transform = `translateX(-${index * step()}px)`; };
          prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
          if (gallerySection._velentraGalleryTimer) clearInterval(gallerySection._velentraGalleryTimer);
          gallerySection._velentraGalleryTimer = setInterval(() => move(1), 3500);
        }
      }
      const videoReviewsRaw = sessionStorage.getItem(`velentra-video-reviews-${eventId}`) || localStorage.getItem(`velentra-video-reviews-${eventId}`);
      const storedVideoReviews = videoReviewsRaw ? JSON.parse(videoReviewsRaw) : [];
      const configuredVideo = sectionValues['video-testimonials'];
      if (configuredVideo?.videoUrl && !storedVideoReviews.some(item => item.videoUrl === configuredVideo.videoUrl)) storedVideoReviews.push({ id: `website-video-review-${eventId}`, title: configuredVideo.title || 'Past Conference Video Review', reviewer: 'Website video testimonial', videoUrl: configuredVideo.videoUrl, posterImage: configuredVideo.imageUrl || '', description: configuredVideo.body || '', status: configuredVideo.status || 'Published' });
      const videoReviews = storedVideoReviews.filter(item => item.status === 'Published');
      let videoSection = document.querySelector('#past-conference-video-review, #video-reviews, .past-conference-video-review');
      if (!videoSection) {
        const existingVideoHeading = Array.from(document.querySelectorAll('h3')).find(item => /past conference review/i.test(item.textContent || ''));
        videoSection = existingVideoHeading?.closest('section') || null;
      }
      if (videoReviews.length) {
        if (!videoSection) {
          videoSection = document.createElement('section');
          videoSection.id = 'past-conference-video-review';
          videoSection.dataset.velentraManaged = 'true';
          const footer = document.querySelector('footer');
          (footer?.parentElement || document.body).insertBefore(videoSection, footer || null);
        }
        videoSection.innerHTML = '';
        if (!videoSection.dataset.velentraManaged) videoSection.classList.add('past-conference-video-review');
        videoSection.style.overflow = 'visible';
        videoSection.style.height = 'auto';
        videoSection.style.maxHeight = 'none';
        const container = document.createElement('div'); container.className = 'container';
        const heading = document.createElement('div'); heading.className = 'heading m-b-20';
        const title = document.createElement('h3'); title.className = 'velentra-video-review-heading'; title.textContent = 'Watch Past Conference Review'; heading.appendChild(title); container.appendChild(heading);
        const viewport = document.createElement('div'); viewport.className = 'velentra-video-review-viewport';
        const grid = document.createElement('div'); grid.className = 'velentra-video-review-grid';
        videoReviews.forEach(item => {
          const card = document.createElement('article'); card.className = 'velentra-video-review-card';
          const media = document.createElement('div'); media.className = 'velentra-video-review-media';
          const url = item.videoUrl || '';
          const youtube = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([^&?/]+)/i);
          if (youtube) {
            const link = document.createElement('a');
            link.className = 'velentra-video-review-link';
            link.href = url;
            link.target = '_blank';
            link.rel = 'noreferrer';
            link.title = 'Watch this video on YouTube';
            const image = document.createElement('img');
            image.src = item.posterImage || `https://img.youtube.com/vi/${youtube[1]}/hqdefault.jpg`;
            image.alt = item.title || 'Past conference video review';
            image.loading = 'lazy';
            link.appendChild(image);
            const play = document.createElement('span');
            play.className = 'velentra-video-review-play';
            play.textContent = '▶';
            link.appendChild(play);
            const watch = document.createElement('span');
            watch.className = 'velentra-video-review-watch';
            watch.textContent = 'Watch on YouTube';
            link.appendChild(watch);
            media.appendChild(link);
          } else if (/^data:video\//i.test(url) || /\.(mp4|webm|ogg)(?:$|\?)/i.test(url)) { const video = document.createElement('video'); video.src = url; video.controls = true; if (item.posterImage) video.poster = item.posterImage; media.appendChild(video); }
          else if (item.posterImage) { const image = document.createElement('img'); image.src = item.posterImage; image.alt = item.title || 'Past conference video review'; media.appendChild(image); }
          else { const empty = document.createElement('div'); empty.textContent = 'Video review'; media.appendChild(empty); }
          card.appendChild(media); const cardTitle = document.createElement('h4'); cardTitle.textContent = item.title || 'Past conference video review'; card.appendChild(cardTitle); if (item.reviewer) { const reviewer = document.createElement('p'); reviewer.textContent = item.reviewer; card.appendChild(reviewer); } if (item.description) { const description = document.createElement('p'); description.textContent = item.description; card.appendChild(description); } grid.appendChild(card);
        });
        viewport.appendChild(grid); container.appendChild(viewport);
        if (videoReviews.length > 3) {
          const prev = document.createElement('button'); prev.type = 'button'; prev.className = 'velentra-video-review-arrow velentra-video-review-prev'; prev.setAttribute('aria-label', 'Previous video reviews'); prev.textContent = '‹';
          const next = document.createElement('button'); next.type = 'button'; next.className = 'velentra-video-review-arrow velentra-video-review-next'; next.setAttribute('aria-label', 'Next video reviews'); next.textContent = '›';
          container.appendChild(prev); container.appendChild(next);
          const step = () => { const card = grid.querySelector('.velentra-video-review-card'); return card ? card.getBoundingClientRect().width + 20 : 0; };
          let index = 0;
          const move = (direction) => { const visible = window.innerWidth <= 560 ? 1 : window.innerWidth <= 900 ? 2 : 3; const max = Math.max(0, videoReviews.length - visible); index = index + direction; if (index > max) index = 0; if (index < 0) index = max; grid.style.transform = `translateX(-${index * step()}px)`; };
          prev.addEventListener('click', () => move(-1)); next.addEventListener('click', () => move(1));
          if (videoSection._velentraReviewTimer) clearInterval(videoSection._velentraReviewTimer);
          videoSection._velentraReviewTimer = setInterval(() => move(1), 3500);
        }
        videoSection.appendChild(container);
      } else if (videoSection?.dataset.velentraManaged === 'true') {
        videoSection.remove();
      }
      const testimonialsRaw = sessionStorage.getItem(`velentra-testimonials-${eventId}`) || localStorage.getItem(`velentra-testimonials-${eventId}`);
      const testimonials = testimonialsRaw ? JSON.parse(testimonialsRaw).filter(item => item.status === 'Active' && item.position !== 'Hidden').sort((a, b) => { const rank = value => value === 'First' ? -1 : value === 'Middle' ? 500 : value === 'Last' ? 999 : Number(value) || 0; return rank(a.position) - rank(b.position); }) : [];
      const testimonialStage = document.querySelector('.testimonial .owl-stage');
      if (testimonialStage && testimonials.length) {
        testimonialStage.innerHTML = '';
        testimonials.forEach(item => {
          const outer = document.createElement('div'); outer.className = 'owl-item active static-visible';
          const card = document.createElement('div'); card.className = 'testimonial-item';
          if (item.image) { const image = document.createElement('img'); image.src = item.image; image.alt = item.name || 'Testimonial'; card.appendChild(image); }
          const quote = document.createElement('div'); const paragraph = document.createElement('p'); paragraph.textContent = item.comment || ''; quote.appendChild(paragraph); card.appendChild(quote);
          const name = document.createElement('span'); name.textContent = item.name || ''; card.appendChild(name);
          const designation = document.createElement('span'); designation.textContent = item.designation || ''; card.appendChild(designation);
          outer.appendChild(card); testimonialStage.appendChild(outer);
        });
        window.velentraShowTestimonials?.();
      }
      // The bundled template came from another conference host. Keep every
      // internal conference page on the current Velentra root/subdomain.
      normalizeInternalLinks();
      document.documentElement.classList.remove('velentra-hydrating');
    } catch (error) {
      console.error('[Velentra] Failed to apply event configuration:', error);
      document.documentElement.classList.remove('velentra-hydrating');
    }
  };
  const hydrateServerState = async () => {
    try {
      const scopedEventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
      const response = await fetch(`/api/state?eventId=${encodeURIComponent(scopedEventId)}`, { credentials: 'same-origin', cache: 'no-store' });
      if (response.ok) {
        const payload = await response.json();
        const rows = Array.isArray(payload.rows) ? payload.rows : [];
        // The API returns event rows before global rows. Keep the first value
        // for a key so a stale global template cannot overwrite event content.
        const appliedKeys = new Set();
        rows.forEach(row => {
          if (!row?.storageKey || typeof row.value !== 'string' || appliedKeys.has(row.storageKey)) return;
          appliedKeys.add(row.storageKey);
          localStorage.setItem(row.storageKey, row.value);
          // A prior portal visit may have left an older event row in
          // sessionStorage. Keep the Header Section in sync in both scopes so
          // a refresh cannot resurrect an old uploaded image or field value.
          if (row.storageKey === `velentra-section-content-${scopedEventId}`) {
            sessionStorage.setItem(row.storageKey, row.value);
          }
        });
      }
    } catch (_) {
      // Static/local previews continue with their existing browser cache.
    }
  };
  const hydrateScientificSessions = async () => {
    try {
      const scopedEventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
      const response = await fetch(`/api/scientific-sessions?eventId=${encodeURIComponent(scopedEventId)}`, { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw new Error('Scientific Session API request failed');
      const payload = await response.json();
      scientificApiSessions = Array.isArray(payload.sessions) ? payload.sessions : [];
    } catch (_) {
      scientificApiSessions = [];
    }
  };
  const hydrateMediaPartners = async () => {
    try {
      const scopedEventId = new URLSearchParams(window.location.search).get('event') || window.__VELENTRA_EVENT_ID__ || 'global';
      const response = await fetch(`/api/media-partners?eventId=${encodeURIComponent(scopedEventId)}`, { credentials: 'same-origin', cache: 'no-store' });
      if (!response.ok) throw new Error('Media Partner API request failed');
      const payload = await response.json();
      mediaApiPartners = Array.isArray(payload.partners) ? payload.partners : [];
    } catch (_) {
      mediaApiPartners = [];
    }
  };
  const boot = async () => {
    await hydrateServerState();
    await hydrateScientificSessions();
    await hydrateMediaPartners();
    apply();
    // The imported template can finish a late DOM pass after DOMContentLoaded.
    // Re-apply event state once the final template nodes are available.
    window.setTimeout(apply, 250);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('load', () => window.setTimeout(apply, 0));
  window.addEventListener('message', async event => { if (event.data?.type === 'velentra-session-sync' || event.data?.type === 'velentra-config-sync') { await hydrateServerState(); await hydrateScientificSessions(); await hydrateMediaPartners(); apply(); } });
  window.addEventListener('storage', event => { if (event.key && (event.key.includes('velentra-testimonials-') || event.key.includes('velentra-conference-sessions-') || event.key.includes('velentra-gallery-') || event.key.includes('velentra-video-reviews-') || event.key.includes('velentra-section-content-') || event.key.includes('velentra-managed-media-'))) apply(); });
})();
