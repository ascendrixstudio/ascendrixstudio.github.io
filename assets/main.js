(function () {
  var top = document.querySelector('.top'), burger = document.querySelector('.burger');
  function bar() { top.classList.toggle('solid', scrollY > 40); }
  bar(); addEventListener('scroll', bar, { passive: true });
  function menu(on) { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  document.getElementById('menu').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); if (document.activeElement.closest('.has')) document.activeElement.blur(); } });
  addEventListener('resize', function () { if (innerWidth > 940) menu(false); });

  var all = function (q, r) { return [].slice.call((r || document).querySelectorAll(q)); };
  var root = document.documentElement, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var saver = navigator.connection && navigator.connection.saveData, stopped = false;

  /* videos: load near the screen, play only while visible and in the active slide */
  var loops = all('video.loop');
  function sync() {
    loops.forEach(function (v) {
      var box = v.closest('.slide,.screen>div');
      if (v.seen && !stopped && !calm && !saver && (!box || box.classList.contains('on'))) {
        if (!v.src) v.src = v.dataset.src;
        v.muted = true; var p = v.play(); if (p) p.catch(function () {});
      } else if (!v.paused) v.pause();
    });
  }
  if ('IntersectionObserver' in window) {
    var eye = new IntersectionObserver(function (l) { l.forEach(function (x) { x.target.seen = x.isIntersecting; }); sync(); }, { rootMargin: '120px' });
    loops.forEach(function (v) { eye.observe(v); });
  }

  function swipe(el, fn) {
    var x = 0, y = 0;
    el.addEventListener('touchstart', function (e) { x = e.touches[0].clientX; y = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', function (e) { var dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) fn(dx < 0 ? 1 : -1); }, { passive: true });
  }

  /* opening slides */
  var lead = document.querySelector('.stage');
  if (lead) {
    var slides = all('.slide', lead), bars = all('.bars button', lead), at = 0, held = 0, last = 0, HOLD = 7000;
    var go = function (n) {
      n = (n + slides.length) % slides.length; if (n === at) return;
      slides.forEach(function (s) { s.classList.remove('was'); });
      slides[at].classList.add('was'); at = n; held = 0;
      slides.forEach(function (s, k) { s.classList.toggle('on', k === n); s.inert = k !== n; });
      bars.forEach(function (b, k) { if (k === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); b.firstChild.style.transform = 'scaleX(0)'; });
      sync();
    };
    bars.forEach(function (b, k) { b.addEventListener('click', function () { go(k); }); });
    lead.querySelector('.prev').addEventListener('click', function () { go(at - 1); });
    lead.querySelector('.nextb').addEventListener('click', function () { go(at + 1); });
    swipe(lead, function (d) { go(at + d); });
    var pause = lead.querySelector('.pause');
    if (calm) { pause.hidden = true; bars[0].firstChild.style.transform = 'none'; }
    pause.addEventListener('click', function () {
      stopped = !stopped; pause.setAttribute('aria-pressed', stopped); root.classList.toggle('still', stopped);
      pause.setAttribute('aria-label', stopped ? 'Play slides and videos' : 'Pause slides and videos'); sync();
    });
    var tick = function (t) {
      var dt = Math.min(100, t - last); last = t;
      if (!stopped && scrollY < innerHeight * 0.6 && !lead.querySelector('.slide.on a:focus-visible')) held += dt;
      bars[at].firstChild.style.transform = 'scaleX(' + Math.min(1, held / HOLD) + ')';
      if (held >= HOLD) go(at + 1);
      requestAnimationFrame(tick);
    };
    if (!calm) requestAnimationFrame(tick);
  }

  /* services: the screen shows the service being pointed at */
  var rows = all('.offer .list a'), screens = all('.screen>div');
  rows.forEach(function (r, i) {
    var on = function () { rows.forEach(function (o, k) { o.classList.toggle('on', k === i); screens[k].classList.toggle('on', k === i); }); sync(); };
    r.addEventListener('mouseenter', on); r.addEventListener('focus', on);
  });

  /* main games slider */
  var slider = document.querySelector('.slider');
  if (slider) {
    var track = slider.querySelector('.track'), cards = all('.card', track), names = all('.names button', slider), now = 0, free = true, near = false;
    var mark = function (n) {
      now = n;
      cards.forEach(function (c, k) { c.classList.toggle('on', k === n); });
      names.forEach(function (b, k) { if (k === n) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
      var strip = names[n].parentNode; if (strip.scrollWidth > strip.clientWidth) strip.scrollTo({ left: names[n].offsetLeft - 20, behavior: 'smooth' });
    };
    var slide = function (n) {
      n = (n + cards.length) % cards.length; mark(n);
      track.scrollTo({ left: cards[n].offsetLeft - (track.clientWidth - cards[n].offsetWidth) / 2, behavior: calm ? 'auto' : 'smooth' });
    };
    var wait;
    track.addEventListener('scroll', function () {
      clearTimeout(wait); wait = setTimeout(function () {
        var mid = track.scrollLeft + track.clientWidth / 2, best = 0;
        cards.forEach(function (c, k) { if (Math.abs(c.offsetLeft + c.offsetWidth / 2 - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = k; });
        if (best !== now) mark(best);
      }, 140);
    }, { passive: true });
    var own = function (fn) { return function () { free = false; fn(); }; };
    names.forEach(function (b, k) { b.addEventListener('click', own(function () { slide(k); })); });
    slider.querySelector('.prev').addEventListener('click', own(function () { slide(now - 1); }));
    slider.querySelector('.nextb').addEventListener('click', own(function () { slide(now + 1); }));
    ['pointerdown', 'wheel', 'touchstart', 'keydown'].forEach(function (k) { track.addEventListener(k, function (e) { if (k !== 'wheel' || Math.abs(e.deltaX) > Math.abs(e.deltaY)) free = false; }, { passive: true }); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (l) { near = l[0].isIntersecting; }, { threshold: 0.5 }).observe(track);
    if (!calm) setInterval(function () { if (free && near && !stopped && !document.hidden && !slider.matches(':hover,:focus-within')) slide(now + 1); }, 5500);
  }

  /* headlines rise word by word, pictures open, numbers count */
  if (root.classList.contains('anim') && 'IntersectionObserver' in window) {
    all('main h1, main h2').forEach(function (h) {
      if (h.closest('.legal') || h.children.length) return;
      var n = 0; h.classList.add('words');
      h.innerHTML = h.textContent.trim().split(/\s+/).map(function (w) { var s = document.createElement('i'); s.textContent = w; s.style.setProperty('--n', n++); return '<span>' + s.outerHTML + '</span>'; }).join(' ');
    });
    all('.svlist,.offer .list,.four,.steps,.does,.who4,.grid,.faq,.plist,.feats,.facts4 dl,.rows,.strip dl').forEach(function (g) { all(':scope>*', g).forEach(function (c, k) { c.classList.add('rise'); c.style.setProperty('--n', Math.min(k, 6)); }); });
    all('.ptop p,.ptop .btns,.ptop .filters,.intro p,.stick p,.stick .btn,.headrow .btn,.svrow p,.svrow ul,.svrow .btn,.long p,.band .wrap>p,.band .wrap>.btns,.cta p,.cta .btns,.open,.title p,.title .btn,#ask>*,.side>*,.names,.track').forEach(function (c) { c.classList.add('rise'); });
    all('.svrow .pic,.screen,.clip,.pair img,.case>img').forEach(function (c) { c.classList.add('open-up'); });
    var see = new IntersectionObserver(function (l) {
      l.forEach(function (x) {
        if (!x.isIntersecting) return;
        see.unobserve(x.target); x.target.classList.add('in');
        var d = x.target.querySelector('.facts4 dd'), to = d && +d.textContent;
        if (to) { var t0 = performance.now(), from = to > 1000 ? to - 25 : 0; (function f(t) { var p = Math.min(1, Math.max(0, (t - t0) / 1300)); d.textContent = Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); })(t0); }
      });
    }, { rootMargin: '0px 0px -9% 0px' });
    all('.words,.rise,.open-up').forEach(function (c) { if (!c.closest('.slide')) see.observe(c); });
    /* first slide enters once the page is ready */
    if (lead) { slides[0].classList.remove('on'); void lead.offsetWidth; requestAnimationFrame(function () { slides[0].classList.add('on'); sync(); }); }
  }
  window.ready = true;

  /* email links: many computers have no mail app, so offer every way to write */
  var pop;
  function write(to, subject, body) {
    if (!pop) {
      pop = document.createElement('dialog'); pop.className = 'mailbox'; pop.setAttribute('aria-labelledby', 'mbh');
      pop.innerHTML = '<h2 id="mbh">Email us</h2><p class="addr"></p><div class="ways"><button type="button" class="btn copy">Copy address</button><a class="btn ghost g" target="_blank" rel="noopener">Open Gmail</a><a class="btn ghost o" target="_blank" rel="noopener">Open Outlook</a><a class="btn ghost m" data-direct>Use my email app</a></div><button type="button" class="x" aria-label="Close"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button>';
      document.body.appendChild(pop);
      pop.addEventListener('click', function (e) { if (e.target === pop || e.target.closest('.x')) pop.close(); });
      pop.querySelector('.copy').addEventListener('click', function () {
        var b = this, a = pop.querySelector('.addr'), done = function () { b.textContent = 'Copied'; };
        var pick = function () { var r = document.createRange(); r.selectNodeContents(a); var s = getSelection(); s.removeAllRanges(); s.addRange(r); try { if (document.execCommand('copy')) done(); } catch (x) {} };
        if (navigator.clipboard) navigator.clipboard.writeText(a.textContent).then(done, pick); else pick();
      });
    }
    var q = encodeURIComponent, s = q(subject || ''), t = q(body || '');
    pop.querySelector('.addr').textContent = to; pop.querySelector('.copy').textContent = 'Copy address';
    pop.querySelector('.g').href = 'https://mail.google.com/mail/?view=cm&fs=1&to=' + q(to) + '&su=' + s + '&body=' + t;
    pop.querySelector('.o').href = 'https://outlook.live.com/mail/0/deeplink/compose?to=' + q(to) + '&subject=' + s + '&body=' + t;
    pop.querySelector('.m').href = 'mailto:' + to + '?subject=' + s + '&body=' + t;
    pop.showModal();
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href^="mailto:"]');
    if (!a || a.hasAttribute('data-direct') || !window.HTMLDialogElement) return;
    e.preventDefault();
    var u = a.getAttribute('href').slice(7).split('?'), p = new URLSearchParams(u[1] || '');
    write(decodeURIComponent(u[0]), p.get('subject'), p.get('body'));
  });

  /* game filter */
  var filters = [].slice.call(document.querySelectorAll('.filters button'));
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      [].forEach.call(document.querySelectorAll('.grid .tile'), function (t) { t.hidden = b.dataset.f !== 'all' && t.dataset.g !== b.dataset.f; });
    });
  });

  /* contact form: sent from the page, with other ways to write if that fails */
  var form = document.getElementById('ask');
  if (form) {
    var want = new URLSearchParams(location.search).get('about'), f = form.elements;
    if (want && form.querySelector('option[value="' + CSS.escape(want) + '"]')) f.About.value = want;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var btn = form.querySelector('[type=submit]'), note = form.querySelector('.sent'), kind = f.About.value, about = f.About.options[f.About.selectedIndex].text;
      var subject = kind === 'data' ? 'Data Deletion Request' : about + ' (' + f.Name.value + ')', to = form.dataset.mail;
      btn.disabled = true; btn.textContent = 'Sending'; note.hidden = true;
      var stop = window.AbortController ? new AbortController() : null, timer = setTimeout(function () { if (stop) stop.abort(); }, 20000);
      fetch('https://formsubmit.co/ajax/' + to, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: stop ? stop.signal : undefined,
        body: JSON.stringify({ Name: f.Name.value, email: f.email.value, About: about, Message: f.Message.value, _subject: subject, _template: 'table', _honey: f._honey.value })
      }).then(function (r) { return r.json(); }).then(function (d) {
        if (String(d.success) !== 'true') throw 0;
        note.textContent = 'Message sent. We will reply to ' + f.email.value + '.'; note.className = 'sent ok'; form.reset();
      }).catch(function () {
        note.textContent = 'The message could not be sent from here. Please send it from your own email instead. It is already written for you.'; note.className = 'sent bad';
        write(to, subject, f.Message.value + '\n\n' + f.Name.value + '\n' + f.email.value);
      }).then(function () { clearTimeout(timer); note.hidden = false; btn.disabled = false; btn.textContent = 'Send message'; });
    });
  }
})();
