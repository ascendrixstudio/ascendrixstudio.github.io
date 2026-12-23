(function () {
  var top = document.querySelector('.top'), burger = document.querySelector('.burger');
  function bar() { top.classList.toggle('solid', scrollY > 40); }
  bar(); addEventListener('scroll', bar, { passive: true });
  function menu(on) { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  document.getElementById('menu').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); if (document.activeElement.closest('.has')) document.activeElement.blur(); } });
  addEventListener('resize', function () { if (innerWidth > 940) menu(false); });

  /* videos: load near the screen, play only while visible */
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  var loops = [].slice.call(document.querySelectorAll('video.loop')), stopped = false;
  function run(v) {
    if (stopped || calm) return;
    if (!v.src) v.src = v.dataset.src;
    v.muted = true; var p = v.play(); if (p) p.catch(function () {});
  }
  if (calm || !('IntersectionObserver' in window)) loops.forEach(function (v) { v.removeAttribute('data-now'); });
  else {
    var eye = new IntersectionObserver(function (l) {
      l.forEach(function (x) { x.target.seen = x.isIntersecting; if (x.isIntersecting) run(x.target); else x.target.pause(); });
    }, { rootMargin: '120px' });
    loops.forEach(function (v) { eye.observe(v); });
  }
  var pause = document.querySelector('.pause');
  if (pause) {
    if (calm) pause.hidden = true;
    pause.addEventListener('click', function () {
      stopped = !stopped; pause.setAttribute('aria-pressed', stopped);
      pause.setAttribute('aria-label', stopped ? 'Play background video' : 'Pause background video');
      loops.forEach(function (v) { if (stopped) v.pause(); else if (v.seen) run(v); });
    });
  }

  /* services: the screen shows the service being pointed at */
  var rows = [].slice.call(document.querySelectorAll('.offer .list a')), screens = [].slice.call(document.querySelectorAll('.screen>div'));
  rows.forEach(function (r, i) {
    var on = function () { rows.forEach(function (o, k) { o.classList.toggle('on', k === i); screens[k].classList.toggle('on', k === i); }); };
    r.addEventListener('mouseenter', on); r.addEventListener('focus', on);
  });

  /* main games: one at a time */
  var tabs = [].slice.call(document.querySelectorAll('.names button'));
  tabs.forEach(function (t, i) {
    var pick = function (n) { tabs.forEach(function (o, k) { var y = k === n; o.setAttribute('aria-selected', y); o.tabIndex = y ? 0 : -1; document.getElementById('p' + k).hidden = !y; }); };
    t.addEventListener('click', function () { pick(i); });
    t.addEventListener('keydown', function (e) {
      var d = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (d) { e.preventDefault(); var n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus(); }
    });
  });

  /* game filter */
  var filters = [].slice.call(document.querySelectorAll('.filters button'));
  filters.forEach(function (b) {
    b.addEventListener('click', function () {
      filters.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      [].forEach.call(document.querySelectorAll('.grid .tile'), function (t) { t.hidden = b.dataset.f !== 'all' && t.dataset.g !== b.dataset.f; });
    });
  });

  /* contact form: writes an email in the visitor's own mail app */
  var form = document.getElementById('ask');
  if (form) {
    var want = new URLSearchParams(location.search).get('about');
    if (want && form.About.querySelector('option[value="' + CSS.escape(want) + '"]')) form.About.value = want;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var kind = form.About.value, label = form.About.options[form.About.selectedIndex].text;
      var subject = kind === 'data' ? 'Data Deletion Request' : label + ' (' + form.Name.value + ')';
      var body = form.Message.value + '\n\n' + form.Name.value + '\n' + form.Email.value;
      location.href = form.getAttribute('action') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    });
  }
})();
