/* MS Barbero — interactions & motion design */
(() => {
  'use strict';
  const C = window.MS_CONFIG || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const extIcon = '<svg aria-hidden="true"><use href="#i-ext"/></svg>';

  /* =========================================================
     1. CONFIG → PAGE (rien n'est affiché si le champ est vide)
     ========================================================= */
  const booking = C.bookingUrl || 'https://msbarbero.easyweek.be/';
  $$('.js-book').forEach((a) => { a.href = booking; a.target = '_blank'; a.rel = 'noopener'; });
  $$('.js-insta').forEach((a) => {
    if (C.instagram) a.href = C.instagram;
    else { const box = a.closest('li, p'); if (box) box.hidden = true; }
  });
  $$('.js-year').forEach((el) => { el.textContent = new Date().getFullYear(); });

  const ad = C.address || {};
  const cityLine = [ad.postalCode, ad.city].filter(Boolean).join(' ');
  if (ad.street || cityLine) {
    $('[data-field="address"]').hidden = false;
    $('.js-address').innerHTML = [ad.street, cityLine].filter(Boolean).map(esc).join('<br>');
    if (C.mapsUrl) { $('.js-maps').href = C.mapsUrl; $('.js-maps-wrap').hidden = false; }
  }
  if (ad.city) { const c = $('.js-city'); c.textContent = ad.city; c.hidden = false; }

  if (Array.isArray(C.hours) && C.hours.length) {
    $('[data-field="hours"]').hidden = false;
    $('.js-hours').innerHTML = C.hours.map((h) => `<li><span>${esc(h.days || '')}</span><span>${esc(h.time || '')}</span></li>`).join('');
  }

  const toTel = (p) => { let d = String(p).replace(/[^\d+]/g, ''); if (d.startsWith('0')) d = '+32' + d.slice(1); return d; };
  const contact = [];
  if (C.phone) contact.push(`<a class="lnk" href="tel:${esc(toTel(C.phone))}">${esc(C.phone)}</a>`);
  if (C.whatsapp) contact.push(`<a class="lnk" href="https://wa.me/${esc(String(C.whatsapp).replace(/\D/g, ''))}" target="_blank" rel="noopener">WhatsApp ${extIcon}</a>`);
  if (contact.length) { $('[data-field="contact"]').hidden = false; $('.js-contact').innerHTML = contact.join('<br>'); }

  const socials = $('.js-socials');
  [['TikTok', C.tiktok], ['Facebook', C.facebook]].forEach(([label, url]) => {
    if (url) socials.insertAdjacentHTML('beforeend', `<br><a class="lnk" href="${esc(url)}" target="_blank" rel="noopener">${label} ${extIcon}</a>`);
  });

  const prices = C.prices || {};
  $$('.svc').forEach((li) => {
    const amount = $('.amount', li);
    const price = prices[li.dataset.svc];
    amount.innerHTML = price ? esc(price) : '<span class="price-label">Réserver</span>';
  });

  const L = C.legal || {};
  if (L.company && L.bce) {
    $('.js-legal-li').hidden = false;
    const rows = [['Éditeur', L.company], ['N° d\'entreprise (BCE)', L.bce], ['TVA', L.vat], ['Siège', L.address || [ad.street, cityLine].filter(Boolean).join(', ')], ['Contact', L.email]];
    $('.js-legal').innerHTML = rows.filter((r) => r[1]).map((r) => `<dt>${esc(r[0])}</dt><dd>${esc(r[1])}</dd>`).join('');
    const dlg = $('#legal');
    $('.js-legal-open').addEventListener('click', () => (dlg.showModal ? dlg.showModal() : dlg.setAttribute('open', '')));
  }

  // Données structurées pour Google (fiche locale)
  try {
    const abs = (p) => new URL(p, location.href).href;
    const ld = {
      '@context': 'https://schema.org', '@type': 'HairSalon', name: C.name || 'MS Barbero',
      url: location.origin + location.pathname, image: abs('assets/img/facade.jpg'), logo: abs('assets/favicon.svg'),
      sameAs: [C.instagram, C.tiktok, C.facebook].filter(Boolean),
      potentialAction: { '@type': 'ReserveAction', target: booking }
    };
    if (ad.street || ad.city) ld.address = { '@type': 'PostalAddress', streetAddress: ad.street || undefined, postalCode: ad.postalCode || undefined, addressLocality: ad.city || undefined, addressCountry: ad.country || 'BE' };
    if (C.phone) ld.telephone = toTel(C.phone);
    const s = document.createElement('script'); s.type = 'application/ld+json'; s.textContent = JSON.stringify(ld);
    document.head.appendChild(s);
  } catch (e) { /* non bloquant */ }

  /* =========================================================
     2. UI : menu, nav, bouton flottant, curseur
     ========================================================= */
  const body = document.body;
  const nav = $('#nav');
  const burger = $('#burger');
  const menu = $('#menu');
  const fab = $('#fab');
  let lenis = null;

  const setMenu = (open) => {
    body.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    menu.setAttribute('aria-hidden', String(!open));
    if (lenis) open ? lenis.stop() : lenis.start();
    else body.style.overflow = open ? 'hidden' : '';
    updateFab();
  };
  burger.addEventListener('click', () => setMenu(!body.classList.contains('menu-open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && body.classList.contains('menu-open')) setMenu(false); });
  window.addEventListener('resize', () => { if (window.innerWidth > 900 && body.classList.contains('menu-open')) setMenu(false); });

  let lastY = window.scrollY;
  let bookInView = false;
  const fabBlockers = new Set();
  function updateFab() {
    const y = window.scrollY;
    const on = y > window.innerHeight * 0.85 && !bookInView && !body.classList.contains('menu-open');
    fab.classList.toggle('is-on', on);
  }
  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('is-solid', y > window.innerHeight * 0.8);
    if (!body.classList.contains('menu-open')) nav.classList.toggle('is-hidden', y > 240 && y > lastY + 2);
    if (y < lastY - 2) nav.classList.remove('is-hidden');
    lastY = y;
    updateFab();
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) fabBlockers.add(en.target); else fabBlockers.delete(en.target); });
      bookInView = fabBlockers.size > 0; updateFab();
    }, { threshold: 0.12 });
    ['#infos', '#guide .ticket'].forEach((s) => { const t = $(s); if (t) io.observe(t); });
  }
  onScroll();

  // Curseur anneau (souris uniquement)
  if (fine && !reduce) {
    const cur = $('#cursor');
    let mx = -100, my = -100, cx = -100, cy = -100;
    window.addEventListener('mousemove', (e) => { mx = e.clientX; my = e.clientY; cur.classList.add('is-on'); }, { passive: true });
    document.addEventListener('mouseleave', () => cur.classList.remove('is-on'));
    document.addEventListener('mouseover', (e) => { cur.classList.toggle('is-big', !!e.target.closest('[data-cursor]')); });
    (function loop() {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* =========================================================
     2b. GUIDE DE COUPE — le client compose sa demande
     ========================================================= */
  (function guide() {
    const form = $('#builder');
    if (!form) return;
    const OPTS = {
      height: [
        { v: 'low', label: 'Bas', y: 335, txt: 'Dégradé bas', tag: ['DÉGRADÉ', 'BAS'], code: 'Bas', hint: 'Le fondu reste près des oreilles et de la nuque. Discret, idéal pour un premier dégradé.' },
        { v: 'mid', label: 'Moyen', y: 285, txt: 'Dégradé moyen', tag: ['DÉGRADÉ', 'MOYEN'], code: 'Moyen', hint: "Le fondu monte jusqu'aux tempes. Polyvalent, il va avec presque tous les styles." },
        { v: 'high', label: 'Haut', y: 232, txt: 'Dégradé haut', tag: ['DÉGRADÉ', 'HAUT'], code: 'Haut', hint: 'Le fondu remonte haut sur les côtés. Contraste fort avec le dessus, look affirmé.' },
        { v: 'taper', label: 'Taper', y: 352, txt: 'Taper', tag: ['FONDU', 'TAPER'], code: 'Taper', hint: 'Seules la nuque et les pattes sont dégradées. Le plus naturel quand ça repousse.' }
      ],
      finish: [
        { v: 'skin', label: 'À la peau', o: 0, txt: 'à la peau', code: 'Peau', hint: 'Le bas est rasé à blanc : contraste maximal, rendu très net.' },
        { v: 'xshort', label: 'Très court', o: 0.3, txt: 'fini très court', code: 'Très court', hint: "Une fine ombre de cheveux reste visible. Plus doux qu'à la peau." },
        { v: 'short', label: 'Court', o: 0.55, txt: 'fini court', code: 'Court', hint: 'Le bas garde un peu de longueur : transition tout en douceur.' }
      ],
      top: [
        { v: 'short', label: 'Court', s: 1.03, txt: 'dessus court', hint: 'Facile à coiffer, net dès le réveil.' },
        { v: 'mid', label: 'Moyen', s: 1.09, txt: 'dessus moyen', hint: 'Assez de longueur pour texturer, plaquer ou coiffer en arrière.' },
        { v: 'long', label: 'Long', s: 1.2, txt: 'dessus long', hint: 'Du volume et du mouvement sur le dessus.' }
      ],
      beard: [
        { v: 'none', label: 'Sans', txt: 'sans barbe', hint: 'On se concentre sur la coupe.' },
        { v: 'lines', label: 'Contours', txt: 'contours de barbe nets', hint: 'On garde ta longueur, on redessine des lignes propres.' },
        { v: 'full', label: 'Taillée', txt: 'barbe taillée avec contours', hint: 'Longueur égalisée, volume maîtrisé et contours nets.' }
      ]
    };
    // Options en plus (choix multiples) — spécialités confirmées par le salon
    const EXTRAS = [
      { v: 'contours', label: 'Contours au rasoir', txt: 'contours au rasoir', hint: 'Front, tempes et nuque finis à la lame.' },
      { v: 'towel', label: 'Serviette chaude', txt: 'rasage à la serviette chaude', hint: 'La serviette chaude prépare la peau avant le rasoir.' },
      { v: 'color', label: 'Coloration', txt: 'coloration', hint: 'Couleur, mèches ou décoloration.' }
    ];
    const state = { height: 'mid', finish: 'skin', top: 'mid', beard: 'none', extras: [] };
    try {
      const saved = JSON.parse(localStorage.getItem('ms-coupe') || 'null');
      if (saved) {
        Object.keys(OPTS).forEach((k) => { if (OPTS[k].some((o) => o.v === saved[k])) state[k] = saved[k]; });
        if (Array.isArray(saved.extras)) state.extras = EXTRAS.map((x) => x.v).filter((v) => saved.extras.includes(v));
      }
    } catch (e) { /* stockage indisponible */ }

    // Construit les puces (vrais boutons radio / cases à cocher, accessibles au clavier)
    Object.keys(OPTS).forEach((g) => {
      $(`[data-group="${g}"]`, form).innerHTML = OPTS[g].map((o) =>
        `<label class="opt"><input type="radio" name="${g}" value="${o.v}"${state[g] === o.v ? ' checked' : ''}><span>${esc(o.label)}</span></label>`).join('');
    });
    $('[data-group="extras"]', form).innerHTML = EXTRAS.map((x) =>
      `<label class="opt"><input type="checkbox" name="extras" value="${x.v}"${state.extras.includes(x.v) ? ' checked' : ''}><span>${esc(x.label)}</span></label>`).join('');

    const pick = (g) => OPTS[g].find((o) => o.v === state[g]);
    const has = (v) => (state.extras.includes(v) ? 1 : 0);
    const svg = $('#board svg');
    const el = {
      grad: $('#fadeGrad', svg), end: $('#fadeEnd', svg), vol: $('#hairVol', svg), line: $('#fadeLine', svg), tag1: $('#fadeTag1', svg), tag2: $('#fadeTag2', svg),
      full: $('#beardFull', svg), mous: $('#beardMous', svg), lines: $('#beardLines', svg),
      color: $('#hairColor', svg), contour: $('#xContour', svg), steam: $('#xSteam', svg)
    };
    const cur = { y: pick('height').y, o: pick('finish').o, s: pick('top').s, bf: 0, bl: 0, xc: 0, xt: 0, xk: 0 };
    const target = () => ({
      y: pick('height').y, o: pick('finish').o, s: pick('top').s,
      bf: state.beard === 'full' ? 1 : 0, bl: state.beard === 'none' ? 0 : 1,
      xc: has('contours'), xt: has('towel'), xk: has('color')
    });
    const render = () => {
      el.grad.setAttribute('y1', cur.y.toFixed(2));
      el.end.setAttribute('stop-opacity', cur.o.toFixed(3));
      const volT = `translate(220 330) scale(${(1 + (cur.s - 1) * 0.35).toFixed(4)} ${cur.s.toFixed(4)}) translate(-220 -330)`;
      el.vol.setAttribute('transform', volT);
      el.color.setAttribute('transform', volT);
      el.color.setAttribute('opacity', (cur.xk * 0.42).toFixed(3));
      el.contour.setAttribute('opacity', cur.xc.toFixed(3));
      el.steam.setAttribute('opacity', (cur.xt * 0.75).toFixed(3));
      el.line.setAttribute('transform', `translate(0 ${cur.y.toFixed(2)})`);
      el.full.setAttribute('opacity', (cur.bf * 0.92).toFixed(3));
      el.mous.setAttribute('opacity', (cur.bf * 0.92).toFixed(3));
      el.lines.setAttribute('opacity', cur.bl.toFixed(3));
    };
    const sentence = () => {
      const h = pick('height'), f = pick('finish'), t = pick('top'), b = pick('beard');
      const xs = EXTRAS.filter((x) => state.extras.includes(x.v)).map((x) => x.txt);
      const more = xs.length ? ` En plus : ${xs.length > 1 ? xs.slice(0, -1).join(', ') + ' et ' + xs[xs.length - 1] : xs[0]}.` : '';
      return `${h.txt} ${f.txt}, ${t.txt}, ${b.txt}.${more}`;
    };
    const update = (animate) => {
      Object.keys(OPTS).forEach((g) => { $(`[data-hint="${g}"]`, form).textContent = pick(g).hint; });
      const chosen = EXTRAS.filter((x) => state.extras.includes(x.v));
      $('[data-hint="extras"]', form).textContent = chosen.length ? chosen.map((x) => x.hint).join(' ') : 'Facultatif : ajoute une prestation à ta coupe.';
      let ty = 34;
      EXTRAS.forEach((x) => {
        const tag = $(`#xTag-${x.v}`, svg);
        const on = state.extras.includes(x.v);
        tag.setAttribute('opacity', on ? '1' : '0');
        if (on) { tag.setAttribute('y', String(ty)); ty += 14; }
      });
      const text = sentence();
      $('.js-req').textContent = text;
      $('.js-desc').textContent = text;
      $('.js-code').textContent = `${pick('height').code} / ${pick('finish').code}`;
      el.tag1.textContent = pick('height').tag[0];
      el.tag2.textContent = pick('height').tag[1];
      const t = target();
      if (animate && window.gsap && !reduce) {
        window.gsap.to(cur, { ...t, duration: 0.9, ease: 'expo.out', overwrite: true, onUpdate: render });
        window.gsap.fromTo('.js-req', { yPercent: 18, opacity: 0.2 }, { yPercent: 0, opacity: 1, duration: 0.5, ease: 'power3.out', overwrite: true });
      } else { Object.assign(cur, t); render(); }
      try { localStorage.setItem('ms-coupe', JSON.stringify(state)); } catch (e) { /* stockage indisponible */ }
    };
    form.addEventListener('change', (e) => {
      if (e.target.name === 'extras') {
        state.extras = $$('input[name="extras"]:checked', form).map((i) => i.value);
        if (e.target.value === 'towel' && e.target.checked && window.gsap && !reduce) window.gsap.fromTo(el.steam, { y: 14 }, { y: 0, duration: 1.2, ease: 'expo.out' });
      } else if (e.target.name && OPTS[e.target.name]) {
        state[e.target.name] = e.target.value;
      } else return;
      update(true);
      $('.js-status').classList.remove('ok');
    });
    update(false);

    // Copier la demande (presse-papiers, avec repli)
    // EasyWeek ne permet pas de pré-remplir le commentaire par l'URL : on copie la demande,
    // puis le client la colle dans le champ « Commentaire » de sa réservation.
    const status = $('.js-status');
    const copyReq = async () => {
      const text = `Demande de coupe : ${sentence()}`;
      try { await navigator.clipboard.writeText(text); return true; } catch (e) {
        const ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        let ok = false;
        try { ok = document.execCommand('copy'); } catch (e2) { ok = false; }
        ta.remove();
        return ok;
      }
    };
    const say = (ok, okText) => {
      status.textContent = ok ? okText : "La copie n'a pas marché : fais une capture de la fiche et montre-la en arrivant.";
      status.classList.toggle('ok', ok);
    };
    // « Réserver avec ma demande » : copie puis laisse le lien ouvrir EasyWeek (pas de preventDefault)
    $('.js-book-req').addEventListener('click', () => {
      copyReq().then((ok) => say(ok, 'Demande copiée. Dans EasyWeek, colle-la dans le champ « Commentaire » avant de confirmer ton créneau.'));
    });
    $('.js-copy').addEventListener('click', async () => {
      say(await copyReq(), 'Demande copiée. Colle-la dans ta réservation ou montre-la au barbier en arrivant.');
    });
  })();

  /* =========================================================
     3. MOTION (GSAP + ScrollTrigger + Lenis)
     ========================================================= */
  const loader = $('#loader');
  const killLoader = () => { if (loader && loader.parentNode) loader.parentNode.removeChild(loader); };

  if (reduce || !window.gsap || !window.ScrollTrigger) {
    killLoader();
    return; // tout reste visible, sans animation
  }

  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  // Smooth scroll
  if (window.Lenis) {
    lenis = new window.Lenis({ lerp: 0.1, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id === '#' || id === '#main') return;
      const target = id === '#top' ? 0 : $(id);
      if (target === null) return;
      e.preventDefault();
      if (lenis) lenis.scrollTo(target, { duration: 1.4, easing: (x) => 1 - Math.pow(1 - x, 4) });
      else window.scrollTo({ top: target === 0 ? 0 : target.getBoundingClientRect().top + window.scrollY, behavior: 'smooth' });
    });
  });

  /* ---- 3a. Loader : le slash du logo coupe l'écran en deux ---- */
  const heroLines = $$('[data-line]');
  const heroBits = $$('[data-hero]');
  const heroMedia = $('#heroMedia');
  let seen = false;
  try { seen = sessionStorage.getItem('ms-seen') === '1'; sessionStorage.setItem('ms-seen', '1'); } catch (e) { /* stockage indisponible */ }

  gsap.set(heroLines, { yPercent: 115 });
  gsap.set(heroBits, { autoAlpha: 0, y: 26 });
  gsap.set(nav, { yPercent: -130 });
  gsap.set(heroMedia, { scale: 1.24 });
  if (lenis) lenis.stop();

  const intro = gsap.timeline({
    onComplete() {
      killLoader();
      gsap.set([nav, ...heroBits], { clearProps: 'transform,opacity,visibility' });
      if (lenis) lenis.start();
      ScrollTrigger.refresh();
    }
  });

  if (loader) {
    const W = window.innerWidth, H = window.innerHeight;
    const cut = $('.loader-cut', loader);
    const len = Math.hypot(0.28 * W, H);
    const ang = Math.atan2(-H, 0.28 * W) * 180 / Math.PI;
    gsap.set(cut, { x: 0.36 * W, y: H, width: len, rotation: ang, scaleX: 0 });

    let cutAt = 0.15;
    if (!seen) {
      const mark = $('.loader-mark path', loader);
      const total = mark.getTotalLength();
      const count = $('.loader-count span', loader);
      const n = { v: 0 };
      gsap.set(mark, { strokeDasharray: total, strokeDashoffset: total, fillOpacity: 0 });
      intro
        .to(mark, { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 0.1)
        .to(mark, { fillOpacity: 1, strokeOpacity: 0, duration: 0.5, ease: 'power1.out' }, 1.25)
        .to(n, { v: 100, duration: 1.7, ease: 'power2.inOut', onUpdate: () => { count.textContent = String(Math.round(n.v)).padStart(3, '0'); } }, 0)
        .to(['.loader-mark', '.loader-count', '.loader-note'], { autoAlpha: 0, y: -22, duration: 0.5, ease: 'power2.in', stagger: 0.05 }, 1.9);
      cutAt = 2.1;
    } else {
      gsap.set(['.loader-mark', '.loader-count', '.loader-note'], { autoAlpha: 0 });
    }
    intro
      .to(cut, { scaleX: 1, duration: 0.55, ease: 'power3.inOut' }, cutAt)
      .addLabel('split', cutAt + 0.5)
      .to('.loader-panel.a', { xPercent: -78, yPercent: -14, duration: 1.25, ease: 'expo.inOut' }, 'split')
      .to('.loader-panel.b', { xPercent: 78, yPercent: 14, duration: 1.25, ease: 'expo.inOut' }, 'split')
      .to(cut, { autoAlpha: 0, duration: 0.3 }, 'split+=0.15');
  } else {
    intro.addLabel('split', 0);
  }
  intro
    .to(heroMedia, { scale: 1, duration: 2.4, ease: 'expo.out' }, 'split+=0.1')
    .to(heroLines, { yPercent: 0, duration: 1.25, stagger: 0.12, ease: 'expo.out' }, 'split+=0.45')
    .to(nav, { yPercent: 0, duration: 1, ease: 'expo.out' }, 'split+=0.6')
    .to(heroBits, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out' }, 'split+=0.75');

  /* ---- 3b. Hero : parallaxe au scroll + à la souris ---- */
  gsap.to('#heroMedia img', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-inner', { y: -90, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom 15%', scrub: true } });
  if (fine) {
    const qx = gsap.quickTo(heroMedia, 'x', { duration: 1.4, ease: 'power3' });
    const qy = gsap.quickTo(heroMedia, 'y', { duration: 1.4, ease: 'power3' });
    $('.hero').addEventListener('mousemove', (e) => {
      qx((e.clientX / window.innerWidth - 0.5) * -26);
      qy((e.clientY / window.innerHeight - 0.5) * -18);
    });
  }

  /* ---- 3c. Bandeau : défilement infini piloté par la vitesse de scroll ---- */
  const rows = $$('.band-row');
  const loops = rows.map((r, i) => (i === 0
    ? gsap.to(r, { xPercent: -50, ease: 'none', duration: 30, repeat: -1 })
    : gsap.fromTo(r, { xPercent: -50 }, { xPercent: 0, ease: 'none', duration: 36, repeat: -1 })));
  let dir = 1, boost = 0, ts = 1;
  ScrollTrigger.create({
    trigger: '.band', start: 'top bottom', end: 'bottom top',
    onUpdate(self) { dir = self.direction; boost = Math.min(6, Math.abs(self.getVelocity()) / 320); }
  });
  const skewTo = rows.map((r) => gsap.quickTo(r, 'skewX', { duration: 0.6, ease: 'power3' }));
  gsap.ticker.add(() => {
    boost *= 0.93;
    ts += (dir * (1 + boost) - ts) * 0.12;
    loops.forEach((l) => l.timeScale(ts));
    skewTo.forEach((q, i) => q((i ? 1 : -1) * Math.min(boost, 4) * dir * 1.6));
  });

  /* ---- 3d. Révélations diagonales (le slash du logo) ---- */
  const slashIn = (el, extra = {}) => gsap.fromTo(el, { '--p': 0 }, { '--p': 1, duration: 1.5, ease: 'expo.inOut', ...extra });
  const storyFrame = $('.story .slash-reveal');
  slashIn(storyFrame, { scrollTrigger: { trigger: storyFrame, start: 'top 82%' } });
  gsap.fromTo('.story .slash-reveal img', { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: storyFrame, start: 'top 82%' } });
  gsap.fromTo('.story .slash-reveal img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: '.story', start: 'top bottom', end: 'bottom top', scrub: true } });

  /* ---- 3e. Manifeste : les mots s'allument au rythme du scroll ---- */
  $$('[data-words]').forEach((p) => {
    const words = p.textContent.trim().split(' ');
    p.setAttribute('aria-label', p.textContent.trim());
    p.innerHTML = words.map((w) => `<span class="w" aria-hidden="true">${esc(w)}</span>`).join(' ');
    gsap.fromTo($$('.w', p), { opacity: 0.13 }, {
      opacity: 1, stagger: 0.06, ease: 'none',
      scrollTrigger: { trigger: p, start: 'top 78%', end: 'bottom 42%', scrub: 0.6 }
    });
  });

  /* ---- 3f. Apparitions génériques ---- */
  gsap.set('[data-rise]', { autoAlpha: 0, y: 36 });
  ScrollTrigger.batch('[data-rise]', {
    start: 'top 90%', once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.1, ease: 'power3.out', overwrite: true })
  });

  /* ---- 3g. Galerie : défilement horizontal épinglé (desktop) ---- */
  const mm = gsap.matchMedia();
  const cards = $$('.card');
  mm.add('(min-width: 901px)', () => {
    const track = $('#galTrack');
    const bar = $('#galBar');
    const count = $('#galCount');
    const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
    const tween = gsap.to(track, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: {
        trigger: '.gallery', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
        onUpdate(self) {
          bar.style.transform = `scaleX(${self.progress})`;
          count.textContent = `0${Math.min(cards.length, Math.floor(self.progress * cards.length) + 1)} / 0${cards.length}`;
        }
      }
    });
    cards.forEach((card) => {
      const fr = $('.frame', card);
      const img = $('img', fr);
      slashIn(fr, { scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 88%' } });
      gsap.fromTo(img, { xPercent: -7 }, { xPercent: 7, ease: 'none', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left right', end: 'right left', scrub: true } });
      gsap.from($('figcaption', card), { autoAlpha: 0, y: 24, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: card, containerAnimation: tween, start: 'left 80%' } });
    });
  });
  mm.add('(max-width: 900px)', () => {
    cards.forEach((card, i) => slashIn($('.frame', card), { delay: i * 0.12, scrollTrigger: { trigger: '#galTrack', start: 'top 80%' } }));
  });

  /* ---- 3h. Prestations : lignes qui se tracent, rangées qui montent ---- */
  const svcs = $$('.svc');
  gsap.set(svcs, { '--l': 0 });
  gsap.set(svcs.map((s) => $('a', s)), { autoAlpha: 0, y: 28 });
  ScrollTrigger.batch(svcs, {
    start: 'top 88%', once: true,
    onEnter: (els) => {
      gsap.to(els, { '--l': 1, duration: 1.2, stagger: 0.09, ease: 'expo.inOut' });
      gsap.to(els.map((s) => $('a', s)), { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09, delay: 0.15, ease: 'power3.out' });
    }
  });

  /* ---- 3h-bis. Guide de coupe : la fiche se dessine au trait ---- */
  const outlines = $$('#board .b-outline');
  outlines.forEach((p) => { const L = p.getTotalLength(); gsap.set(p, { strokeDasharray: L, strokeDashoffset: L }); });
  gsap.set(['#board .b-hair', '#board .b-ruler', '#fadeLine'], { opacity: 0 });
  gsap.timeline({ scrollTrigger: { trigger: '#board', start: 'top 75%' } })
    .to(outlines, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.08 })
    .to('#board .b-hair', { opacity: 1, duration: 0.9, ease: 'power2.out' }, '-=0.9')
    .to(['#board .b-ruler', '#fadeLine'], { opacity: 1, duration: 0.7, stagger: 0.12 }, '-=0.5');
  gsap.from('#builder fieldset, #builder .ticket', { autoAlpha: 0, y: 30, duration: 0.9, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: '#builder', start: 'top 80%' } });

  /* ---- 3i. Réservation : titre lettre par lettre, fond en parallaxe, sceau magnétique ---- */
  $$('[data-chars] .mask > span').forEach((line) => {
    line.innerHTML = Array.from(line.textContent).map((ch) => `<span class="ch">${ch === ' ' ? '&nbsp;' : esc(ch)}</span>`).join('');
  });
  const chars = $$('[data-chars] .ch');
  gsap.set($('[data-chars]'), { attr: { 'aria-label': "Ton fauteuil t'attend." } });
  gsap.fromTo(chars, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.028, ease: 'expo.out', scrollTrigger: { trigger: '[data-chars]', start: 'top 82%' } });
  gsap.fromTo('[data-bgpar]', { yPercent: -7 }, { yPercent: 7, ease: 'none', scrollTrigger: { trigger: '.book', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.seal', { scale: 0.4, rotate: -90, autoAlpha: 0, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: '.seal', start: 'top 92%' } });

  if (fine) {
    $$('[data-magnetic]').forEach((el) => {
      const qx = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3' });
      const qy = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3' });
      el.addEventListener('mousemove', (e) => {
        const r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.35);
        qy((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener('mouseleave', () => { qx(0); qy(0); });
    });
  }

  /* ---- 3j. Pied de page : le logo monte depuis la ligne ---- */
  gsap.from('[data-footmark]', { yPercent: 102, duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.foot', start: 'top 92%' } });

  // Recalcul une fois les polices chargées
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('load', () => ScrollTrigger.refresh());
})();
