// The hero: every game hangs on the inside of a cylinder and the visitor stands at its centre.
(function () {
  var room = document.querySelector('.room');
  if (!room) return;
  var ring = room.querySelector('.ring');
  var panels = [].slice.call(ring.children);
  var label = document.querySelector('.facing a');
  var n = panels.length, step = 360 / n;
  var R = 326 / Math.tan(Math.PI / n);
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var angle = 0, target = 0, idle = !still, P = 900, down = null, moved = false, current = -1;

  panels.forEach(function (p, i) {
    p.style.transform = 'rotateY(' + (-i * step) + 'deg) translateZ(' + (-R) + 'px)';
    p.draggable = false;
  });

  function size() {
    P = Math.max(640, Math.min(1500, innerWidth * 0.78));
    room.style.perspective = P + 'px';
    room.style.setProperty('--room-h', Math.round(360 * P / R * 1.42) + 'px');
  }
  function draw() {
    ring.style.transform = 'translateZ(' + P + 'px) rotateY(' + angle + 'deg)';
    var i = ((Math.round(angle / step) % n) + n) % n;
    if (i !== current) {
      current = i;
      label.textContent = panels[i].dataset.title;
      label.href = panels[i].href;
    }
  }
  var last = 0, visible = true;
  function tick(t) {
    var dt = Math.min(50, t - last); last = t;
    if (visible) {
      if (idle) target += dt * 0.0022;
      angle += (target - angle) * (still ? 1 : 0.12);
      draw();
    }
    requestAnimationFrame(tick);
  }
  function go(d) { idle = false; target = (Math.round(target / step) + d) * step; }

  room.addEventListener('pointerdown', function (e) { idle = false; down = { x: e.clientX, a: target }; moved = false; });
  addEventListener('pointermove', function (e) {
    if (!down) return;
    var dx = e.clientX - down.x;
    if (Math.abs(dx) > 6) { moved = true; room.classList.add('drag'); }
    target = down.a + dx / P * 57.3;
  });
  function up() { if (down && moved) target = Math.round(target / step) * step; down = null; room.classList.remove('drag'); }
  addEventListener('pointerup', up);
  addEventListener('pointercancel', up);
  room.addEventListener('click', function (e) { if (moved) { e.preventDefault(); moved = false; } }, true);
  panels.forEach(function (p, i) {
    p.addEventListener('focus', function () {
      if (!p.matches(':focus-visible')) return;
      idle = false;
      var turn = Math.round((target / step - i) / n);
      target = (i + turn * n) * step;
      room.scrollLeft = 0;
    });
  });
  document.querySelector('.prev').addEventListener('click', function () { go(1); });
  document.querySelector('.next').addEventListener('click', function () { go(-1); });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(room);
  addEventListener('resize', size);
  size(); draw(); requestAnimationFrame(tick);
})();
