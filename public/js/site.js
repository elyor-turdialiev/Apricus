/* Apricus site script: shared by every page. */
{
  /* Programme picker on the homepage (works for every copy on the page) */
  document.querySelectorAll('.rows').forEach(rows => {
    const pick = el => {
      if (!el || el.getAttribute('aria-pressed') === 'true') return;

      rows.querySelectorAll('.row').forEach(r => r.setAttribute('aria-pressed', r === el));
      if (window.apricusPeak) window.apricusPeak([...rows.children].indexOf(el), el.dataset.code, rows.closest('section'));
    };
    // the programme's details open in a pop-up
    const dlg = rows.parentElement.querySelector('.pdlg'), body = dlg && dlg.querySelector('.pd-body');
    const open = el => {
      pick(el);
      if (!dlg || !el) return;
      body.innerHTML = el.querySelector('template.det').innerHTML;
      dlg.setAttribute('aria-label', el.dataset.name);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      dlg.scrollTop = 0;
    };
    if (dlg) {
      dlg.querySelector('.pd-x').addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
      dlg.addEventListener('click', e => { if (e.target.closest('a[href]')) dlg.close(); });
    }
    rows.addEventListener('click', e => open(e.target.closest('.row')));
    rows.addEventListener('keydown', e => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('row')) { e.preventDefault(); open(e.target); }
    });
  });

  /* Why Apricus deck: the section holds still while the stacked cards spread into their row with the scroll
     (and fold back when you scroll up), as on the live site. Phones: a swipeable row. */
  document.querySelectorAll('.deck').forEach(deck => {
    const cards = [...deck.children];
    const sec = deck.closest('section'), stick = sec && sec.querySelector('.why-stick');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const can = () => matchMedia('(min-width:901px)').matches && !calm && stick && stick.offsetHeight < innerHeight - 90;
    let on = false;
    const measure = () => {
      cards.forEach(c => c.style.removeProperty('--k'));
      deck.classList.remove('scrub');
      const d = deck.getBoundingClientRect(), mid = (cards.length - 1) / 2;
      cards.forEach((c, i) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--dx', `${d.left + d.width / 2 - r.left - r.width / 2}px`);
        c.style.setProperty('--dy', `${(i - mid) * -6}px`);
        c.style.setProperty('--rot', `${(i - mid) * 4}deg`);
      });
      deck.classList.add('scrub');
    };
    const spread = () => {
      if (!on || !sec.offsetParent) return;
      const range = sec.offsetHeight - stick.offsetHeight;
      const p = Math.min(1, Math.max(0, -sec.getBoundingClientRect().top / (range * 0.75)));
      const k = 1 - (1 - Math.pow(1 - p, 3));
      deck.style.setProperty('--k', k.toFixed(4));
    };
    const setup = () => {
      sec.classList.remove('why-pin');
      on = !!sec.offsetParent && can();
      sec.classList.toggle('why-pin', on);
      if (on) { measure(); spread(); } else { deck.classList.remove('scrub'); }
    };
    if (sec) {
      addEventListener('scroll', spread, { passive: true });
      addEventListener('resize', setup);
      const prevD = window.apricusRefresh;
      window.apricusRefresh = () => { setup(); if (prevD) prevD(); };
      setup();
    }
    deck.parentElement.querySelectorAll('.dbtn').forEach(btn => btn.addEventListener('click', () => {
      const w = cards[0].getBoundingClientRect().width + 12;
      deck.scrollBy({ left: w * +btn.dataset.dir, behavior: calm ? 'auto' : 'smooth' });
    }));
    deck.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') deck.scrollBy({ left: (e.key === 'ArrowRight' ? 1 : -1) * cards[0].offsetWidth, behavior: 'smooth' });
    });
  });

  /* Booking flow: one question at a time (interest, number, email). Works for every copy on the page */
  document.querySelectorAll('form.flow').forEach(form => {
    const scope = form.closest('section') || document;
    const $ = k => scope.querySelector(`[data-ref="${k}"]`);
    const steps = [...form.querySelectorAll('.fs')], bars = [...form.querySelectorAll('.flow-bar i')];
    let at = 0;
    const go = i => {
      at = i;
      steps.forEach((s, k) => s.classList.toggle('on', k === i));
      bars.forEach((b, k) => b.classList.toggle('on', k <= i));
      const f = steps[i].querySelector('input.big'); if (f && form.closest('section').getBoundingClientRect().top < innerHeight) setTimeout(() => f.focus({ preventScroll: true }), 50);
    };
    const thanks = $('bookThanks');
    const showThanks = () => { form.hidden = true; thanks.hidden = false; };
    const optOf = v => form.querySelector(`.dd-opt[data-v="${v}"]`);
    const chipName = v => { const o = optOf(v); return o ? o.querySelector('.n').textContent : ''; };
    const dd = form.querySelector('.dd'), ddBtn = dd.querySelector('.dd-btn'), ddList = dd.querySelector('.dd-list');
    const ddOpen = on => { ddList.hidden = !on; ddBtn.setAttribute('aria-expanded', on); dd.classList.toggle('open', on); if (on) (ddList.querySelector('.on') || ddList.firstElementChild).focus(); };
    ddBtn.addEventListener('click', () => ddOpen(ddList.hidden));
    document.addEventListener('click', e => { if (!dd.contains(e.target)) ddOpen(false); });
    ddList.addEventListener('keydown', e => {
      const o = e.target.closest('.dd-opt'); if (!o) return;
      if (e.key === 'ArrowDown') { e.preventDefault(); (o.nextElementSibling || o).focus(); }
      if (e.key === 'ArrowUp') { e.preventDefault(); (o.previousElementSibling || o).focus(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); o.click(); }
      if (e.key === 'Escape') { ddOpen(false); ddBtn.focus(); }
    });
    const planName = v => { const li = v && $('planNames').querySelector(`[data-v="${v}"]`); return li ? li.textContent : ''; };
    const pick = v => {
      if (!optOf(v)) return false;
      $('bProg').value = v;
      form.querySelectorAll('.dd-opt').forEach(c => { c.classList.toggle('on', c.dataset.v === v); c.setAttribute('aria-selected', c.dataset.v === v); });
      form.querySelector('.dd-val').textContent = chipName(v); dd.classList.add('set');
      const pl = planName($('bPlan').value);
      $('picked').textContent = chipName(v) + (pl && pl !== chipName(v) ? ' · ' + pl : '');
      return true;
    };
    form.querySelectorAll('.dd-opt').forEach(c => c.addEventListener('click', () => { pick(c.dataset.v); ddOpen(false); setTimeout(() => go(1), 180); }));
    form.addEventListener('click', e => {
      if (e.target.closest('.back') || e.target.closest('.change')) go(Math.max(0, e.target.closest('.change') ? 0 : at - 1));
      if (e.target.closest('.next')) next();
    });
    const phoneOk = () => $('bPhone').value.replace(/\D/g, '').length >= 6;
    const next = () => { const ok = phoneOk(); $('errPhone').classList.toggle('on', !ok); if (ok) go(2); else $('bPhone').focus(); };
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && at === 1) { e.preventDefault(); next(); } });
    const params = new URLSearchParams(location.search);
    if (params.get('sent')) showThanks();
    const prevSet = window.apricusSetProgramme, prevPlan = window.apricusSetPlan;
    window.apricusSetPlan = v => { $('bPlan').value = v || ''; if (prevPlan) prevPlan(v); };
    window.apricusSetProgramme = v => { if (pick(v)) go(1); if (prevSet) prevSet(v); };
    if (params.get('plan')) $('bPlan').value = params.get('plan');
    if (params.get('programme') && pick(params.get('programme'))) go(1);
    // only the site a visitor came from (e.g. instagram.com), never the full address, which can carry personal details
    try { $('srcPage').value = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) { $('srcPage').value = ''; }
    form.addEventListener('submit', ev => {
      const email = $('bEmail').value.trim();
      const bad = email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email);
      $('errEmail').classList.toggle('on', !!bad);
      if (bad || !phoneOk()) { ev.preventDefault(); if (!phoneOk()) go(1); return; }
      if (window.APRICUS_PREVIEW) { ev.preventDefault(); $('previewNote').hidden = false; showThanks(); }
    });
  });

  /* Team discs: the chosen disc spins and lifts, and its teacher's card shows */
  const tdiscs = [...document.querySelectorAll('.tdisc')];
  tdiscs.forEach(d => {
    let turn = 0;
    d.addEventListener('click', () => {
      if (d.getAttribute('aria-pressed') === 'true') return;
      const scope = d.closest('section') || document;
      scope.querySelectorAll('.tdisc').forEach(x => x.setAttribute('aria-pressed', x === d));
      scope.querySelectorAll('.tinfo').forEach(p => { p.hidden = p.id !== d.getAttribute('aria-controls'); });
      scope.querySelectorAll('.tnames span').forEach(n => n.classList.toggle('on', n.dataset.t === d.dataset.t));
      turn += 360;
      d.querySelector('.face').style.transform = `rotateY(${turn}deg)`;
    });
  });

  /* Founder ID card: the photo starts as big as the section and shrinks into the card as you scroll */
  const idsecs = [...document.querySelectorAll('.idsec')];
  if (idsecs.length && matchMedia('(min-width:901px)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    /* only animate when the founder block fits on screen; otherwise show it finished */
    idsecs.forEach(s => { if (s.querySelector('.founder').offsetHeight < innerHeight - 110) s.classList.add('zoom'); });
    const lerp = (a, b, k) => a + (b - a) * k;
    const ease = k => 1 - Math.pow(1 - k, 3);
    const update = () => idsecs.forEach(s => {
      if (!s.offsetParent || !s.classList.contains('zoom')) return;
      const st = s.querySelector('.idstick'), z = s.querySelector('.zoomer'), slot = s.querySelector('.idphoto');
      const range = s.offsetHeight - st.offsetHeight;
      const p = Math.min(1, Math.max(0, -s.getBoundingClientRect().top / range));
      const k = ease(Math.min(1, p / 0.6));
      /* the photo starts as wide as the dark box (all big boxes share one width), then settles into its slot */
      const S = st.getBoundingClientRect(), T = slot.getBoundingClientRect(), F = s.querySelector('.founder').getBoundingClientRect();
      z.style.left = lerp(F.left - S.left, T.left - S.left, k) + 'px';
      z.style.top = lerp(S.height * 0.06, T.top - S.top, k) + 'px';
      z.style.width = lerp(F.width, T.width, k) + 'px';
      z.style.height = lerp(S.height * 0.88, T.height, k) + 'px';
      z.style.borderRadius = lerp(28, 12, k) + 'px';
      s.style.setProperty('--reveal', Math.min(1, Math.max(0, (p - 0.4) / 0.25)).toFixed(3));
    });
    addEventListener('scroll', update, { passive: true });
    addEventListener('resize', update);
    const prevZ = window.apricusRefresh;
    window.apricusRefresh = () => { update(); if (prevZ) prevZ(); };
    update();
  }


  /* Team: a click on a teacher opens their introduction in the pop-up */
  document.querySelectorAll('.team-grid').forEach(grid => {
    const dlg = grid.parentElement.querySelector('.pdlg'), body = dlg && dlg.querySelector('.pd-body');
    if (!dlg) return;
    dlg.querySelector('.pd-x').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
    // names under the sunrise open the same pop-up, and lift their sun on hover
    grid.addEventListener('click', e => {
      const hit = e.target.closest('.tcard, .tname'); if (!hit) return;
      const c = hit.classList.contains('tcard') ? hit : grid.querySelector(`.tcard[data-t="${hit.dataset.t}"]`);
      body.innerHTML = c.querySelector('template.det').innerHTML;
      dlg.setAttribute('aria-label', c.dataset.name);
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      dlg.scrollTop = 0;
    });
  });

  /* Why Apricus: "Everything turns around you."
     A pinned scene in the journey's rhythm: one scroll stop per reason. A real sunrise photograph
     (Unsplash, free licence), split into the sky and the ridge with the sea of mist in front of it, is drawn on a
     canvas at the screen's own resolution. As you scroll, the scene goes from first light to full sunrise, with no frame: its edges melt into the white wall:
     the sun climbs out from behind the ridge, the cool dawn tint lifts, the glow spreads over the mist, and
     each reason adds one soft shaft of sunlight across the sky. Between scrolls the light keeps breathing. */
  document.querySelectorAll('.radiance').forEach(sec => {
    const box = sec.querySelector('.rd-r'), cv = box.querySelector('.rd-sun'), ctx = cv.getContext('2d');
    const bgImg = box.querySelector('.rd-bg'), dawnImg = box.querySelector('.rd-dawn'), frontImg = box.querySelector('.rd-front'), lightImg = box.querySelector('.rd-light');
    const SX = +box.dataset.sx, SY = +box.dataset.sy, HZ = +box.dataset.hz, FT = +box.dataset.ft, AR = +box.dataset.ar || 1;
    const steps = [...sec.querySelectorAll('.rd-steps li')], dots = [...sec.querySelectorAll('.rd-dots button')], n = steps.length;
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const TAU = Math.PI * 2, ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
    const smooth = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    let target = still ? 1 : 0, last = 0;
    let W = 0, H = 0, dpr = 1, p = still ? 1 : 0, shown = still ? 1 : 0, cur = still ? n - 1 : 0, visible = false, raf = 0;
    const ready = () => [bgImg, dawnImg, frontImg, lightImg].every(im => im.complete && im.naturalWidth);

    function size(){ dpr = Math.min(2.5, devicePixelRatio || 1); W = cv.clientWidth; H = W / AR; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); }

    function draw(t){
      if (!ready() || !W || !H) return;            // hidden (another language page): nothing to draw yet
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const lit = smooth(p * 1.08), breathe = 1 + 0.04 * Math.sin(t * 0.0008);
      const sx = SX * W, sunY = (HZ + 0.09 - (HZ + 0.09 - (SY - 0.02)) * ease(p * 1.05)) * H, hz = HZ * H;

      // 1. the sky
      // the sky before sunrise (sun painted out), with the real sky and its sun fading in as the sun clears the ridge
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H); ctx.drawImage(dawnImg, 0, 0, W, H);
      ctx.globalAlpha = smooth((p - 0.12) / 0.55); ctx.drawImage(bgImg, 0, 0, W, H); ctx.globalAlpha = 1;
      const dawn = 1 - lit;
      if (dawn > 0.002){ ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = `rgba(196,176,206,${(0.5 * dawn).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }

      // 2. the sun itself, rising: drawn behind the ridge layer so it climbs out from behind it
      ctx.globalCompositeOperation = 'lighter';
      const core = W * 0.022;
      let g = ctx.createRadialGradient(sx, sunY, 0, sx, sunY, core * 4.5 * breathe);
      const hot = smooth(p * 1.6), mixc = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * hot)).join(',');
      g.addColorStop(0, `rgba(${mixc([255, 170, 90], [255, 252, 240])},${0.95 * shown})`); g.addColorStop(0.14, `rgba(${mixc([250, 130, 60], [255, 240, 205])},${0.85 * shown})`);
      g.addColorStop(0.35, `rgba(${mixc([240, 110, 50], [255, 205, 140])},${0.35 * shown})`); g.addColorStop(1, 'rgba(255,180,110,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sunY, core * 4.5 * breathe, 0, TAU); ctx.fill();

      // 3. the sunlight: a photographic sunburst of fine, uneven rays (rendered once, see images/sunlight.webp).
      //    Two copies turn very slowly in opposite directions and cross-fade, so the light shimmers like real air.
      //    It grows and brightens as the sun climbs; the ridge drawn next blocks the light below it.
      const Ls = W * (0.7 + 0.5 * lit) * breathe, la = 0.3 + 0.6 * lit;
      ctx.save(); ctx.translate(sx, sunY);
      ctx.rotate(t * 0.000018); ctx.globalAlpha = la * (0.6 + 0.15 * Math.sin(t * 0.0006));
      ctx.drawImage(lightImg, -Ls / 2, -Ls / 2, Ls, Ls);
      ctx.rotate(-t * 0.000036 + 0.9); ctx.scale(-1, 1); ctx.globalAlpha = la * (0.4 - 0.15 * Math.sin(t * 0.0006));
      ctx.drawImage(lightImg, -Ls * 0.55, -Ls * 0.55, Ls * 1.1, Ls * 1.1);
      ctx.restore(); ctx.globalAlpha = 1;

      // 4. the ridge and the sea of mist in front
      ctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(frontImg, 0, FT * H, W, H * (1 - FT));

      // 5. first light: a cool dawn tint and a dimmed sun that lift as the sun climbs
      if (dawn > 0.002){
        ctx.globalCompositeOperation = 'multiply';
        ctx.fillStyle = `rgba(196,176,206,${(0.5 * dawn).toFixed(3)})`; ctx.fillRect(0, (HZ - 0.004) * H, W, H);
      }

      // 6. the glare: warm light that spills over the ridge and across the mist, like a real lens sees it
      ctx.globalCompositeOperation = 'lighter';
      g = ctx.createRadialGradient(sx, sunY, 0, sx, sunY, W * 0.42 * breathe);
      g.addColorStop(0, `rgba(255,214,150,${(0.18 * lit).toFixed(3)})`); g.addColorStop(0.3, `rgba(255,170,90,${(0.08 * lit).toFixed(3)})`); g.addColorStop(1, 'rgba(255,150,80,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      // a light path on the mist, under the sun
      g = ctx.createRadialGradient(sx, hz + W * 0.08, 0, sx, hz + W * 0.08, W * 0.22);
      g.addColorStop(0, `rgba(255,214,150,${(0.22 * lit).toFixed(3)})`); g.addColorStop(1, 'rgba(255,214,150,0)');
      ctx.save(); ctx.translate(sx, hz + W * 0.08); ctx.scale(1.6, 0.45); ctx.translate(-sx, -(hz + W * 0.08));
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, hz + W * 0.08, W * 0.22, 0, TAU); ctx.fill(); ctx.restore();
      // 7. no frame: the picture has no edges at all. The outer sky is first washed to white (its grey-blue tone is what
      //    gives a rectangle away on a big screen), then an oval fade centred on the sun dissolves sky, sides and mist into
      //    the wall, so what is left reads as a glowing silhouette of light, not a photo.
      const cy = hz - H * 0.06;
      const oval = (rx, ry, stops, op) => {
        ctx.save(); ctx.globalCompositeOperation = op;
        ctx.translate(sx, cy); ctx.scale(1, ry / rx);
        const gg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
        stops.forEach(([o, c]) => gg.addColorStop(o, c));
        ctx.fillStyle = gg; ctx.fillRect(-rx * 1.2, -rx * 1.2, rx * 2.4, rx * 2.4); ctx.restore();
      };
      oval(W * 0.5, H * 0.66, [[0, 'rgba(255,255,255,0)'], [0.42, 'rgba(255,255,255,0)'], [0.78, 'rgba(255,255,255,.55)'], [1, '#fff']], 'source-over');
      oval(W * 0.5, H * 0.66, [[0, '#000'], [0.4, '#000'], [0.62, 'rgba(0,0,0,.72)'], [0.82, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']], 'destination-in');
      // the mist dissolves downward too, so the bottom never shows a straight edge
      ctx.globalCompositeOperation = 'destination-in';
      const m = ctx.createLinearGradient(0, 0, 0, H), h0 = hz / H;      // must cover the whole canvas: destination-in clears whatever it doesn't cover
      m.addColorStop(0, '#000'); m.addColorStop(h0, '#000'); m.addColorStop(h0 + (1 - h0) * 0.55, 'rgba(0,0,0,.55)'); m.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = m; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
    }
    function loop(t){
      if (!visible){ raf = 0; last = 0; return; }
      const dt = last ? Math.min(64, t - last) : 16; last = t;
      p += (target - p) * (1 - Math.exp(-dt / 520));      // a calm glide, so the sunrise never jumps
      shown = Math.min(1, shown + 0.03); draw(t); raf = requestAnimationFrame(loop);
    }

    const show = idx => {
      cur = idx;
      steps.forEach((li, k) => { li.classList.toggle('on', k === idx); li.classList.toggle('past', k < idx); });
      dots.forEach((d, k) => { d.classList.toggle('on', k === idx); d.classList.toggle('past', k < idx); });
    };
    const stage = () => sec.querySelector(':scope > .wrap');
    const range = () => sec.offsetHeight - stage().offsetHeight - 32;
    const scrollStep = () => {
      if (still || !sec.offsetParent) return;
      const r = sec.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      target = Math.min(1, Math.max(0, (72 - r.top) / range()));
      show(Math.min(n - 1, Math.floor(target * n)));
    };

    size();
    if (!still){
      sec.classList.add('js');
      dots.forEach(d => d.addEventListener('click', () => {
        scrollTo({ top: sec.getBoundingClientRect().top + scrollY - 72 + range() * (+d.dataset.i + 0.5) / n, behavior: 'smooth' });
      }));
      let sraf = 0;
      addEventListener('scroll', () => { if (!sraf) sraf = requestAnimationFrame(() => { sraf = 0; scrollStep(); }); }, { passive: true });
    } else { sec.classList.add('still'); show(n - 1); }
    [bgImg, dawnImg, frontImg, lightImg].forEach(im => im.addEventListener('load', () => { size(); draw(0); }));
    addEventListener('resize', () => { size(); scrollStep(); draw(0); });
    new IntersectionObserver(es => es.forEach(en => {
      visible = en.isIntersecting;
      if (visible && !still && !raf){ size(); raf = requestAnimationFrame(loop); }
    }), { rootMargin: '100px' }).observe(box);
    const prevR = window.apricusRefresh;
    window.apricusRefresh = () => { size(); scrollStep(); draw(0); if (prevR) prevR(); };
    scrollStep(); draw(0);
  });

  /* About logo: the text tells what each part of the logo means, one chapter at a time, and the logo beside it
     is drawn while you scroll. f counts chapters: 0 when the first chapter's top reaches the reading line, 1 for the
     second, and so on. Sun (sunlight) -> mountains (hardships) -> laurel (learning) -> circle (family) -> the name.
     A damped follower keeps the drawing smooth however fast you scroll. Reduced motion or no JS: the logo is whole. */
  document.querySelectorAll('.about2').forEach(sec => {
    const svg = sec.querySelector('.ae'); if (!svg) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const chs = [...sec.querySelectorAll('.ab-ch')];
    const rayMask = svg.querySelector('.ae-raymask'), mtn = svg.querySelector('.ae-mtn'), word = svg.querySelector('.ae-word');
    const laurel = [...svg.querySelectorAll('.ae-lm')], ring = [...svg.querySelectorAll('.ae-rm')];
    sec.classList.add('js');
    // lines are drawn by sliding a dash the length of the whole path; lengths are measured, not assumed
    [...laurel, ...ring].forEach(p => { p._L = p.getTotalLength() || 1; p.style.strokeDasharray = `${p._L} ${p._L}`; });
    const drawLine = (p, t) => { p.style.strokeDashoffset = (p._L * (1 - t)).toFixed(2); p.style.visibility = t > 0.002 ? 'visible' : 'hidden'; };
    const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ease = x => 1 - Math.pow(1 - cl(x), 3), seg = (v, a, b) => cl((v - a) / (b - a));
    let f = -1, target = -1, raf = 0, last = 0;
    const measure = () => {
      const line = innerHeight * (innerWidth < 901 ? 0.72 : 0.5);
      const t0 = chs[0].getBoundingClientRect().top, tn = chs[chs.length - 1].getBoundingClientRect().top;
      target = (line - t0) / (((tn - t0) / (chs.length - 1)) || 1);
    };
    const apply = () => {
      rayMask.setAttribute('r', (110 + 150 * ease(seg(f, -0.3, 0.75))).toFixed(1));          // the sun's rays: sunlight
      rayMask.style.visibility = f > -0.3 ? 'visible' : 'hidden';
      const m = ease(seg(f, 0.75, 1.5)); mtn.style.transform = `translateY(${((1 - m) * 300).toFixed(1)}px)`;   // the mountain: hardships
      const l = seg(f, 1.7, 2.65); laurel.forEach(p => drawLine(p, l));                        // the laurel: learning
      const r = ease(seg(f, 2.75, 3.5)); ring.forEach(p => drawLine(p, r));                    // the circle: family
      const w = ease(seg(f, 3.55, 4.05)); word.style.opacity = w.toFixed(3); word.style.transform = `translateY(${((1 - w) * 24).toFixed(1)}px)`;
      const k = Math.max(0, Math.min(chs.length - 1, Math.floor(f + 0.35)));
      chs.forEach((c, j) => c.classList.toggle('on', j === k));
    };
    const tick = now => {
      const dt = last ? Math.min(64, now - last) : 16; last = now;
      f += (target - f) * (1 - Math.exp(-dt / 220));
      apply();
      if (Math.abs(target - f) > 0.001) raf = requestAnimationFrame(tick); else { f = target; apply(); raf = 0; last = 0; }
    };
    const wake = () => { measure(); if (!raf) raf = requestAnimationFrame(tick); };
    addEventListener('scroll', wake, { passive: true }); addEventListener('resize', wake);
    measure(); f = target; apply();
    const prev = window.apricusRefresh; window.apricusRefresh = () => { wake(); if (prev) prev(); };
  });

  /* Mountain chain: centre the chosen programme's summit; the picker calls apricusPeak(index) */
  const chains = [...document.querySelectorAll('[data-chain]')];
  const centre = (wrap, i, instant) => {
    if (!wrap.offsetParent) return;
    const peaks = JSON.parse(wrap.dataset.peaks), p = peaks[i] || peaks[0];
    const strip = wrap.querySelector('.chain'), img = strip.querySelector('img');
    if (!img.offsetWidth) return;
    strip.style.transition = instant ? 'none' : '';
    strip.style.setProperty('--ov', `${img.offsetWidth * 0.05}px`);
    strip.style.setProperty('--cx', `${wrap.offsetWidth / 2 - p.x * img.offsetWidth}px`);
    wrap.style.setProperty('--py', p.y);
    wrap.dataset.peak = i;
    if (instant) { void strip.offsetWidth; strip.style.transition = ''; }
  };
  chains.forEach(w => {
    w.querySelectorAll('img').forEach(im => im.addEventListener('load', () => centre(w, +w.dataset.peak, true)));
    centre(w, +w.dataset.peak, true);
  });
  addEventListener('resize', () => chains.forEach(w => centre(w, +w.dataset.peak, true)));
  window.apricusPeak = (i, label, scope) => chains.forEach(w => {
    if (!scope || !scope.contains(w)) return;
    fol.delete(w); w.querySelector('.summit').style.transition = '';
    centre(w, i);
    if (label) w.querySelector('.summit b').textContent = label;
    const pin = w.querySelector('.summit');
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) { pin.classList.remove('drop'); void pin.offsetWidth; pin.classList.add('drop'); }
  });
  // the chain also glides with the scroll: as the list passes, it travels smoothly from summit to summit.
  // A damped follower moves the chain and the pin together, so fast or jerky scrolling still reads as one smooth glide.
  const fol = new Map();
  const follow = (wrap, x, y, w) => {
    let st = fol.get(wrap);
    if (!st) { st = { x, y, tx: x, ty: y, raf: 0, last: 0 }; fol.set(wrap, st); }
    st.tx = x; st.ty = y; st.w = w;
    if (st.raf) return;
    const strip = wrap.querySelector('.chain');
    const tick = now => {
      const dt = st.last ? Math.min(64, now - st.last) : 16; st.last = now;
      const k = 1 - Math.exp(-dt / 140);
      st.x += (st.tx - st.x) * k; st.y += (st.ty - st.y) * k;
      strip.style.setProperty('--cx', `${wrap.offsetWidth / 2 - st.x * st.w}px`);
      wrap.style.setProperty('--py', st.y.toFixed(4));
      if (Math.abs(st.tx - st.x) * st.w > 0.3 || Math.abs(st.ty - st.y) > 0.0005) st.raf = requestAnimationFrame(tick);
      else { st.raf = 0; st.last = 0; }
    };
    st.raf = requestAnimationFrame(tick);
  };
  const glide = () => document.querySelectorAll('.picker').forEach(pk => {
    const wrap = pk.querySelector('[data-chain]'), rows = pk.querySelector('.rows');
    if (!wrap || !rows || !wrap.offsetParent || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (document.querySelector('.pdlg[open]')) return;
    const r = rows.getBoundingClientRect(), list = [...rows.children], n = list.length;
    if (r.bottom < 0 || r.top > innerHeight) return;
    const anchor = innerHeight * (innerWidth < 821 ? 0.62 : 0.5);
    const f = Math.min(n - 1, Math.max(0, (anchor - r.top) / r.height * n - 0.5));
    const peaks = JSON.parse(wrap.dataset.peaks), last = Math.min(n, peaks.length) - 1;
    if (!r.height || last < 0) return;
    const i0 = Math.min(last, Math.floor(f)), i1 = Math.min(last, i0 + 1), t0 = Math.min(1, f - i0);
    const t = t0 * t0 * (3 - 2 * t0);          // ease: the pin rests on each summit, then travels to the next
    const strip = wrap.querySelector('.chain'), img = strip.querySelector('img');
    if (!img.offsetWidth) return;
    const x = peaks[i0].x + (peaks[i1].x - peaks[i0].x) * t, y = peaks[i0].y + (peaks[i1].y - peaks[i0].y) * t;
    strip.style.transition = 'none'; wrap.querySelector('.summit').style.transition = 'none';
    follow(wrap, x, y, img.offsetWidth);
    const idx = Math.round(f);
    if (+wrap.dataset.peak !== idx) {
      wrap.dataset.peak = idx;
      list.forEach((el, k) => el.setAttribute('aria-pressed', k === idx));
      wrap.querySelector('.summit b').textContent = list[idx].dataset.code;
    }
  });
  let gr = 0;
  addEventListener('scroll', () => { if (!gr) gr = requestAnimationFrame(() => { gr = 0; glide(); }); }, { passive: true });
  const prevRefresh = window.apricusRefresh;
  window.apricusRefresh = () => { chains.forEach(w => centre(w, +w.dataset.peak, true)); glide(); if (prevRefresh) prevRefresh(); };


  /* About timeline: pin the section and show one year at a time while scrolling */
  const tls = [...document.querySelectorAll('.tl')];
  if (tls.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    tls.forEach(tl => tl.classList.add('scrolly'));
    const show = (tl, idx) => {
      tl.querySelectorAll('.tl-card').forEach((c, i) => { c.classList.toggle('on', i === idx); c.classList.toggle('past', i < idx); });
      tl.querySelectorAll('.tl-years button').forEach((b, i) => b.classList.toggle('on', i === idx));
    };
    const step = () => tls.forEach(tl => {
      if (!tl.offsetParent) return;
      const n = tl.querySelectorAll('.tl-card').length;
      const range = tl.offsetHeight - tl.querySelector('.tl-stick').offsetHeight;
      const p = Math.min(0.999, Math.max(0, -tl.getBoundingClientRect().top / range));
      show(tl, Math.floor(p * n));
    });
    tls.forEach(tl => tl.querySelectorAll('.tl-years button').forEach(b => b.addEventListener('click', () => {
      const n = tl.querySelectorAll('.tl-card').length;
      const range = tl.offsetHeight - tl.querySelector('.tl-stick').offsetHeight;
      const top = tl.getBoundingClientRect().top + scrollY;
      scrollTo({ top: top + range * (+b.dataset.i + 0.5) / n, behavior: 'smooth' });
    })));
    addEventListener('scroll', step, { passive: true });
    const prevTl = window.apricusRefresh;
    window.apricusRefresh = () => { step(); if (prevTl) prevTl(); };
    step();
  }


  /* The journey: scroll moves the sun through the mountains and into the night sky, one step per scroll stop */
  const journeys = [...document.querySelectorAll('.journey')];
  if (journeys.length && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    // sky keyframes: progress, top colour, horizon colour, mountain brightness
    const K = [[0, '#0B1328', '#2A2D4E', .35], [.14, '#22345F', '#D98A6A', .7], [.29, '#3E6FB4', '#F2C89C', .95], [.43, '#2F6DBE', '#A8CCEE', 1],
               [.57, '#4A5E7A', '#9FA9B4', .78], [.71, '#3D5A8C', '#F6C38A', .95], [.8, '#2A2553', '#F0782F', .62], [.9, '#0A1020', '#1A2140', .34], [1, '#04070E', '#0B1222', .26]];
    const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const mix = (a, b, t) => 'rgb(' + hex(a).map((v, i) => Math.round(v + (hex(b)[i] - v) * t)).join(',') + ')';
    const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const paint = (j, p) => {
      let i = 0; while (i < K.length - 2 && p > K[i + 1][0]) i++;
      const [p0, t0, b0, m0] = K[i], [p1, t1, b1, m1] = K[i + 1], t = Math.min(1, Math.max(0, (p - p0) / (p1 - p0)));
      const st = j.querySelector('.j-stage'), W = st.clientWidth, H = st.clientHeight, M = j.querySelector('.j-mtn').offsetHeight;
      const sunT = (p - 0.05) / 0.78, narrow = W < 821, horizon = H - M * 0.5, peak = narrow ? Math.min(horizon - 60, j.querySelector('.acts').getBoundingClientRect().bottom - st.getBoundingClientRect().top + 70) : H * 0.3;
      const x = W * (narrow ? 0.12 + 0.76 * sunT : 0.42 + 0.5 * sunT);
      const y = sunT <= 0 || sunT >= 1 ? H + 200 : horizon + 40 - Math.sin(Math.PI * sunT) * (horizon + 40 - peak);
      j.style.cssText += `;--sky-t:${mix(t0, t1, t)};--sky-b:${mix(b0, b1, t)};--mtn:${(m0 + (m1 - m0) * t).toFixed(3)};--mtn-s:${(0.6 + 0.4 * (m0 + (m1 - m0) * t)).toFixed(3)}` +
        `;--stars:${Math.max(0.55 * (1 - ss(0.02, 0.13, p)), ss(0.8, 0.93, p)).toFixed(3)};--sx:${x.toFixed(1)}px;--sy:${y.toFixed(1)}px;--warm:${(1 - Math.sin(Math.PI * Math.min(1, Math.max(0, sunT)))).toFixed(3)}`;
    };
    const show = (j, idx) => {
      j.querySelectorAll('.j-steps li').forEach((li, k) => { li.classList.toggle('on', k === idx); li.classList.toggle('past', k < idx); });
      j.querySelectorAll('.j-dots button').forEach((d, k) => { d.classList.toggle('on', k === idx); d.classList.toggle('past', k < idx); });
    };
    const range = j => j.offsetHeight - j.querySelector('.j-stage').offsetHeight - 32;
    const jstep = () => journeys.forEach(j => {
      if (!j.offsetParent) return;
      const r = j.getBoundingClientRect();
      if (r.bottom < -200 || r.top > innerHeight + 200) return;
      const n = j.querySelectorAll('.j-steps li').length, p = Math.min(1, Math.max(0, (72 - r.top) / range(j)));
      paint(j, p); show(j, Math.min(n - 1, Math.floor(p * n)));
    });
    journeys.forEach(j => {
      j.classList.add('js');
      j.querySelectorAll('.j-dots button').forEach(d => d.addEventListener('click', () => {
        const n = j.querySelectorAll('.j-steps li').length;
        scrollTo({ top: j.getBoundingClientRect().top + scrollY - 72 + range(j) * (+d.dataset.i + 0.5) / n, behavior: 'smooth' });
      }));
    });
    let raf = 0;
    addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; jstep(); }); }, { passive: true });
    addEventListener('resize', jstep);
    const prevJ = window.apricusRefresh;
    window.apricusRefresh = () => { jstep(); if (prevJ) prevJ(); };
    jstep();
  }


  /* FAQ topics: one group of questions at a time */
  document.querySelectorAll('.faq-one').forEach(box => {
    const tabs = [...box.querySelectorAll('.faq-tabs button')], groups = [...box.querySelectorAll('.faq-group')];
    if (!tabs.length) return;
    box.classList.add('js');
    const pick = i => { tabs.forEach((t, k) => t.classList.toggle('on', k === i)); groups.forEach((g, k) => g.classList.toggle('on', k === i)); };
    tabs.forEach((t, i) => t.addEventListener('click', () => pick(i)));
    pick(0);
  });

  /* One-page nav: highlight the section you are reading */
  const navLinks = [...document.querySelectorAll('.top .nav a, .top .menu a')];
  const target = a => (a.getAttribute('href') || '').split(/[#/]/).pop();
  const spy = () => {
    const ids = [...new Set(navLinks.map(target))];
    let cur = '';
    ids.forEach(id => document.querySelectorAll(`section[id="${id}"], section[id^="${id}--"]`).forEach(sec => {
      if (sec.offsetParent && sec.getBoundingClientRect().top < innerHeight * 0.4) cur = id;
    }));
    navLinks.forEach(a => target(a) === cur ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  };
  if (navLinks.length && document.querySelector('section#programmes, section[id^="programmes--"]')) {
    addEventListener('scroll', spy, { passive: true });
    const prevS = window.apricusRefresh;
    window.apricusRefresh = () => { spy(); if (prevS) prevS(); };
    spy();
  }

  /* Mobile menu: close after choosing a link */
  // FAQ: one answer open at a time (the name attribute does this natively; this covers older browsers)
  document.querySelectorAll('details.qa').forEach(d => d.addEventListener('toggle', () => {
    if (!d.open) return;
    d.closest('.qa-grid').querySelectorAll('details.qa[open]').forEach(o => { if (o !== d) o.open = false; });
  }));
  document.querySelectorAll('.menu nav a').forEach(a => a.addEventListener('click', () => a.closest('details').removeAttribute('open')));
}
