/* =========================================================
   عارض المنيو الرقمي — مشترك بين كل المطاعم
   يقرأ window.MENU من data.js ويبني الصفحة.
   لا يحتاج أي مكتبات أو خوادم.
   ========================================================= */
(function () {
  const M = window.MENU;
  const app = document.getElementById('app');
  if (!M || !app) return;

  /* ---------- أدوات ---------- */
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text; // textContent يمنع حقن HTML
    return e;
  };
  const price = (n) => {
    const v = Number(n) || 0;
    const s = Number.isInteger(v) ? String(v) : v.toFixed(2);
    return `${s} ${M.currency || ''}`.trim();
  };
  const isImage = (s) => /\.(png|jpe?g|webp|svg|gif)$/i.test(s || '') || /^https?:\/\//.test(s || '');
  const normalize = (s) => (s || '')
    .toLowerCase()
    .replace(/[ً-ٰٟ]/g, '')   // إزالة التشكيل
    .replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');

  /* ---------- الهوية ---------- */
  document.documentElement.style.setProperty('--brand', M.color || '#7c4a1e');
  document.title = `${M.name} | المنيو`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.content = `منيو ${M.name}${M.tagline ? ' — ' + M.tagline : ''}`;

  /* ---------- الترويسة ---------- */
  const header = el('header', 'm-header');
  const logo = el('div', 'm-logo');
  if (isImage(M.logo)) {
    const img = el('img');
    img.src = M.logo;
    img.alt = M.name;
    logo.append(img);
  } else {
    logo.textContent = M.logo || '🍽️';
  }
  header.append(logo, el('h1', 'm-name', M.name));
  if (M.tagline) header.append(el('p', 'm-tagline', M.tagline));

  const info = el('div', 'm-info');
  if (M.hours) info.append(el('span', '', '🕒 ' + M.hours));
  const links = el('div', 'm-links');
  const addLink = (href, text) => {
    const a = el('a', 'm-chip-link', text);
    a.href = href;
    if (/^https?:/.test(href)) { a.target = '_blank'; a.rel = 'noopener'; }
    links.append(a);
  };
  if (M.phone) addLink('tel:' + M.phone.replace(/\s/g, ''), '📞 اتصال');
  if (M.whatsapp) addLink('https://wa.me/' + M.whatsapp.replace(/\D/g, ''), '💬 واتساب');
  if (M.mapUrl) addLink(M.mapUrl, '📍 الموقع');
  if (M.instagram) addLink('https://instagram.com/' + M.instagram.replace('@', ''), '📸 إنستغرام');
  if (links.children.length) info.append(links);
  header.append(info);

  /* ---------- البحث + التصنيفات ---------- */
  const bar = el('div', 'm-bar');
  const search = el('input', 'm-search');
  search.type = 'search';
  search.placeholder = '🔍 ابحث في المنيو…';
  search.setAttribute('aria-label', 'ابحث في المنيو');
  const nav = el('nav', 'm-nav');
  nav.setAttribute('aria-label', 'التصنيفات');
  bar.append(search, nav);

  /* ---------- الأقسام ---------- */
  const main = el('main', 'm-main');
  const sections = [];

  (M.categories || []).forEach((cat, ci) => {
    const id = 'cat-' + ci;
    const chip = el('a', 'm-nav-chip', `${cat.icon || ''} ${cat.name}`.trim());
    chip.href = '#' + id;
    nav.append(chip);

    const sec = el('section', 'm-section');
    sec.id = id;
    sec.append(el('h2', 'm-cat', `${cat.icon || ''} ${cat.name}`.trim()));
    const list = el('div', 'm-list');

    (cat.items || []).forEach((it) => {
      const card = el('article', 'm-item');
      const unavailable = it.available === false;
      if (unavailable) card.classList.add('is-off');

      const body = el('div', 'm-body');
      const top = el('div', 'm-top');
      top.append(el('h3', 'm-item-name', it.name));
      (it.tags || []).forEach((t) => top.append(el('span', 'm-tag', t)));
      if (unavailable) top.append(el('span', 'm-tag off', 'غير متوفر حالياً'));
      body.append(top);
      if (it.desc) body.append(el('p', 'm-desc', it.desc));

      const priceBox = el('div', 'm-price');
      if (Array.isArray(it.sizes) && it.sizes.length) {
        it.sizes.forEach((s) => {
          const row = el('span', 'm-size');
          row.append(el('small', '', s.name), el('b', '', price(s.price)));
          priceBox.append(row);
        });
      } else {
        priceBox.append(el('b', '', price(it.price)));
      }
      body.append(priceBox);

      if (M.whatsapp && !unavailable) {
        const order = el('a', 'm-order', 'اطلب عبر واتساب');
        const msg = `مرحباً، أرغب بطلب: ${it.name}`;
        order.href = `https://wa.me/${M.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
        order.target = '_blank';
        order.rel = 'noopener';
        body.append(order);
      }

      if (it.image) {
        const img = el('img', 'm-img');
        img.src = it.image;
        img.alt = it.name;
        img.loading = 'lazy';
        card.append(img);
      }
      card.append(body);
      card.dataset.search = normalize(`${it.name} ${it.desc || ''} ${(it.tags || []).join(' ')}`);
      list.append(card);
    });

    sec.append(list);
    main.append(sec);
    sections.push({ sec, chip });
  });

  const empty = el('p', 'm-empty', 'لا توجد نتائج مطابقة');
  empty.hidden = true;
  main.append(empty);

  /* ---------- التذييل ---------- */
  const footer = el('footer', 'm-footer');
  if (M.note) footer.append(el('p', '', M.note));
  footer.append(el('p', 'm-credit', 'منيو رقمي'));

  app.append(header, bar, main, footer);

  /* ---------- البحث ---------- */
  search.addEventListener('input', () => {
    const q = normalize(search.value.trim());
    let any = false;
    sections.forEach(({ sec, chip }) => {
      let visible = 0;
      sec.querySelectorAll('.m-item').forEach((card) => {
        const show = !q || card.dataset.search.includes(q);
        card.hidden = !show;
        if (show) visible++;
      });
      sec.hidden = visible === 0;
      chip.hidden = visible === 0;
      if (visible) any = true;
    });
    empty.hidden = any;
  });

  /* ---------- تمييز التصنيف الحالي أثناء التمرير ---------- */
  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        sections.forEach(({ sec, chip }) => {
          const active = sec === e.target;
          chip.classList.toggle('active', active);
          if (active) {
            // نحرّك شريط التصنيفات أفقياً فقط، حتى لا يقطع تمرير الصفحة
            const c = chip.getBoundingClientRect();
            const n = nav.getBoundingClientRect();
            nav.scrollBy({ left: (c.left + c.width / 2) - (n.left + n.width / 2), behavior: 'smooth' });
          }
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    sections.forEach(({ sec }) => obs.observe(sec));
  }
})();
