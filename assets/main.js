/* Morada Coffee — movimiento portado de La Vuelta Coffee (GSAP + ScrollTrigger + SplitText) */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const MENU = window.MORADA_MENU || [];
  const clp = (n) => (n == null ? null : '$' + n.toLocaleString('es-CL'));
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  /* ---------- Alto real de la ventana: las secciones a pantalla completa nunca dejan franjas ---------- */
  let lastW = 0, lastH = 0;
  const setVh = () => {
    const w = innerWidth, h = innerHeight;
    const touch = matchMedia('(hover: none)').matches;
    if (touch && w === lastW && Math.abs(h - lastH) < 120) return; // en móvil ignora el vaivén de la barra del navegador
    lastW = w; lastH = h;
    document.documentElement.style.setProperty('--vh', `${h / 100}px`);
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  setVh();
  addEventListener('resize', () => { clearTimeout(setVh.t); setVh.t = setTimeout(setVh, 150); });

  /* celulares y pantallas táctiles: animaciones más livianas para que el scroll no se trabe */
  const LITE = matchMedia('(max-width: 860px), (hover: none)').matches;
  const BLUR = (px) => (LITE ? 'none' : `blur(${px}px)`);
  const year = $('#year'); if (year) year.textContent = new Date().getFullYear();


  /* ---------- Nav: transparente sobre los campos de color, sólida sobre el fondo claro ---------- */
  /* ---------- Logo: letras sueltas y arco dibujable ---------- */
  const NS = 'http://www.w3.org/2000/svg';
  const logos = $$('.logo');
  logos.forEach((logo) => {
    const wrapChars = (node) => [...node.childNodes].forEach((n) => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        [...n.textContent].forEach((ch) => { const sp = document.createElement('span'); sp.className = 'lg-ch'; sp.textContent = ch; frag.appendChild(sp); });
        n.replaceWith(frag);
      } else if (n.nodeType === 1) wrapChars(n);
    });
    wrapChars(logo);
    logo.setAttribute('aria-label', 'morada.');
    const arch = $('.logo-arch', logo);
    if (!arch) return;
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'lg-arch'); svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(NS, 'path');
    svg.appendChild(path); arch.appendChild(svg);
  });
  const shapeArches = () => logos.forEach((logo) => {
    const svg = $('.lg-arch', logo); if (!svg) return;
    const w = svg.clientWidth, h = svg.clientHeight; if (!w || !h) return;
    const sw = parseFloat(getComputedStyle(svg).strokeWidth) || 1;
    const r = w / 2 - sw / 2, x0 = sw / 2, x1 = w - sw / 2, yTop = Math.max(r + sw / 2, sw / 2 + r);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const path = $('path', svg);
    const yb = h - sw / 2, cy = Math.max(yTop, r);
    /* arco cerrado: sube por la izquierda, cruza la curva, baja por la derecha y vuelve por la base */
    path.setAttribute('d', `M${x0} ${yb} V${cy} A${r} ${r} 0 0 1 ${x1} ${cy} V${yb} H${x0} Z`);
    /* largo del arco (sin la base) y largo total del contorno */
    path._L = path.getTotalLength();
    path._La = path._L - (x1 - x0);
    if (!path._s) path._s = { d: logoMotion() ? 0 : path._La, o: 0 };
    else if (path._drawn) path._s.d = path._La;
    paintArch(path);
  });
  /* el trazo es un solo guion de largo d que se repite cada L: al moverlo, recorre el contorno cerrado */
  function paintArch(path) {
    const { d, o } = path._s, L = path._L;
    path.style.strokeDasharray = `${d} ${Math.max(0.001, L - d)}`;
    path.style.strokeDashoffset = o;
  }
  function logoMotion() { return !!window.gsap && matchMedia('(prefers-reduced-motion: no-preference)').matches; }
  shapeArches();
  addEventListener('resize', shapeArches);
  if (document.fonts) document.fonts.ready.then(shapeArches);
  /* ciclo: el arco ya está completo; para volver a formarse, el trazo avanza por la línea de la base
     (se borra desde la izquierda mientras recorre la base) y regresa al punto de partida, otra vez entero */
  const archReturn = (path, opts = {}) => gsap.fromTo(path._s, { o: 0 }, {
    o: () => -path._L, duration: opts.duration || 3.6, ease: 'power2.inOut', delay: opts.delay || 0,
    repeat: opts.once ? 0 : -1, repeatDelay: opts.once ? 0 : 3, onUpdate: () => paintArch(path), onComplete: opts.onComplete,
  });
  const archLoop = (path, delay = 3) => { gsap.killTweensOf(path._s); if (matchMedia('(max-width: 860px), (hover: none)').matches) return; archReturn(path, { delay }); };
  /* entrada: las letras caen saltando una a una y luego el arco se dibuja de izquierda a derecha hasta su punto */
  const logoIntro = (logo, delay = 0) => {
    const path = $('.lg-arch path', logo), chars = $$('.lg-ch', logo);
    if (!logoMotion()) return;
    const tl = gsap.timeline({ delay });
    tl.fromTo(chars, { yPercent: -140, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.6, ease: 'bounce.out', stagger: 0.14 });
    if (path) {
      gsap.killTweensOf(path._s);
      path._s.o = 0;
      tl.fromTo(path._s, { d: 0 }, { d: () => path._La, duration: 3, ease: 'power2.inOut', onUpdate: () => paintArch(path),
        onComplete: () => { path._drawn = true; archLoop(path); } }, '-=0.9');
    }
    return tl;
  };
  /* al cambiar de sección: las letras dan un salto lento y el arco hace una vuelta por la base */
  const logoHop = (logo) => {
    if (!logoMotion()) return;
    const path = $('.lg-arch path', logo), chars = $$('.lg-ch', logo);
    gsap.killTweensOf(chars);
    gsap.timeline()
      .to(chars, { yPercent: -45, autoAlpha: 1, duration: 0.45, ease: 'power2.out', stagger: 0.09 }, 0)
      .to(chars, { yPercent: 0, duration: 1, ease: 'bounce.out', stagger: 0.09 }, 0.45);
    if (path && path._drawn) {
      gsap.killTweensOf(path._s);
      path._s.d = path._La;
      archReturn(path, { once: true, duration: 2.2, delay: 0.2, onComplete: () => archLoop(path) });
    }
  };

  /* ---------- Logo flotante: cambia de color según la sección que tiene debajo ---------- */
  const nav = $('#nav');
  const navLogo = $('#nav .logo');
  const purple = $$('.hero, .carta-head, .band, footer');
  const green = $$('.rincon');
  const under = (list) => list.some((f) => { const r = f.getBoundingClientRect(); return r.top < 44 && r.bottom > 44; });
  const navState = () => {
    if (!nav) return;
    const tone = under(green) ? 'green' : under(purple) ? 'purple' : 'light';
    if (nav.dataset.tone === tone) return;
    const first = !nav.dataset.tone;
    nav.dataset.tone = tone;
    if (!first && navLogo) logoHop(navLogo);
  };
  const onScrollTone = () => navState();
  addEventListener('scroll', onScrollTone, { passive: true }); navState();

  /* ---------- Datos ---------- */
  const all = [];
  MENU.forEach((g) => g.items.forEach((it) => all.push({ ...it, group: g.title, gid: g.id })));
  const find = (name) => all.findIndex((it) => it.name === name);
  const priceHTML = (it, cls) => (it.price != null
    ? `<span class="${cls} odo" data-value="${clp(it.price)}" data-label="${it.price} pesos">${clp(it.price)}</span>`
    : `<span class="${cls}">Consultar</span>`);
  const openBtn = (it) => `<button type="button" class="pd-open" aria-haspopup="dialog" aria-label="Ver ${esc(it.name)}"></button>`;

  /* ---------- Portada: "Lo que pasa por la barra" ---------- */
  const servimos = $('#servimosList');
  if (servimos) {
    const picks = [
      ['Latte', 'Latte', 'con arte'], ['Tarta Vasca', 'Tarta', 'vasca'], ['Sol de Invierno', 'Sol de', 'Invierno'],
      ['Matcha latte', 'Matcha', 'latte'], ['Menú con ensalada', 'Almuerzo', 'casero'], ['Pie de limón frambuesa', 'Pie de limón', 'y frambuesa'],
      ['Carrot Cake', 'Carrot', 'cake'], ['Mocktail tropical', 'Mocktail', 'tropical'],
    ];
    servimos.innerHTML = picks.map(([name, a, b]) => {
      const idx = find(name); const it = all[idx];
      const pos = it.pos ? ` data-pos="${it.pos}"` : '';
      return `<li class="el-row" data-idx="${idx}" data-img="${it.img}"${pos}>
        <span class="el-name">${esc(a)} <em>${esc(b)}</em></span>
        <span class="el-desc data"><span>${esc(it.group)}</span>${priceHTML(it, 'el-price')}</span>
        <img class="row-thumb" src="${it.img}" alt="" loading="lazy"${it.pos ? ` style="object-position:${it.pos}"` : ''}>
        ${openBtn(it)}
      </li>`;
    }).join('');
  }

  /* ---------- Carta completa ---------- */
  const doodles = {
    calientes: '<path d="M5 13h16v3c0 5-4 9-8 9s-8-4-8-9z"/><path d="M21 15c3 0 4 2 4 3s-2 3-4 3"/><path d="M10 9c-1-2 1-3 0-5M15 9c-1-2 1-3 0-5"/>',
    frios: '<path d="M7 5h16l-2 22H9z"/><path d="M9 12h12"/><rect x="11" y="15" width="4" height="4" rx="1"/><rect x="16" y="18" width="4" height="4" rx="1"/><path d="M18 2l-2 10"/>',
    almuerzos: '<circle cx="15" cy="16" r="10"/><circle cx="15" cy="16" r="5"/><path d="M2 4v8M4 4v8M2 8h2M3 12v14M28 4c-2 2-2 8 0 9v13"/>',
    tortas: '<path d="M4 26h22V15H4z"/><path d="M4 20c3 2 5 2 7.5 0s5-2 7.5 0 5 2 7 0"/><path d="M15 15V9M15 6c-1-1 0-3 0-3s1 2 0 3"/>',
    tartas: '<path d="M3 24L24 6l3 18z"/><path d="M9 20l10 1M14 15l11 1"/>',
    extras: '<path d="M15 3c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5C14.3 18.4 10.1 14.2 4.5 13.5 10.1 12.8 14.3 8.6 15 3z"/>',
  };
  const photos = {
    calientes: ['img/4.webp', 'Latte de Morada junto a una galleta con caramelo', ''],
    almuerzos: ['img/3.webp', 'Tostadas con palta, tomate cherry y huevos revueltos de Morada', ''],
    tartas: ['img/2.webp', 'Tarta vasca, sándwich de huevo y matcha helado en Morada', '90% 55%'],
  };
  const spark = '<svg class="spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.7 5.6 4.9 9.8 10.5 10.5-5.6.7-9.8 4.9-10.5 10.5C11.3 16.9 7.1 12.7 1.5 12 7.1 11.3 11.3 7.1 12 1.5z"/></svg>';
  const heart = '<svg class="heart" viewBox="0 0 32 30" aria-hidden="true"><path d="M16 27C9 21.5 3.5 17 3.5 10.6 3.5 6.6 6.6 3.5 10.4 3.5c2.4 0 4.4 1.3 5.6 3.3 1.2-2 3.2-3.3 5.6-3.3 3.8 0 6.9 3.1 6.9 7.1C28.5 17 23 21.5 16 27z"/></svg>';

  const menuRoot = $('#menuRoot');
  if (menuRoot) {
    menuRoot.innerHTML = MENU.map((g, gi) => {
      const ph = photos[g.id];
      const extra = ph
        ? `<figure class="ph menu-photo" data-anim="photo"><div class="ph-in" data-speed="6"><img src="${ph[0]}" alt="${esc(ph[1])}" loading="lazy"${ph[2] ? ` style="object-position:${ph[2]}"` : ''}></div><figcaption class="data">Foto: Morada Coffee</figcaption></figure>`
        : (gi % 2 ? `<div class="end-hearts" aria-hidden="true">${heart}${heart}</div>` : `<div class="sparks" aria-hidden="true">${spark}${spark}${spark}</div>`);
      return `<div class="menu-group" id="${g.id}">
        <h2 class="caps" data-anim="fade">${esc(g.title)} <svg class="doodle" viewBox="0 0 30 30" aria-hidden="true">${doodles[g.id] || ''}</svg></h2>
        <p class="group-note" data-anim="fade">${esc(g.en)} · ${esc(g.note)}</p>
        <ul data-anim="list">${g.items.map((it) => `
          <li class="menu-item" data-idx="${all.indexOf(all.find((x) => x.name === it.name && x.gid === g.id))}">
            <div class="row"><span class="name">${esc(it.name)}${it.tag ? ` <span class="mark data${it.tag === 'Vegetal' ? ' mark--soft' : ''}">${esc(it.tag)}</span>` : ''}</span><span class="dots" aria-hidden="true"></span>${priceHTML(it, 'price data')}</div>
            ${it.desc ? `<p>${esc(it.desc)}</p>` : ''}
            ${openBtn(it)}
          </li>`).join('')}
        </ul>
        ${extra}
      </div>`;
    }).join('');

    const catNav = $('#catNav');
    if (catNav) catNav.innerHTML = MENU.map((g) => `<li><a href="#${g.id}">${esc(g.title)}<span class="count">${g.items.length}</span></a></li>`).join('');
    const total = $('#totalItems'); if (total) total.dataset.value = String(all.length);
  }

  /* ---------- Carta: favoritos en slots circulares ---------- */
  const slots = $('#slots');
  if (slots) {
    slots.innerHTML = ['Sol de Invierno', 'Tarta Vasca', 'Iced matcha', 'Mocktail tropical'].map((name, i) => {
      const idx = find(name); const it = all[idx];
      return `<li class="slot" data-idx="${idx}"><img src="${it.img}" alt="" loading="lazy"${it.pos ? ` style="object-position:${it.pos}"` : ''}>
        <span class="data">${String(i + 1).padStart(2, '0')}</span><span class="slot-name">${esc(it.name)}</span>
        <span class="data slot-meta">${esc(it.tag || it.group)}</span>${priceHTML(it, 'slot-price')}${openBtn(it)}</li>`;
    }).join('');
  }

  /* ---------- Odómetro ---------- */
  const DIGITS = 30;
  const buildOdo = (el, value = el.dataset.value) => {
    if (!value) return;
    el.setAttribute('aria-label', el.dataset.label || value);
    el.setAttribute('role', 'img');
    el.textContent = '';
    [...value].forEach((ch) => {
      if (/\d/.test(ch)) {
        const d = document.createElement('span'); d.className = 'odo-d';
        const s = document.createElement('span'); s.className = 'odo-s';
        s.innerHTML = Array.from({ length: DIGITS }, (_, n) => `<span>${n % 10}</span>`).join('');
        s.dataset.target = String(20 + Number(ch));
        d.appendChild(s); el.appendChild(d);
      } else {
        const c = document.createElement('span'); c.className = 'odo-c'; c.textContent = ch; el.appendChild(c);
      }
    });
  };
  $$('.odo').forEach((o) => { if (o.id !== 'pd-price') buildOdo(o); });
  const odoEnd = (s) => -(Number(s.dataset.target) / DIGITS) * 100;
  const settleOdos = (root = document) => $$('.odo-s', root).forEach((s) => { s.style.transform = `translateY(${odoEnd(s)}%)`; });

  /* ---------- Ficha de producto: sello, foto, precio con odómetro, anterior / siguiente ---------- */
  const sheet = $('#product');
  if (sheet) {
    const q = (sel) => sheet.querySelector(sel);
    const card = q('.pd-card'), stamp = q('.pd-stamp'), photo = q('#pd-img'), priceEl = q('#pd-price');
    const info = '.pd-group, .pd-name, .pd-brush, .pd-desc, .pd-price-row, .pd-credit';
    const anim = () => window.gsap && matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const pad = (n) => String(n).padStart(2, '0');
    let opener = null, tl = null, list = [], index = 0;

    const render = (i) => {
      index = (i + list.length) % list.length;
      const it = all[Number(list[index].dataset.idx)];
      q('#pd-name').textContent = it.name;
      q('#pd-group').textContent = it.tag ? `${it.group} · ${it.tag}` : it.group;
      q('#pd-desc').textContent = it.desc || 'Pregunta en la barra por los detalles de hoy.';
      const own = it.credit === 'Morada Coffee';
      q('#pd-credit').textContent = own ? 'Foto: Morada Coffee' : `Foto referencial · ${it.credit}`;
      photo.src = it.img; photo.alt = own ? it.name : `${it.name} (foto referencial)`;
      photo.style.objectPosition = it.pos || '';
      if (it.price != null) { priceEl.classList.remove('ask'); priceEl.dataset.label = `${it.price} pesos`; buildOdo(priceEl, clp(it.price)); }
      else { priceEl.classList.add('ask'); priceEl.removeAttribute('role'); priceEl.removeAttribute('aria-label'); priceEl.textContent = 'Consultar'; }
      q('#pd-count').textContent = `${pad(index + 1)} / ${pad(list.length)}`;
      const nm = (n) => all[Number(list[(n + list.length) % list.length].dataset.idx)].name;
      q('.pd-prev').setAttribute('aria-label', `Anterior: ${nm(index - 1)}`);
      q('.pd-next').setAttribute('aria-label', `Siguiente: ${nm(index + 1)}`);
      [index + 1, index - 1].forEach((n) => { const im = new Image(); im.src = all[Number(list[(n + list.length) % list.length].dataset.idx)].img; });
    };
    const settle = () => settleOdos(sheet);
    const roll = (t, at) => t.fromTo(sheet.querySelectorAll('.odo-s'), { yPercent: 0 }, { yPercent: (i, el) => odoEnd(el), duration: 2.4, stagger: 0.14, ease: 'expo.out' }, at);
    const pop = (t, at) => t.fromTo('.pd-hearts .heart, .pd-sparks .spark', { scale: 0, rotation: -30, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.9, stagger: 0.08, ease: 'back.out(2.2)' }, at);
    const idle = () => {
      gsap.to('.pd-hearts .heart, .pd-sparks .spark', { y: -8, rotation: 8, duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: { each: 0.3, from: 'random' } });
      gsap.to('.pd-cup', { y: -8, rotation: -4, duration: 2.4, yoyo: true, repeat: -1, ease: 'sine.inOut' });
      gsap.to('.pd-postmark svg', { rotation: 360, duration: 26, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
    };
    const focusClose = () => q('.pd-close').focus({ preventScroll: true });

    const open = (item) => {
      const scope = item.closest('.elements, .slots, .menu');
      list = scope ? $$('[data-idx]', scope) : [item];
      opener = item.querySelector('.pd-open');
      render(list.indexOf(item));
      sheet.hidden = false;
      document.documentElement.classList.add('sheet-open'); window.lenis && window.lenis.stop();
      if (!anim()) { settle(); focusClose(); return; }
      const from = item.getBoundingClientRect(), to = card.getBoundingClientRect();
      tl && tl.kill();
      tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        .fromTo('.pd-backdrop', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.9, ease: 'power2.out' }, 0)
        .fromTo(card, { x: from.left + from.width / 2 - (to.left + to.width / 2), y: from.top + from.height / 2 - (to.top + to.height / 2), scale: 0.35, rotation: -6, autoAlpha: 0 },
          { x: 0, y: 0, scale: 1, rotation: 0, autoAlpha: 1, duration: 1.6 }, 0)
        .add(focusClose, 0.15)
        .fromTo(stamp, { y: -90, rotation: -24, scale: 1.25, autoAlpha: 0 }, { y: 0, rotation: -4, scale: 1, autoAlpha: 1, duration: 1.8, ease: 'elastic.out(1, 0.75)' }, 0.45)
        .fromTo(photo, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.3 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.6, ease: 'power3.inOut' }, 0.8)
        .fromTo('.pd-postmark', { scale: 1.6, rotation: 30, autoAlpha: 0 }, { scale: 1, rotation: 0, autoAlpha: 1, duration: 0.8, ease: 'back.out(2)' }, 1.2)
        .fromTo(sheet.querySelectorAll(info), { y: 26, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.2, stagger: 0.1 }, 0.9)
        .fromTo('.pd-brush path', { strokeDashoffset: 260 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.inOut' }, 1.1)
        .fromTo('.pd-nav', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.8 }, 1.4)
        .fromTo('.pd-cup', { yPercent: 70, rotation: 12, autoAlpha: 0 }, { yPercent: 0, rotation: -6, autoAlpha: 1, duration: 1.6, ease: 'back.out(1.4)' }, 1.3);
      roll(tl, 1.2); pop(tl, 1.5); tl.add(idle);
    };

    const go = (dir) => {
      if (sheet.hidden || list.length < 2) return;
      if (!anim()) { render(index + dir); settle(); return; }
      if (tl) { const t = tl; t.progress(1).kill(); if (tl !== t) tl.progress(1).kill(); }
      gsap.killTweensOf('.pd-hearts .heart, .pd-sparks .spark');
      const enter = () => {
        render(index + dir);
        tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
          .fromTo(stamp, { x: dir * 140, rotation: -4 + dir * 16, autoAlpha: 0 }, { x: 0, rotation: -4, autoAlpha: 1, duration: 1.3, ease: 'elastic.out(1, 0.8)' })
          .fromTo(photo, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 1.1, ease: 'power3.inOut' }, '<0.1')
          .fromTo(sheet.querySelectorAll(info), { x: dir * 40, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: 0.9, stagger: 0.06 }, '<0.15')
          .fromTo('.pd-brush path', { strokeDashoffset: 260 }, { strokeDashoffset: 0, duration: 1, ease: 'power2.inOut' }, '<0.2');
        roll(tl, '<0.1'); pop(tl, '<0.2');
        tl.add(() => gsap.to('.pd-hearts .heart, .pd-sparks .spark', { y: -8, rotation: 8, duration: 2, yoyo: true, repeat: -1, ease: 'sine.inOut', stagger: { each: 0.3, from: 'random' } }));
      };
      tl = gsap.timeline({ onComplete: enter })
        .to(stamp, { x: -dir * 120, rotation: -4 - dir * 14, autoAlpha: 0, duration: 0.45, ease: 'power2.in' }, 0)
        .to(sheet.querySelectorAll(info), { x: -dir * 40, autoAlpha: 0, duration: 0.35, stagger: 0.03, ease: 'power2.in' }, 0)
        .to('.pd-hearts .heart, .pd-sparks .spark', { scale: 0, duration: 0.3, ease: 'power2.in' }, 0);
    };

    const close = () => {
      if (sheet.hidden) return;
      const done = () => {
        sheet.hidden = true;
        document.documentElement.classList.remove('sheet-open'); window.lenis && window.lenis.start();
        if (window.gsap) { gsap.killTweensOf('.pd-hearts .heart, .pd-sparks .spark, .pd-cup, .pd-postmark svg'); gsap.set(card, { clearProps: 'all' }); }
        (list[index]?.querySelector('.pd-open') || opener)?.focus({ preventScroll: true });
      };
      if (!anim()) { done(); return; }
      tl && tl.kill();
      gsap.timeline({ onComplete: done })
        .to(card, { y: 60, rotation: 3, scale: 0.92, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0)
        .to('.pd-backdrop', { autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 0.1);
    };

    $$('[data-idx]').forEach((item) => item.querySelector('.pd-open')?.addEventListener('click', () => open(item)));
    q('.pd-prev').addEventListener('click', () => go(-1));
    q('.pd-next').addEventListener('click', () => go(1));
    sheet.addEventListener('click', (e) => { if (e.target.closest('[data-close]')) close(); });

    let sx = null, sy = 0;
    card.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') { sx = e.clientX; sy = e.clientY; } });
    card.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) go(dx < 0 ? 1 : -1);
    });
    document.addEventListener('keydown', (e) => {
      if (sheet.hidden) return;
      if (e.key === 'Escape') { e.preventDefault(); close(); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
      else if (e.key === 'Tab') {
        const f = [q('.pd-close'), q('.pd-prev'), q('.pd-next')];
        const at = f.indexOf(document.activeElement);
        e.preventDefault();
        f[(at + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
  }

  /* ---------- Reseñas: rotan solas, sin controles ---------- */
  const revs = $$('.rev');
  if (revs.length) {
    let r = 0;
    const motion = () => window.gsap && matchMedia('(prefers-reduced-motion: no-preference)').matches;
    const show = (i, instant) => {
      revs.forEach((el, j) => el.classList.toggle('active', j === i));
      if (instant || !motion()) { revs.forEach((el, j) => { el.style.opacity = j === i ? 1 : 0; el.style.visibility = j === i ? 'visible' : 'hidden'; }); return; }
      revs.forEach((el, j) => { if (j !== i) gsap.to(el, { autoAlpha: 0, y: -12, filter: BLUR(4), duration: 0.4, ease: 'power1.in' }); });
      gsap.fromTo(revs[i], { autoAlpha: 0, y: 16, filter: BLUR(6) }, { autoAlpha: 1, y: 0, filter: BLUR(0), duration: 0.9, delay: 0.2, ease: 'power3.out' });
    };
    show(0, true);
    setInterval(() => { r = (r + 1) % revs.length; show(r); }, 6500);
  }

  /* ---------- Carta: categoría activa ---------- */
  const catLinks = $$('#catNav a');
  if (catLinks.length) {
    let last = null;
    const spy = () => {
      let cur = catLinks[0];
      catLinks.forEach((a) => { const s = $(a.getAttribute('href')); if (s && s.getBoundingClientRect().top < 220) cur = a; });
      if (cur === last) return; last = cur;
      catLinks.forEach((a) => a.classList.toggle('on', a === cur));
      cur.parentElement.parentElement.scrollTo({ left: cur.offsetLeft - 24, behavior: 'smooth' });
    };
    addEventListener('scroll', spy, { passive: true }); spy();
  }

  if (!window.gsap || !window.ScrollTrigger) { settleOdos(); return; }

  /* ================= GSAP ================= */
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  /* ---------- Scroll suave y pausado (Lenis) sincronizado con ScrollTrigger ---------- */
  const TOUCH = matchMedia('(hover: none), (pointer: coarse)').matches;
  if (window.Lenis && !TOUCH && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    const lenis = new Lenis({
      lerp: 0.06, wheelMultiplier: 0.7, anchors: { offset: 0 },
    });
    window.lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  if (LITE) ScrollTrigger.config({ ignoreMobileResize: true, limitCallbacks: true });
  const EASE = 'expo.out';
  const mm = gsap.matchMedia();

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', hover: '(hover: hover) and (pointer: fine)' }, (ctx) => {
    const { motion, hover } = ctx.conditions;
    if (!motion) { settleOdos(); return; }

    /* ---------- Hero ---------- */
    if ($('.hero')) {
      const tl = gsap.timeline({ defaults: { ease: EASE } });
      tl.to({}, { duration: 0 })
        .from('.ring-line', { scale: 0.7, autoAlpha: 0, duration: 1.8 }, 0.1)
        .from('.ring-text', { scale: 0.88, autoAlpha: 0, duration: 1.8 }, 0.25)
        .fromTo('.character-wrap', { clipPath: 'inset(0% 0% 100% 0%)', filter: BLUR(8) }, { clipPath: 'inset(0% 0% 0% 0%)', filter: BLUR(0), duration: 2, ease: 'power2.inOut' }, 0.35)
        .from('[data-anim="meta"] > *', { y: 18, autoAlpha: 0, duration: 1, stagger: 0.1 }, 1.4);
      gsap.to('.ring-text', { rotation: 360, duration: 90, repeat: -1, ease: 'none', transformOrigin: '50% 50%' });
      if (!LITE) gsap.to('.hero-art', { y: -10, rotation: -2, duration: 2.8, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 2.4 });
      if (!LITE) gsap.to('.ring', { yPercent: 16, scale: 0.9, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('[data-anim="meta"]', { autoAlpha: 0, y: -30, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: '45% top', scrub: true } });
    } else {
    }

    /* Line-art que se dibuja */
    $$('svg.art').forEach((svg) => {
      if (svg.closest('#product')) return;
      const shapes = $$('path, circle, ellipse', svg);
      shapes.forEach((s) => { const L = s.getTotalLength(); s.style.strokeDasharray = L; s.style.strokeDashoffset = L; });
      const inTop = svg.closest('.hero, .carta-head');
      gsap.to(shapes, { strokeDashoffset: 0, duration: 1.8, stagger: 0.08, ease: 'power2.inOut', delay: inTop ? 0.6 : 0, scrollTrigger: inTop ? null : { trigger: svg, start: 'top 88%' } });
    });

    /* ---------- Entra, se queda y sale con el scroll ---------- */
    const inOut = (targets, trigger, from, to, o = {}) => {
      if (LITE) return gsap.from(targets, { ...from, duration: 1.1, stagger: (o.stagger || 0) * 0.6, ease: EASE, scrollTrigger: { trigger, start: 'top 92%', once: true } });
      const tl = gsap.timeline({ scrollTrigger: { trigger, start: o.start || 'top 95%', end: o.end || 'bottom 5%', scrub: 0.6 } });
      tl.from(targets, { ...from, duration: 1, stagger: o.stagger || 0, ease: 'power2.out' })
        .to({}, { duration: o.hold || 2.4 })
        .to(targets, { ...to, duration: 1, stagger: o.stagger || 0, ease: 'power2.in', immediateRender: false });
      return tl;
    };
    const pinnedArea = (el) => !!el.closest('.specials');
    const topArea = (el) => !!el.closest('.carta-head');

    /* ---------- Especialidades: mesa giratoria fijada ---------- */
    const sp = $('.specials');
    if (sp) {
      const items = $$('.sp-item', sp);
      const steps = items.length - 1;
      let current = 0;
      const show = (idx) => {
        if (idx === current) return;
        const prev = items[current], next = items[idx];
        current = idx;
        gsap.killTweensOf(items);
        items.forEach((it) => { if (it !== prev && it !== next) { gsap.set(it, { autoAlpha: 0 }); it.classList.remove('active'); } });
        gsap.to(prev, { yPercent: -30, autoAlpha: 0, filter: BLUR(6), duration: 0.3, ease: 'power2.in', onComplete: () => prev.classList.remove('active') });
        next.classList.add('active');
        gsap.fromTo(next, { yPercent: 30, autoAlpha: 0, filter: BLUR(6) }, { yPercent: 0, autoAlpha: 1, filter: BLUR(0), duration: 0.8, ease: EASE, delay: 0.3 });
        items.forEach((it, i) => it.setAttribute('aria-hidden', String(i !== idx)));
      };
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: sp, start: 'top top', end: '+=420%', pin: true, scrub: LITE ? true : 1.2, anticipatePin: 1,
          onUpdate: (self) => show(Math.round(self.progress * steps)),
        },
      }).to('.table-rot', { rotation: -(360 / items.length) * steps }, 0).to('.sp-progress i', { scaleX: 1 }, 0);
      gsap.from('.table-wrap', { scale: 0.8, rotation: 40, autoAlpha: 0, duration: 1.6, ease: EASE, scrollTrigger: { trigger: sp, start: 'top 70%' } });
    }

    /* ---------- Títulos divididos: las palabras suben al entrar y salen con el scroll ---------- */
    $$('[data-anim="split"]').forEach((el) => {
      if (!window.SplitText) { inOut(el, el, { y: 30, autoAlpha: 0 }, { y: -30, autoAlpha: 0 }); return; }
      SplitText.create(el, {
        type: 'lines,words', mask: 'lines', autoSplit: true,
        onSplit: (self) => (pinnedArea(el) || topArea(el)
          ? gsap.from(self.words, { yPercent: 115, rotation: 4, duration: 1.2, stagger: 0.045, ease: EASE, delay: topArea(el) ? 0.2 : 0, scrollTrigger: topArea(el) ? null : { trigger: el, start: 'top 85%' } })
          : inOut(self.words, el, { yPercent: 115, rotation: 4 }, { yPercent: -115, rotation: -3 }, { stagger: 0.06, start: 'top 92%', end: 'bottom 8%' })),
      });
    });

    /* ---------- Frase: las palabras se iluminan y vuelven a apagarse ---------- */
    const statement = $('[data-anim="statement"]');
    if (statement && window.SplitText) {
      SplitText.create(statement, {
        type: 'words', autoSplit: true,
        onSplit: (self) => {
          if (LITE) return gsap.fromTo(self.words, { opacity: 0.12 }, { opacity: 1, duration: 0.6, stagger: 0.025, ease: 'none', scrollTrigger: { trigger: statement, start: 'top 80%', once: true } });
          const tl = gsap.timeline({ scrollTrigger: { trigger: statement, start: 'top 85%', end: 'bottom 10%', scrub: 0.6 } });
          tl.fromTo(self.words, { opacity: 0.12 }, { opacity: 1, stagger: 0.04, ease: 'none' }).to({}, { duration: 0.6 }).to(self.words, { opacity: 0.12, stagger: 0.04, ease: 'none' });
          return tl;
        },
      });
    }

    /* ---------- Bloques de texto ---------- */
    $$('[data-anim="fade"]').forEach((el) => {
      if (pinnedArea(el) || topArea(el)) { gsap.from(el, { y: 28, autoAlpha: 0, duration: 1.3, ease: EASE, delay: topArea(el) ? 0.5 : 0, scrollTrigger: topArea(el) ? null : { trigger: el, start: 'top 90%' } }); return; }
      inOut(el, el, { y: 40, autoAlpha: 0 }, { y: -40, autoAlpha: 0 });
    });

    /* ---------- Columna de datos + odómetros ---------- */
    const runOdo = (root) => $$('.odo-s', root).forEach((s, i) => gsap.fromTo(s, { yPercent: 0 }, { yPercent: odoEnd(s), duration: 2.4, delay: i * 0.12, ease: 'expo.out', overwrite: true }));
    $$('[data-anim="info"]').forEach((el) => {
      ScrollTrigger.create({ trigger: el, start: 'top 82%', once: true, onEnter: () => runOdo(el) });
      $$(':scope > div', el).forEach((row) => inOut(row, row, { x: -24, autoAlpha: 0 }, { x: 24, autoAlpha: 0 }, { start: 'top 98%', end: 'bottom 2%' }));
    });
    $$('.odo').forEach((o) => {
      if (o.closest('[data-anim="info"]') || o.closest('.product')) return;
      if (o.closest('.menu-item, .el-row, .slot')) {
        ScrollTrigger.create({ trigger: o, start: 'top 92%', end: 'bottom 8%', onEnter: () => runOdo(o), onEnterBack: () => runOdo(o) });
      } else if (topArea(o)) {
        runOdo(o);
      } else {
        ScrollTrigger.create({ trigger: o, start: 'top 90%', once: true, onEnter: () => runOdo(o) });
      }
    });

    /* ---------- Fotos: recorte + parallax ---------- */
    $$('[data-anim="photo"]').forEach((ph) => {
      const img = $('img', ph);
      gsap.timeline({ scrollTrigger: { trigger: ph, start: 'top 88%' } })
        .fromTo(ph, { clipPath: 'inset(16% 12% 16% 12%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: EASE })
        .fromTo(img, { scale: 1.3, filter: BLUR(6) }, { scale: 1, filter: BLUR(0), duration: 2, ease: EASE }, 0);
      const inner = $('.ph-in', ph);
      if (inner && !LITE) gsap.fromTo(inner, { yPercent: -Number(inner.dataset.speed || 6) }, { yPercent: Number(inner.dataset.speed || 6), ease: 'none', scrollTrigger: { trigger: ph, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    /* ---------- Galería horizontal: se desliza al hacer scroll ---------- */
    $$('[data-anim="gallery"]').forEach((gal) => {
      const track = $('.g-track', gal);
      gal.style.overflow = 'hidden';
      gsap.to(track, { x: () => -Math.max(0, track.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: gal, start: 'top bottom', end: 'bottom top', scrub: LITE ? true : 1, invalidateOnRefresh: true } });
      const items = $$('.g-item', gal);
      gsap.fromTo(items, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, stagger: 0.1, ease: 'power3.inOut', scrollTrigger: { trigger: gal, start: 'top 85%' } });
      gsap.fromTo(items.map((i) => $('img', i)), { scale: 1.25 }, { scale: 1, duration: 1.8, stagger: 0.1, ease: EASE, scrollTrigger: { trigger: gal, start: 'top 85%' } });
    });

    /* ---------- Mosaico de Instagram ---------- */
    $$('[data-anim="tiles"]').forEach((el) => gsap.from(el.children, { y: 40, scale: 0.92, autoAlpha: 0, duration: 1.2, stagger: 0.07, ease: EASE, scrollTrigger: { trigger: el, start: 'top 88%' } }));

    /* ---------- Barra inferior: aparece después del hero, se va sobre el footer ---------- */
    const bar = $('.sticky-bar');
    if (bar && $('.hero')) {
      gsap.set(bar, { yPercent: 100 });
      let inRange = false, inPin = false;
      const sync = () => gsap.to(bar, { yPercent: inRange && !inPin ? 0 : 100, duration: 0.7, ease: EASE, overwrite: true });
      ScrollTrigger.create({ trigger: '.hero', start: 'bottom 75%', endTrigger: 'footer', end: 'top bottom', onToggle: (self) => { inRange = self.isActive; sync(); } });
      const pinned = ScrollTrigger.getAll().find((t) => t.pin);
      if (pinned) ScrollTrigger.create({ trigger: pinned.trigger, start: () => pinned.start, end: () => pinned.end, onToggle: (self) => { inPin = self.isActive; sync(); } });
    }

    /* ---------- Mapa ---------- */
    $$('[data-anim="clip"]').forEach((el) => gsap.fromTo(el, { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));

    /* ---------- Listas: cada fila entra y sale por su cuenta ---------- */
    $$('[data-anim="rows"], [data-anim="list"]').forEach((list) => {
      [...list.children].forEach((row) => {
        if (pinnedArea(row) || list.classList.contains('slots')) {
          gsap.from(row, { y: 36, autoAlpha: 0, duration: 1.1, ease: EASE, scrollTrigger: { trigger: row, start: 'top 92%' } });
          return;
        }
        inOut(row, row, { y: 36, autoAlpha: 0 }, { y: -36, autoAlpha: 0 }, { start: 'top 98%', end: 'bottom 2%', hold: 3 });
      });
    });

    /* ---------- Dibujos que flotan ---------- */
    $$('[data-anim="bob"]').forEach((el) => {
      gsap.from(el, { y: 40, autoAlpha: 0, duration: 1.4, ease: EASE, scrollTrigger: topArea(el) ? null : { trigger: el, start: 'top 90%' } });
      if (!LITE) gsap.to(el, { y: -12, rotation: 4, duration: 2.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
    });
    if (!LITE) $$('.doodle').forEach((d, i) => gsap.to(d, { rotation: -6, y: -3, duration: 1.8 + (i % 3) * 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut' }));
    if (!LITE) $$('.sparks .spark, .end-hearts .heart').forEach((s, i) => gsap.to(s, { scale: 1.2, rotation: 15, duration: 1.4 + (i % 3) * 0.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }));

    /* ---------- Logo: entrada lenta y repetición al volver a verlo ---------- */
    const nl = $('#nav .logo');
    if (nl) logoIntro(nl, $('.hero') ? 0.3 : 0.15);
    $$('footer .logo, .tile-brand .logo').forEach((lg) => {
      gsap.set($$('.lg-ch', lg), { autoAlpha: 0 });
      ScrollTrigger.create({ trigger: lg, start: 'top 85%', onEnter: () => logoIntro(lg), onEnterBack: () => logoHop(lg) });
    });

    /* ---------- Carta: los favoritos giran en su plato ---------- */
    if (!LITE) $$('.slots li img:not([style])').forEach((img, i) => gsap.to(img, { rotation: 360, duration: 30 + i * 4, repeat: -1, ease: 'none' }));

    if (!hover) return;

    /* ---------- Botones magnéticos ---------- */
    $$('.magnet-zone').forEach((zone) => {
      const btn = $('.magnetic', zone) || $('.pill', zone);
      if (!btn) return;
      const label = $('span', btn);
      const bx = gsap.quickTo(btn, 'x', { duration: 0.6, ease: 'power3' }), by = gsap.quickTo(btn, 'y', { duration: 0.6, ease: 'power3' });
      const lx = gsap.quickTo(label, 'x', { duration: 0.6, ease: 'power3' }), ly = gsap.quickTo(label, 'y', { duration: 0.6, ease: 'power3' });
      zone.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2);
        bx(x * 0.35); by(y * 0.45); lx(x * 0.15); ly(y * 0.2);
      });
      zone.addEventListener('pointerleave', () => gsap.to([btn, label], { x: 0, y: 0, duration: 1, ease: 'elastic.out(1, 0.4)' }));
      btn.addEventListener('pointerdown', () => gsap.to(btn, { scale: 0.96, duration: 0.15 }));
      btn.addEventListener('pointerup', () => gsap.to(btn, { scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.5)' }));
    });

    /* ---------- Foto que sigue al cursor en "Lo que pasa por la barra" ---------- */
    const float = $('.float');
    const lists = $$('.elements');
    if (float && lists.length) {
      const fc = $('.float-card', float);
      gsap.set(float, { xPercent: -50, yPercent: -50, scale: 0.85, autoAlpha: 0 });
      const xTo = gsap.quickTo(float, 'x', { duration: 0.7, ease: 'power3' }), yTo = gsap.quickTo(float, 'y', { duration: 0.7, ease: 'power3' }), rTo = gsap.quickTo(float, 'rotation', { duration: 0.9, ease: 'power3' });
      let lastX = 0, shown = false, activeRow = null;
      const hide = () => { shown = false; activeRow = null; gsap.to(float, { autoAlpha: 0, scale: 0.85, duration: 0.4, ease: 'power2.out', overwrite: 'auto' }); };
      const showRow = (row, e) => {
        if (activeRow === row) return;
        activeRow = row;
        if (!shown) { gsap.set(float, { x: e.clientX, y: e.clientY }); xTo(e.clientX, e.clientX); yTo(e.clientY, e.clientY); }
        shown = true;
        const img = new Image(); img.src = row.dataset.img; img.alt = '';
        if (row.dataset.pos) img.style.objectPosition = row.dataset.pos;
        fc.appendChild(img);
        gsap.fromTo(img, { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.25 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: 0.8, ease: EASE,
          onComplete: () => { while (fc.children.length > 1 && fc.lastElementChild === img) fc.firstElementChild.remove(); } });
        gsap.to(float, { autoAlpha: 1, scale: 1, duration: 0.5, ease: EASE, overwrite: 'auto' });
      };
      lists.forEach((list) => {
        list.addEventListener('pointermove', (e) => { xTo(e.clientX); yTo(e.clientY); rTo(gsap.utils.clamp(-10, 10, (e.clientX - lastX) * 0.6)); lastX = e.clientX; });
        $$('[data-img]', list).forEach((row) => {
          const name = $('.el-name', row);
          row.addEventListener('pointerenter', (e) => { showRow(row, e); gsap.to(name, { scale: 1.04, transformOrigin: 'center', duration: 0.8, ease: EASE }); });
          row.addEventListener('pointerleave', (e) => {
            gsap.to(name, { scale: 1, duration: 0.8, ease: EASE });
            const next = e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest('[data-img]') : null;
            if (!next) hide();
          });
        });
        list.addEventListener('pointerleave', hide);
      });
    }
  });

  /* el tono del logo lo deciden triggers precalculados: nada de getBoundingClientRect mientras se hace scroll */
  if (nav) {
    removeEventListener('scroll', onScrollTone);
    const zone = (el, tone) => {
      const t = el.parentElement && el.parentElement.classList.contains('pin-spacer') ? el.parentElement : el;
      return { tone, st: ScrollTrigger.create({ trigger: t, start: 'top 44px', end: 'bottom 44px', onToggle: () => setTone() }) };
    };
    let zones = [];
    function setTone() {
      const hit = zones.find((z) => z.st.isActive);
      const tone = hit ? hit.tone : 'light';
      if (nav.dataset.tone === tone) return;
      const first = !nav.dataset.tone;
      nav.dataset.tone = tone;
      if (!first && navLogo) logoHop(navLogo);
    }
    zones = [...green.map((el) => zone(el, 'green')), ...purple.map((el) => zone(el, 'purple'))];
    ScrollTrigger.addEventListener('refresh', setTone);
    setTone();
  }

  addEventListener('load', () => ScrollTrigger.refresh());
  if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
