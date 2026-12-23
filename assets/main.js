(function () {
  var top = document.querySelector('.top');
  function bar() { top.classList.toggle('solid', scrollY > 40); }
  bar(); addEventListener('scroll', bar, { passive: true });

  var show = document.querySelector('.show');
  if (!show) return;
  var slides = [].slice.call(show.querySelectorAll('.slide')), picks = [].slice.call(show.querySelectorAll('.picks button'));
  var now = 0, held = 0, last = 0, HOLD = 6000, over = false, touched = false;
  var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function go(i) {
    now = (i + slides.length) % slides.length; held = 0;
    slides.forEach(function (s, k) { s.classList.toggle('on', k === now); });
    picks.forEach(function (b, k) { b.setAttribute('aria-pressed', k === now); b.lastChild.style.transform = 'scaleX(0)'; });
  }
  picks.forEach(function (b, i) { b.addEventListener('click', function () { touched = true; go(i); }); });
  // auto-advance stops while someone is reading, and for good once they choose
  show.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) over = true; });
  show.addEventListener('focusout', function () { over = false; });
  var say = show.querySelectorAll('.say');
  [].forEach.call(say, function (s) { s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') over = true; }); s.addEventListener('pointerleave', function () { over = false; }); });
  var x0 = null;
  show.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
  show.addEventListener('touchend', function (e) {
    var d = e.changedTouches[0].clientX - x0;
    if (Math.abs(d) > 50) { touched = true; go(now + (d < 0 ? 1 : -1)); }
  });
  function tick(t) {
    var dt = Math.min(100, t - last); last = t;
    if (touched || calm) { picks[now].lastChild.style.transform = 'scaleX(1)'; }
    else {
      if (!over && scrollY < innerHeight * 0.6) held += dt;
      picks[now].lastChild.style.transform = 'scaleX(' + Math.min(1, held / HOLD) + ')';
      if (held >= HOLD) go(now + 1);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
