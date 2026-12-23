(function () {
  var top = document.querySelector('.top'), burger = document.querySelector('.burger');
  function bar() { top.classList.toggle('solid', scrollY > 40); }
  bar(); addEventListener('scroll', bar, { passive: true });
  function menu(on) { top.classList.toggle('open', on); burger.setAttribute('aria-expanded', on); document.body.style.overflow = on ? 'hidden' : ''; }
  burger.addEventListener('click', function () { menu(!top.classList.contains('open')); });
  document.getElementById('menu').addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
  addEventListener('keydown', function (e) { if (e.key === 'Escape') { menu(false); if (document.activeElement.closest('.has')) document.activeElement.blur(); } });
  addEventListener('resize', function () { if (innerWidth > 940) menu(false); });

  /* opening reel */
  var hero = document.querySelector('.hero');
  if (hero) {
    var pics = [].slice.call(hero.querySelectorAll('.reel img')), picks = [].slice.call(hero.querySelectorAll('.picks button')), now = hero.querySelector('.now');
    var at = 0, held = 0, last = 0, HOLD = 6000, chosen = false, calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var go = function (i) {
      at = (i + pics.length) % pics.length; held = 0;
      pics.forEach(function (p, k) { p.classList.toggle('on', k === at); });
      picks.forEach(function (b, k) { b.setAttribute('aria-pressed', k === at); b.lastChild.style.transform = 'scaleX(0)'; });
      now.href = picks[at].dataset.href; now.querySelector('b').textContent = picks[at].dataset.name;
    };
    picks.forEach(function (b, i) { b.addEventListener('click', function () { chosen = true; go(i); }); });
    var tick = function (t) {
      var dt = Math.min(100, t - last); last = t;
      if (!chosen && !calm && scrollY < innerHeight * 0.6 && !now.matches(':hover,:focus-visible')) held += dt;
      picks[at].lastChild.style.transform = 'scaleX(' + (chosen || calm ? 1 : Math.min(1, held / HOLD)) + ')';
      if (held >= HOLD) go(at + 1);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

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
