/* Chitwan Makeover — interactions. Designed & developed by Graphlay */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches && matchMedia('(hover: hover)').matches;
  const WA = '917023279516';
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }
  };
  const hasGSAP = typeof window.gsap !== 'undefined';
  if (!hasGSAP) { document.body.classList.remove('loading'); $('#loader') && $('#loader').remove(); return; }
  gsap.registerPlugin(ScrollTrigger);

  /* ---------------- Lenis smooth scroll ---------------- */
  let lenis = null;
  if (!reduce && typeof window.Lenis !== 'undefined') {
    lenis = new Lenis({ duration: 1.15, smoothWheel: true, wheelMultiplier: 1 });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    lenis.stop();
  }
  const scrollToEl = (el, opts = {}) => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, Object.assign({ offset: el.id === 'top' || el.id === 'home' ? 0 : -60, duration: 1.6 }, opts));
    else el.scrollIntoView({ behavior: opts.immediate ? 'auto' : 'smooth' });
  };
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const el = $(id);
    if (!el) return;
    e.preventDefault();
    document.body.classList.remove('menu-open');
    scrollToEl(el);
  });

  /* ---------------- initial hidden states (nothing shows before its moment) ---------------- */
  const heroIn = $$('.h-in');
  gsap.set(heroIn, { autoAlpha: 0 });
  gsap.set('.hero h1 .line > span', { yPercent: 115, autoAlpha: 1 });
  gsap.set('#heroPerson', { autoAlpha: 0, y: 60, scale: .96 });

  /* split headings into words */
  function splitWords(el) {
    const out = [];
    const walk = (node, cls) => {
      Array.from(node.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const parts = n.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach(p => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(' ')); return; }
            const w = document.createElement('span'); w.className = 'w';
            const s = document.createElement('span'); s.textContent = p; if (cls) s.className = cls;
            w.appendChild(s); frag.appendChild(w); out.push(s);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') {
          const c = n.className;
          walk(n, c);
          // unwrap styled span, keeping split children
          if (n.tagName === 'SPAN' && !n.classList.contains('w')) {
            while (n.firstChild) n.parentNode.insertBefore(n.firstChild, n);
            n.remove();
          }
        }
      });
    };
    walk(el, '');
    return out;
  }
  const splits = $$('[data-split]').map(el => ({ el, words: splitWords(el) }));
  splits.forEach(s => gsap.set(s.words, { yPercent: 115, rotate: 3 }));
  gsap.set('.rv', { autoAlpha: 0, y: 40 });
  gsap.set('.rv-card', { autoAlpha: 0, y: 70 });
  gsap.set('.rv-fade', { autoAlpha: 0, y: 30 });
  gsap.set('.rv-img', { clipPath: 'inset(100% 0% 0% 0%)' });

  /* ---------------- preloader ---------------- */
  const loader = $('#loader');
  const sigPath = $('#sig path');
  let L = 0;
  if (sigPath) {
    try { L = sigPath.getTotalLength(); } catch (e) { L = 3000; }
    sigPath.style.strokeDasharray = L; sigPath.style.strokeDashoffset = L;
  }
  const heroImgs = $$('#heroPerson img');
  const critical = heroImgs.slice(0, 1).map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; }));
  const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
  const minTime = new Promise(r => setTimeout(r, reduce ? 200 : 1900));
  const counter = { v: 0 };
  const loadTl = gsap.timeline();
  if (sigPath) loadTl.to(sigPath, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut' }, 0);
  loadTl.to(counter, { v: 92, duration: 1.8, ease: 'power1.out', onUpdate() { $('#loadNum').textContent = Math.round(counter.v); $('#loadBar').style.width = counter.v + '%'; } }, 0);
  Promise.all([Promise.all(critical), fontsReady, minTime]).then(() => {
    gsap.timeline()
      .to(counter, { v: 100, duration: .35, onUpdate() { $('#loadNum').textContent = Math.round(counter.v); $('#loadBar').style.width = counter.v + '%'; } })
      .to(sigPath ? sigPath : {}, { fill: '#D9B878', duration: .4 }, '<')
      .to(loader, { yPercent: -100, duration: 1.1, ease: 'expo.inOut' }, '+=.15')
      .add(() => { document.body.classList.remove('loading'); if (lenis) lenis.start(); heroIntro(); }, '-=.55')
      .add(() => { loader.remove(); ScrollTrigger.refresh(); });
  });

  /* ---------------- hero intro ---------------- */
  function heroIntro() {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
    tl.to('.hero .eyebrow', { autoAlpha: 1, duration: .8 }, 0)
      .fromTo('.hero .eyebrow', { y: 20 }, { y: 0, duration: 1 }, 0)
      .to('.hero h1 .h-in', { autoAlpha: 1, duration: .01 }, .05)
      .to('.hero h1 .line > span', { yPercent: 0, duration: 1.3, stagger: .12 }, .05)
      .fromTo('#flip', { autoAlpha: 0, rotateX: -70, y: 30, transformOrigin: '50% 0%' }, { autoAlpha: 1, rotateX: 0, y: 0, duration: 1.4 }, .35)
      .fromTo('.hero-ctas', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 1 }, .55)
      .fromTo('.hero-ring', { autoAlpha: 0, scale: .7 }, { autoAlpha: 1, scale: 1, duration: 1.6 }, .2)
      .to('#heroPerson', { autoAlpha: 1, y: 0, scale: 1, duration: 1.6 }, .3)
      .fromTo('.hero-chip', { autoAlpha: 0, scale: .6, y: 20 }, { autoAlpha: 1, scale: 1, y: 0, duration: 1, stagger: .15, ease: 'back.out(1.8)' }, .9)
      .fromTo('.hero-bar', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 1 }, 1.1)
      .add(startFlip, 1.6);
    // floating chips
    $$('.hero-chip').forEach((c, i) => gsap.to(c, { y: i % 2 ? -10 : 10, duration: 2.6 + i * .4, repeat: -1, yoyo: true, ease: 'sine.inOut', delay: 2 }));
    // hero parallax on scroll
    gsap.to('#heroPerson', { yPercent: 12, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-copy', { yPercent: -18, autoAlpha: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  }

  /* ---------------- flip calendar roles ---------------- */
  function startFlip() {
    const cards = $$('.flip-card');
    let i = 0;
    cards.forEach((c, k) => { c.style.zIndex = k === 0 ? 2 : 0; });
    const next = () => {
      const cur = cards[i], ni = (i + 1) % cards.length, nx = cards[ni];
      nx.classList.remove('under', 'out'); nx.style.zIndex = 1;
      cur.style.zIndex = 2; cur.classList.add('out');
      heroImgs[i].classList.remove('on'); heroImgs[i].classList.add('off');
      heroImgs[ni].classList.remove('off'); heroImgs[ni].classList.add('on');
      setTimeout(() => { cur.style.zIndex = 0; cur.classList.add('under'); cur.classList.remove('out'); nx.style.zIndex = 2; }, 950);
      i = ni;
    };
    setInterval(() => { if (!document.hidden) next(); }, 2800);
  }

  /* ---------------- scroll reveals ---------------- */
  splits.forEach(({ el, words }) => {
    ScrollTrigger.create({ trigger: el, start: 'top 88%', once: true, onEnter: () => gsap.to(words, { yPercent: 0, rotate: 0, duration: 1.2, stagger: .06, ease: 'expo.out' }) });
  });
  ScrollTrigger.batch('.rv', { start: 'top 90%', once: true, onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.1, stagger: .1, ease: 'expo.out' }) });
  ScrollTrigger.batch('.rv-card', { start: 'top 92%', once: true, onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.2, stagger: .12, ease: 'expo.out' }) });
  ScrollTrigger.batch('.rv-fade', { start: 'top 90%', once: true, onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, duration: 1.4, stagger: .1, ease: 'power3.out' }) });
  ScrollTrigger.batch('.rv-img', { start: 'top 88%', once: true, onEnter: b => gsap.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut' }) });
  $$('.about-img img').forEach(img => gsap.fromTo(img, { scale: 1.25 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true } }));
  gsap.fromTo('.f-big', { autoAlpha: 0, y: 60, letterSpacing: '.2em' }, { autoAlpha: .9, y: 0, letterSpacing: '0em', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: '.f-big', start: 'top 95%', once: true } });

  /* counters */
  $$('[data-count]').forEach(el => {
    const to = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, fmt = el.dataset.fmt;
    const o = { v: 0 };
    ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true, onEnter: () => gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate() { el.textContent = fmt === 'in' ? Math.round(o.v).toLocaleString('en-IN') : o.v.toFixed(dec); } }) });
  });

  /* ---------------- nav ---------------- */
  const nav = $('#nav');
  let lastY = 0;
  const onScrollNav = y => {
    nav.classList.toggle('scrolled', y > 30);
    if (y > 400 && y > lastY + 4 && !document.body.classList.contains('menu-open')) nav.classList.add('hide');
    else if (y < lastY - 4 || y < 400) nav.classList.remove('hide');
    lastY = y;
  };
  if (lenis) lenis.on('scroll', e => onScrollNav(e.scroll)); else addEventListener('scroll', () => onScrollNav(scrollY), { passive: true });
  $('#burger').addEventListener('click', () => document.body.classList.toggle('menu-open'));
  const navLinks = $$('.nav-links a');
  navLinks.forEach(a => {
    const sec = $(a.getAttribute('href'));
    if (!sec) return;
    ScrollTrigger.create({ trigger: sec, start: 'top 50%', end: 'bottom 50%', onToggle: s => { if (s.isActive) { navLinks.forEach(x => x.classList.remove('active')); a.classList.add('active'); } } });
  });

  /* clock */
  const tFmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit', hour12: true });
  const dFmt = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'long', year: 'numeric' });
  const tick = () => { const d = new Date(); $('#clockT').textContent = tFmt.format(d).toUpperCase(); $('#clockD').textContent = dFmt.format(d); };
  tick(); setInterval(tick, 15000);
  $('#yr').textContent = new Date().getFullYear();

  /* ---------------- theme pull cord ---------------- */
  const cord = $('#cord');
  const applyTheme = th => {
    root.dataset.theme = th; store.set('cm-theme', th);
    const m = $('meta[name="theme-color"]'); if (m) m.content = th === 'dark' ? '#110E10' : '#FAF7F2';
  };
  const toggleTheme = () => {
    cord.classList.remove('pull'); void cord.offsetWidth; cord.classList.add('pull');
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    const r = cord.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.bottom;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    if (document.startViewTransition && !reduce) {
      const vt = document.startViewTransition(() => applyTheme(next));
      vt.ready.then(() => root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] }, { duration: 900, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)' })).catch(() => {});
    } else applyTheme(next);
  };
  cord.addEventListener('click', toggleTheme);
  cord.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTheme(); } });
  gsap.fromTo(cord, { y: -180 }, { y: 0, duration: 1.4, ease: 'elastic.out(1,.45)', delay: 3.2 });

  /* ---------------- brush cursor + powder dust ---------------- */
  const dust = $('#dust'), dctx = dust.getContext('2d');
  let DPR = Math.min(devicePixelRatio || 1, 2);
  const sizeDust = () => { dust.width = innerWidth * DPR; dust.height = innerHeight * DPR; dust.style.width = innerWidth + 'px'; dust.style.height = innerHeight + 'px'; };
  sizeDust(); addEventListener('resize', sizeDust);
  const parts = [];
  const COLS = ['#E7A99F', '#D9B878', '#B4235A', '#F3C4BB', '#C9A25C'];
  const spawn = (x, y, n, spread = 6) => {
    if (reduce) return;
    for (let k = 0; k < n; k++) parts.push({ x: x + (Math.random() - .5) * spread, y: y + (Math.random() - .5) * spread, vx: (Math.random() - .5) * .8, vy: Math.random() * .6 + .1, r: Math.random() * 2.2 + .6, a: .9, c: COLS[(Math.random() * COLS.length) | 0] });
    if (parts.length > 260) parts.splice(0, parts.length - 260);
  };
  const drawDust = () => {
    dctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    dctx.clearRect(0, 0, innerWidth, innerHeight);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i]; p.x += p.vx; p.y += p.vy; p.vy += .015; p.a -= .014;
      if (p.a <= 0) { parts.splice(i, 1); continue; }
      dctx.globalAlpha = p.a; dctx.fillStyle = p.c; dctx.beginPath(); dctx.arc(p.x, p.y, p.r, 0, 6.283); dctx.fill();
    }
    dctx.globalAlpha = 1;
  };
  gsap.ticker.add(drawDust);

  if (fine) {
    document.body.classList.add('has-brush');
    const brush = $('#brush'), bin = $('.brush-in', brush), blabel = $('#brushLabel');
    bin.style.transformOrigin = '11px 11px';
    let mx = -100, my = -100, bx = -100, by = -100, rot = 0, lx = 0, scrollWiggle = 0;
    addEventListener('mousemove', e => {
      mx = e.clientX; my = e.clientY; brush.classList.add('on');
      const d = Math.hypot(mx - lx, my - (brush._ly || my));
      if (d > 3) spawn(mx, my, Math.min(3, (d / 8) | 0 + 1));
      lx = mx; brush._ly = my;
    }, { passive: true });
    addEventListener('mouseleave', () => brush.classList.remove('on'));
    document.addEventListener('mouseout', e => { if (!e.relatedTarget) brush.classList.remove('on'); });
    addEventListener('mousedown', () => { brush.classList.add('down'); spawn(mx, my, 18, 18); });
    addEventListener('mouseup', () => brush.classList.remove('down'));
    addEventListener('wheel', e => { scrollWiggle = Math.max(-1, Math.min(1, scrollWiggle + e.deltaY * .004)); spawn(mx, my, 2, 10); }, { passive: true });
    gsap.ticker.add(() => {
      const px = bx, py = by;
      bx += (mx - bx) * .35; by += (my - by) * .35;
      const vx = bx - px;
      scrollWiggle *= .92;
      const target = Math.max(-28, Math.min(28, vx * 1.6)) + scrollWiggle * 24;
      rot += (target - rot) * .15;
      brush.style.transform = `translate3d(${bx - 11}px,${by - 11}px,0) rotate(${rot}deg)`;
    });
    const hoverSel = 'a,button,.door,.tile,.flipcard,[data-label],.cord,input,select,label';
    document.addEventListener('mouseover', e => {
      const t = e.target.closest(hoverSel);
      brush.classList.toggle('hover', !!t);
      const lab = e.target.closest('[data-label]');
      if (lab) { blabel.textContent = lab.dataset.label; brush.classList.add('labelled'); } else brush.classList.remove('labelled');
    });
    /* magnetic buttons */
    $$('.mag').forEach(b => {
      b.addEventListener('mousemove', e => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * .25, y: (e.clientY - r.top - r.height / 2) * .35, duration: .6, ease: 'power3.out' }); });
      b.addEventListener('mouseleave', () => gsap.to(b, { x: 0, y: 0, duration: .9, ease: 'elastic.out(1,.4)' }));
    });
  }

  /* ---------------- scroll navigator brush ---------------- */
  const navi = $('#navi'), naviPaint = $('#naviPaint'), naviBrush = $('#naviBrush');
  const naviSecs = [['home', 'Home'], ['about', 'Meet Ritu'], ['certified', 'Certified'], ['doors', 'The doors'], ['bridal', 'Bridal'], ['skin', 'Skin & Glow'], ['academy', 'Academy'], ['learn', 'Free lessons'], ['events', 'Party & Events'], ['portfolio', 'Portfolio'], ['transform', 'Before & after'], ['reels', 'Reels'], ['reviews', 'Reviews'], ['story', 'My story'], ['contact', 'Book now']];
  const ticks = naviSecs.map(([id, label]) => {
    const t = document.createElement('button'); t.className = 'navi-tick'; t.setAttribute('aria-label', label); t.dataset.label = label;
    t.innerHTML = `<span>${label}</span>`; t.addEventListener('click', () => scrollToEl($('#' + id))); navi.appendChild(t); return { t, id };
  });
  let naviH = 0, docMax = 1;
  const layoutNavi = () => {
    naviH = navi.offsetHeight; docMax = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    ticks.forEach(({ t, id }) => { const el = $('#' + id); if (!el) return; const top = el.getBoundingClientRect().top + scrollY; t._p = Math.min(1, top / docMax); t.style.top = (t._p * naviH) + 'px'; });
  };
  ScrollTrigger.addEventListener('refresh', layoutNavi);
  let lastP = 0;
  const updNavi = () => {
    const p = Math.min(1, Math.max(0, scrollY / docMax));
    if (innerWidth < 980) { const W = innerWidth * p; naviPaint.style.height = ''; naviPaint.style.width = W + 'px'; naviBrush.style.top = ''; naviBrush.style.left = W + 'px'; }
    else { naviPaint.style.width = ''; naviBrush.style.left = ''; naviPaint.style.height = (p * naviH) + 'px'; naviBrush.style.top = (p * naviH) + 'px'; }
    navi.classList.toggle('show', scrollY > innerHeight * .6);
    ticks.forEach(({ t }) => t.classList.toggle('done', p >= t._p - .002));
    if (Math.abs(p - lastP) > .0005) { const r = naviBrush.getBoundingClientRect(); if (Math.random() < .5) spawn(r.left + r.width / 2, r.bottom - 4, 1, 4); }
    lastP = p;
  };
  if (lenis) lenis.on('scroll', updNavi); else addEventListener('scroll', updNavi, { passive: true });

  /* ---------------- DOORS: pinned, scroll-driven, then zoom through ---------------- */
  const stage = $('#doorsStage');
  const doors = $$('.door');
  const veil = $('#zoomVeil');
  const zoomWrap = document.createElement('div');
  zoomWrap.style.cssText = 'position:relative;transform-origin:50% 50%;will-change:transform';
  stage.parentNode.insertBefore(zoomWrap, stage); zoomWrap.appendChild(stage);
  const darkCover = document.createElement('div');
  darkCover.style.cssText = 'position:absolute;inset:0;background:#121012;opacity:0;pointer-events:none;z-index:5';
  $('#doors').appendChild(darkCover);
  const originOf = (d, host) => {
    const f = $('.door-frame', d);
    const x = d.offsetLeft + f.offsetLeft + f.offsetWidth / 2;
    const y = d.offsetTop + f.offsetTop + f.offsetHeight * .56;
    return host === 'wrap' ? `${x + stage.offsetLeft}px ${y + stage.offsetTop}px` : `${x}px ${y}px`;
  };
  const setOpen = (d, v) => {
    const panel = $('.door-panel', d), img = $('.door-inside img', d), lis = $$('.door-list li', d);
    gsap.to(panel, { rotateY: 72 * v, duration: .8, ease: 'power3.out', overwrite: 'auto' });
    gsap.to(img, { scale: 1.15 - .15 * v, duration: 1, overwrite: 'auto' });
    gsap.to(lis, { autoAlpha: v, y: (1 - v) * 8, duration: .5, stagger: .06, overwrite: 'auto' });
  };
  doors.forEach(d => { $('.door-panel', d).style.transition = 'none'; $$('.door-list li', d).forEach(li => { li.style.transition = 'none'; li.style.opacity = 0; }); });
  const doorTl = gsap.timeline({
    scrollTrigger: { trigger: '#doors', start: 'top top', end: () => '+=' + Math.round(innerHeight * 2.6), pin: true, scrub: 1, anticipatePin: 1, invalidateOnRefresh: true }
  });
  doorTl.fromTo(doors, { y: () => innerHeight * .55, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1, stagger: .15, ease: 'power3.out' })
    .add('open', '+=.1');
  doors.forEach((d, i) => {
    doorTl.to($('.door-panel', d), { rotateY: 72, duration: .6, ease: 'power2.inOut' }, 'open+=' + (i * .45))
      .to($('.door-inside img', d), { scale: 1, duration: .6 }, '<')
      .to($$('.door-list li', d), { autoAlpha: 1, y: 0, duration: .3, stagger: .06 }, '<+.25');
  });
  doorTl.add('zoom', '+=.3')
    .to('.doors-title', { autoAlpha: 0, y: -60, duration: .5 }, 'zoom')
    .to($$('.door-list'), { autoAlpha: 0, duration: .3 }, 'zoom')
    .fromTo(stage, { scale: 1 }, { scale: () => innerWidth < 980 ? 14 : 9, transformOrigin: () => originOf(doors[0]), duration: 1.4, ease: 'power3.in', immediateRender: false }, 'zoom')
    .to(darkCover, { opacity: 1, duration: .4 }, 'zoom+=1.05');

  doors.forEach(d => {
    d.addEventListener('mouseenter', () => { if (fine) setOpen(d, 1); });
    d.addEventListener('mouseleave', () => { if (fine) { const st = doorTl.scrollTrigger; if (!st || doorTl.progress() < .55) setOpen(d, 0); } });
    d.addEventListener('click', () => {
      const target = $(d.dataset.target);
      if (!target) return;
      setOpen(d, 1);
      gsap.timeline()
        .set(zoomWrap, { transformOrigin: originOf(d, 'wrap') })
        .to(zoomWrap, { scale: innerWidth < 980 ? 14 : 9, duration: 1.1, ease: 'power3.in' }, .25)
        .to(veil, { opacity: 1, duration: .35 }, .95)
        .add(() => { scrollToEl(target, { immediate: true, offset: 0 }); })
        .set(zoomWrap, { scale: 1 }, '+=.05')
        .to(veil, { opacity: 0, duration: .8, ease: 'power2.out' }, '+=.1');
    });
  });

  /* ---------------- videos (autoplay in view, tap for sound) ---------------- */
  const vids = $$('video[data-src]');
  const vio = new IntersectionObserver(es => es.forEach(en => {
    const v = en.target;
    if (en.isIntersecting) {
      if (!v.src) { v.src = v.dataset.src; v.preload = 'auto'; }
      const p = v.play(); if (p && p.catch) p.catch(() => {});
    } else if (!v.paused) v.pause();
  }), { threshold: .35 });
  vids.forEach(v => vio.observe(v));
  $$('.sound').forEach(b => {
    b.closest('.phone').dataset.label = 'Sound';
    b.addEventListener('click', e => {
      e.stopPropagation();
      const v = b.parentNode.querySelector('video');
      const unmute = v.muted;
      vids.forEach(o => { o.muted = true; const ob = o.parentNode.querySelector('.sound use'); if (ob) ob.setAttribute('href', '#ic-mute'); });
      v.muted = !unmute; if (!v.src) v.src = v.dataset.src; v.play().catch(() => {});
      $('use', b).setAttribute('href', unmute ? '#ic-sound' : '#ic-mute');
    });
  });
  $$('.phone-screen video').forEach(v => v.addEventListener('click', () => v.parentNode.querySelector('.sound').click()));

  /* ---------------- prices with tabs ---------------- */
  const PR = {
    bridal: [['Bridal', [9999, 12999, 14999]], ['Engagement', [4999, 6999, 7999]], ['Reception', [9999, 14999, 17999]]],
    events: [['Ladies Sangeet', [2999, 3999, 4999]], ['Haldi', [2999, 4999, 6999]], ['Mehndi', [2499, 2999, 5999]], ['Baby Shower', [3999, 4999, 6999]], ['25th / 50th Anniversary', [4999, 6999, 9999]], ['Party', [1499, 2499, 3499]]]
  };
  const TYPES = ['HD', 'Airbrush', 'Airbrush International'];
  const inr = n => Math.round(n).toLocaleString('en-IN');
  $$('[data-prices]').forEach(grid => {
    const g = grid.dataset.prices;
    grid.innerHTML = PR[g].map(([name, p]) => `<div class="pcard"><small>${name}</small><b><i>₹</i><span data-v="${p[0]}">${inr(p[0])}</span></b><a class="ask" target="_blank" rel="noopener" data-ev="${name}" href="#">Ask on WhatsApp →</a></div>`).join('');
    const setAsk = k => $$('.ask', grid).forEach(a => { a.href = `https://wa.me/${WA}?text=` + encodeURIComponent(`Namaste Ma'am! Mujhe ${a.dataset.ev} makeup (${TYPES[k]}) ke liye date check karni hai.`); });
    setAsk(0);
    const tabs = $(`.tabs[data-group="${g}"]`), pill = $('.pill', tabs), btns = $$('button', tabs);
    const movePill = b => { pill.style.width = b.offsetWidth + 'px'; pill.style.transform = `translateX(${b.offsetLeft - 5}px)`; };
    requestAnimationFrame(() => movePill(btns[0]));
    addEventListener('resize', () => movePill($('button.on', tabs)));
    if (document.fonts) document.fonts.ready.then(() => movePill($('button.on', tabs)));
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.classList.remove('on')); b.classList.add('on'); movePill(b);
      const k = +b.dataset.k;
      $$('span[data-v]', grid).forEach((s, idx) => {
        const o = { v: +s.dataset.v }, to = PR[g][idx][1][k];
        gsap.to(o, { v: to, duration: .9, ease: 'power3.out', onUpdate() { s.textContent = inr(o.v); } });
        s.dataset.v = to;
      });
      gsap.fromTo($$('.pcard', grid), { y: 8 }, { y: 0, duration: .6, stagger: .04, ease: 'power3.out' });
      setAsk(k);
    }));
  });

  /* ---------------- academy countdown ---------------- */
  const target = new Date('2027-01-07T10:00:00+05:30').getTime();
  const cd = k => $(`[data-cd="${k}"]`);
  const pad = n => String(n).padStart(2, '0');
  const cdTick = () => {
    let s = Math.max(0, Math.floor((target - Date.now()) / 1000));
    const d = Math.floor(s / 86400); s -= d * 86400; const h = Math.floor(s / 3600); s -= h * 3600; const m = Math.floor(s / 60); s -= m * 60;
    cd('d').textContent = pad(d); cd('h').textContent = pad(h); cd('m').textContent = pad(m); cd('s').textContent = pad(s);
  };
  cdTick(); setInterval(cdTick, 1000);

  /* ---------------- accordions ---------------- */
  $$('.acc-q').forEach(q => q.addEventListener('click', () => {
    const it = q.parentNode, a = $('.acc-a', it), open = it.classList.contains('open');
    $$('.acc-item.open', it.parentNode).forEach(o => { if (o !== it) { o.classList.remove('open'); $('.acc-a', o).style.height = 0; $('.acc-q', o).setAttribute('aria-expanded', 'false'); } });
    it.classList.toggle('open', !open); q.setAttribute('aria-expanded', String(!open));
    a.style.height = open ? 0 : a.scrollHeight + 'px';
    setTimeout(() => ScrollTrigger.refresh(), 650);
  }));
  const firstLesson = $('#lessons .acc-q'); if (firstLesson) firstLesson.click();

  /* ---------------- undertone quiz ---------------- */
  const quiz = $('#quiz'); const ans = [];
  const RES = {
    w: { t: 'Warm undertone', sw: ['#E9B98F', '#D4895F', '#B5582F', '#C9A25C'], tips: ['Foundation with a golden / yellow base', 'Peach, coral & bronze blush', 'Brick, terracotta & warm red lipsticks', 'Gold jewellery makes you glow'] },
    c: { t: 'Cool undertone', sw: ['#E8BFC0', '#C97C8E', '#8E3B5C', '#B9BFC9'], tips: ['Foundation with a pink / rosy base', 'Rose & berry blush', 'Berry, plum & blue-red lipsticks', 'Silver jewellery complements you'] },
    n: { t: 'Neutral undertone', sw: ['#E3B9A0', '#C98F7A', '#A85E5E', '#D2B48C'], tips: ['Balanced beige foundations suit you', 'Most blush shades work — try soft rose', 'Nude-rose & mauve lipsticks', 'Both gold and silver jewellery work'] }
  };
  $$('.quiz-q', quiz).forEach((q, qi, all) => $$('button', q).forEach(b => b.addEventListener('click', () => {
    ans[qi] = b.dataset.v; $('#qbar').style.width = ((qi + 1) / all.length * 100) + '%';
    q.classList.remove('on');
    if (qi + 1 < all.length) all[qi + 1].classList.add('on');
    else {
      const c = { w: 0, c: 0, n: 0 }; ans.forEach(a => c[a]++);
      let k = 'n'; if (c.w >= 2) k = 'w'; else if (c.c >= 2) k = 'c';
      const r = RES[k], res = $('#quizRes');
      res.innerHTML = `<p class="eyebrow" style="margin-top:18px">Your result</p><h3>${r.t}</h3><div class="swatches">${r.sw.map(s => `<i style="background:${s}"></i>`).join('')}</div><ul class="ticks" style="margin:10px 0 20px">${r.tips.map(t => `<li>${t}</li>`).join('')}</ul><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn btn-dark" target="_blank" rel="noopener" href="https://wa.me/${WA}?text=${encodeURIComponent(`Namaste Ma'am! Website quiz mein mera ${r.t} aaya. Mujhe iske hisaab se makeup book karna hai.`)}">Book a look for my tone<span class="arr"><svg><use href="#ic-arrow"/></svg></span></a><button class="btn btn-ghost" id="retake">Retake</button></div>`;
      res.classList.add('on');
      $('#retake').addEventListener('click', () => { ans.length = 0; res.classList.remove('on'); $('#qbar').style.width = 0; all[0].classList.add('on'); });
      ScrollTrigger.refresh();
    }
  })));

  /* ---------------- bridal checklist ---------------- */
  const boxes = $$('#checklist input');
  let saved = {}; try { saved = JSON.parse(store.get('cm-check') || '{}'); } catch (e) {}
  const prog = () => { const d = boxes.filter(b => b.checked).length; $('#progBar').style.width = (d / boxes.length * 100) + '%'; $('#progTxt').textContent = `${d} / ${boxes.length}`; };
  boxes.forEach(b => { b.checked = !!saved[b.dataset.c]; b.addEventListener('change', () => { saved[b.dataset.c] = b.checked; store.set('cm-check', JSON.stringify(saved)); prog(); if (b.checked) { const r = b.getBoundingClientRect(); spawn(r.left + 10, r.top + 10, 24, 20); } }); });
  prog();

  /* ---------------- portfolio wall ---------------- */
  const tiles = $$('#masonry .tile'); const PAGE = 24; let shown = PAGE, filt = 'all';
  tiles.forEach(t => t.dataset.label = 'View');
  const applyTiles = () => {
    let n = 0;
    tiles.forEach(t => { const ok = filt === 'all' || t.dataset.cat === filt; const vis = ok && n < shown; if (ok) n++; t.classList.toggle('hidden', !vis); });
    const total = tiles.filter(t => filt === 'all' || t.dataset.cat === filt).length;
    $('#moreBtn').style.display = shown >= total ? 'none' : '';
    ScrollTrigger.refresh();
  };
  const revealTiles = () => {
    const fresh = tiles.filter(t => !t.classList.contains('hidden') && !t._r);
    fresh.forEach(t => { t._r = 1; gsap.set(t, { autoAlpha: 0, y: 60, clipPath: 'inset(15% 0% 0% 0% round 18px)' }); });
    ScrollTrigger.batch(fresh, { start: 'top 95%', once: true, onEnter: b => gsap.to(b, { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% 0% 0% round 18px)', duration: 1.1, stagger: .07, ease: 'expo.out' }) });
  };
  applyTiles(); revealTiles();
  $('#moreBtn').addEventListener('click', () => { shown += PAGE; applyTiles(); revealTiles(); });
  $$('#filters button').forEach(b => b.addEventListener('click', () => {
    $$('#filters button').forEach(x => x.classList.remove('on')); b.classList.add('on'); filt = b.dataset.f; shown = PAGE;
    tiles.forEach(t => { t._r = 0; }); applyTiles(); revealTiles();
  }));
  /* lightbox */
  const lb = $('#lb'), lbImg = $('img', lb); let lbList = [], lbI = 0;
  const lbShow = () => { lbImg.src = lbList[lbI].querySelector('img').src; $('.cnt', lb).textContent = `${lbI + 1} / ${lbList.length}`; };
  tiles.forEach(t => t.addEventListener('click', () => { lbList = tiles.filter(x => !x.classList.contains('hidden')); lbI = lbList.indexOf(t); lbShow(); lb.classList.add('on'); if (lenis) lenis.stop(); }));
  const lbClose = () => { lb.classList.remove('on'); if (lenis) lenis.start(); };
  $('.x', lb).addEventListener('click', lbClose);
  $('.pv', lb).addEventListener('click', () => { lbI = (lbI - 1 + lbList.length) % lbList.length; lbShow(); });
  $('.nx', lb).addEventListener('click', () => { lbI = (lbI + 1) % lbList.length; lbShow(); });
  lb.addEventListener('click', e => { if (e.target === lb) lbClose(); });
  addEventListener('keydown', e => { if (!lb.classList.contains('on')) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') $('.nx', lb).click(); if (e.key === 'ArrowLeft') $('.pv', lb).click(); });

  /* ---------------- before / after flip ---------------- */
  const fc = $('#flipcard');
  fc.addEventListener('click', () => fc.classList.toggle('flipped'));
  ScrollTrigger.create({ trigger: fc, start: 'top 60%', once: true, onEnter: () => setTimeout(() => fc.classList.add('flipped'), 900) });

  /* google bars */
  ScrollTrigger.create({ trigger: '#bars', start: 'top 85%', once: true, onEnter: () => $$('#bars i').forEach(i => { i.style.width = i.dataset.w + '%'; }) });

  /* ---------------- story: back in time ---------------- */
  const yrBig = $('#yrBig'), tls = $$('.tl'); let curYr = 2026;
  const setYr = (el, i) => {
    tls.forEach(t => t.classList.toggle('on', t === el));
    $('#yrRange').textContent = el.dataset.range;
    $('#yrIdx').textContent = `${pad(i + 1)} / ${pad(tls.length)}`;
    const y = el.dataset.yr;
    if (/^\d+$/.test(y)) {
      const o = { v: curYr };
      gsap.to(o, { v: +y, duration: .8, ease: 'power3.out', onUpdate() { yrBig.textContent = Math.round(o.v); } });
      curYr = +y;
    } else { yrBig.textContent = y; curYr = 2008; }
    gsap.fromTo(yrBig, { filter: 'blur(8px)' }, { filter: 'blur(0px)', duration: .8 });
  };
  tls.forEach((t, i) => {
    gsap.set(t, { autoAlpha: .25 });
    ScrollTrigger.create({ trigger: t, start: 'top 60%', end: 'bottom 60%', onToggle: s => { if (s.isActive) { setYr(t, i); gsap.to(t, { autoAlpha: 1, duration: .5 }); } else gsap.to(t, { autoAlpha: .35, duration: .5 }); } });
  });
  gsap.to('#yrLn', { width: '100%', ease: 'none', scrollTrigger: { trigger: '#storyRight', start: 'top 60%', end: 'bottom 60%', scrub: true } });
  /* gold dust in story */
  const sd = $('#storyDust'), sctx = sd.getContext('2d'); const motes = [];
  const sizeSD = () => { const r = sd.parentNode.getBoundingClientRect(); sd.width = r.width * DPR; sd.height = r.height * DPR; };
  sizeSD(); addEventListener('resize', sizeSD);
  for (let i = 0; i < 70; i++) motes.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4, s: Math.random() * .0006 + .0002, a: Math.random() * .6 + .2, ph: Math.random() * 6 });
  let storyOn = false;
  ScrollTrigger.create({ trigger: '#story', start: 'top bottom', end: 'bottom top', onToggle: s => { storyOn = s.isActive; } });
  gsap.ticker.add((t) => {
    if (!storyOn || reduce) return;
    sctx.clearRect(0, 0, sd.width, sd.height);
    motes.forEach(m => { m.y -= m.s; if (m.y < -.02) m.y = 1.02; const a = m.a * (.6 + .4 * Math.sin(t * 1.5 + m.ph)); sctx.globalAlpha = a; sctx.fillStyle = '#E9CF98'; sctx.beginPath(); sctx.arc(m.x * sd.width, m.y * sd.height, m.r * DPR, 0, 6.283); sctx.fill(); });
    sctx.globalAlpha = 1;
  });

  /* ---------------- lazy map ---------------- */
  const map = $('.map iframe');
  ScrollTrigger.create({ trigger: '.visit', start: 'top 140%', once: true, onEnter: () => { map.src = map.dataset.src; } });

  /* ---------------- lead capture ---------------- */
  const fab = $('#fab'), mbar = $('#mbar');
  ScrollTrigger.create({ trigger: '#about', start: 'top 80%', onEnter: () => { fab.classList.add('show'); mbar.classList.add('show'); }, onLeaveBack: () => { fab.classList.remove('show'); mbar.classList.remove('show'); } });
  ScrollTrigger.create({ trigger: 'footer', start: 'top 95%', onEnter: () => fab.classList.remove('show'), onLeaveBack: () => fab.classList.add('show') });
  setTimeout(() => { const tip = $('.fab-tip'); if (tip) gsap.to(tip, { autoAlpha: 0, x: 20, duration: .6, onComplete: () => tip.remove() }); }, 14000);
  const fmtDate = v => { if (!v) return ''; const d = new Date(v + 'T00:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }); };
  const openWA = msg => { window.open(`https://wa.me/${WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener'); store.sset('cm-lead', '1'); };
  $('#leadForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = e.target, name = f.name.value.trim();
    if (!name) { f.name.focus(); gsap.fromTo(f.name, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1,.3)' }); return; }
    const lines = [`Namaste Ritu Ma'am! 🙏 Website se booking enquiry:`, `• Naam: ${name}`];
    if (f.phone.value.trim()) lines.push(`• Phone: ${f.phone.value.trim()}`);
    lines.push(`• Event: ${f.event.value}`);
    if (f.date.value) lines.push(`• Date: ${fmtDate(f.date.value)}`);
    lines.push(`• Makeup: ${f.look.value}`);
    if (f.city.value.trim()) lines.push(`• City / venue: ${f.city.value.trim()}`);
    lines.push('Kya ye date available hai?');
    openWA(lines.join('\n'));
  });
  const modal = $('#modal');
  const showModal = () => { if (store.sget('cm-modal') || store.sget('cm-lead')) return; store.sset('cm-modal', '1'); modal.classList.add('on'); };
  const hideModal = () => modal.classList.remove('on');
  $('#mClose').addEventListener('click', hideModal);
  modal.addEventListener('click', e => { if (e.target === modal) hideModal(); });
  $('#quickForm').addEventListener('submit', e => {
    e.preventDefault();
    const n = $('#qName').value.trim(), d = $('#qDate').value;
    if (!n) { $('#qName').focus(); return; }
    openWA(`Namaste Ritu Ma'am! 🙏 Main ${n}.${d ? ` Meri shaadi / event ${fmtDate(d)} ko hai.` : ''} Kya ye date available hai?`);
    hideModal();
  });
  const t0 = Date.now();
  if (fine) document.addEventListener('mouseout', e => { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 12000) showModal(); });
  else setTimeout(() => { if (scrollY > document.documentElement.scrollHeight * .3) showModal(); }, 55000);

  /* ---------------- analytics (GA4 + Microsoft Clarity) ---------------- */
  const AN = window.CM_ANALYTICS || {};
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  if (AN.ga) {
    const g = document.createElement('script'); g.async = true; g.src = 'https://www.googletagmanager.com/gtag/js?id=' + AN.ga; document.head.appendChild(g);
    gtag('js', new Date()); gtag('config', AN.ga);
  }
  if (AN.clarity) {
    (function (c, l, a, r, i, t, y) { c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); }; t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i; y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y); })(window, document, 'clarity', 'script', AN.clarity);
  }
  const track = (name, params = {}) => {
    try { if (AN.ga) gtag('event', name, params); } catch (e) {}
    try { if (AN.clarity && window.clarity) { window.clarity('event', name); } } catch (e) {}
  };
  window.cmTrack = track;
  const where = el => { const s = el.closest('section[id], header, footer, .fab, .mbar, .mmenu, .modal'); return s ? (s.id || s.className.split(' ')[0] || s.tagName.toLowerCase()) : 'page'; };
  document.addEventListener('click', e => {
    const a = e.target.closest('a, button, .door');
    if (!a) return;
    const href = a.getAttribute && (a.getAttribute('href') || '');
    const loc = where(a);
    if (a.classList.contains('door')) return track('door_open', { door: (a.dataset.target || '').replace('#', '') });
    if (a.classList.contains('ask')) return track('price_whatsapp_click', { event_type: a.dataset.ev || '', location: loc });
    if (href.startsWith('https://wa.me/916378884929')) return track('graphlay_click', { location: loc });
    if (href.startsWith('https://wa.me/')) return track('whatsapp_click', { location: loc });
    if (href.startsWith('tel:')) return track('call_click', { location: loc });
    if (href.includes('instagram.com')) return track('instagram_click', { location: loc });
    if (href.includes('google.com/maps')) return track('directions_click', { location: loc });
    if (a.closest('.tabs')) return track('price_tab', { group: a.closest('.tabs').dataset.group, type: a.textContent.trim() });
    if (a.classList.contains('sound')) return track('reel_sound', { reel: (a.parentNode.querySelector('video') || {}).dataset ? a.parentNode.querySelector('video').dataset.src : '' });
    if (a.id === 'moreBtn') return track('portfolio_more');
    if (a.closest('#filters')) return track('portfolio_filter', { filter: a.dataset.f });
    if (a.classList.contains('navi-tick')) return track('navigator_click', { section: a.dataset.label });
    if (a.closest('.acc-q') || a.classList.contains('acc-q')) return track(a.closest('#lessons') ? 'lesson_open' : 'faq_open', { item: a.textContent.trim().slice(0, 60) });
  }, true);
  $('#cord').addEventListener('click', () => track('theme_toggle', { theme: root.dataset.theme === 'dark' ? 'light' : 'dark' }), true);
  $('#leadForm').addEventListener('submit', e => { const f = e.target; if (f.name.value.trim()) track('generate_lead', { form: 'booking', event_type: f.event.value, makeup_type: f.look.value, city: f.city.value.trim() ? 'given' : 'blank' }); }, true);
  $('#quickForm').addEventListener('submit', () => { if ($('#qName').value.trim()) track('generate_lead', { form: 'exit_popup' }); }, true);
  const mObs = new MutationObserver(() => { if (modal.classList.contains('on')) track('exit_popup_shown'); });
  mObs.observe(modal, { attributes: true, attributeFilter: ['class'] });
  const qr = $('#quizRes'); new MutationObserver(() => { if (qr.classList.contains('on')) { const h = qr.querySelector('h3'); track('quiz_complete', { result: h ? h.textContent : '' }); } }).observe(qr, { attributes: true, attributeFilter: ['class'] });
  $$('#checklist input').forEach(b => b.addEventListener('change', () => { if (b.checked) track('checklist_tick', { item: b.dataset.c }); }));
  ['doors', 'bridal', 'skin', 'academy', 'learn', 'events', 'portfolio', 'transform', 'reels', 'reviews', 'story', 'contact'].forEach(id => {
    const el = $('#' + id); if (!el) return;
    let tmr = null; const io = new IntersectionObserver(es => es.forEach(en => {
      if (en.isIntersecting) { tmr = setTimeout(() => { track('section_view', { section: id }); io.disconnect(); }, 1500); } else clearTimeout(tmr);
    }), { threshold: 0.2 }); io.observe(el);
  });

  /* ---------------- refresh after assets ---------------- */
  addEventListener('load', () => { ScrollTrigger.refresh(); layoutNavi(); });
  setTimeout(() => { ScrollTrigger.refresh(); layoutNavi(); }, 2500);
  layoutNavi();
})();
