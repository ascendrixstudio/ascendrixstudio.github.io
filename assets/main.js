(function () {
  var top = document.querySelector('.top');
  function bar() { top.classList.toggle('solid', scrollY > (gate ? gate.offsetHeight - innerHeight : 40)); }

  /* hero */
  var gate = document.querySelector('.gate');
  if (gate) {
    var world = gate.querySelector('.world'), pics = [].slice.call(world.children);
    var shade = gate.querySelector('.shade'), path = gate.querySelector('svg path'), grad = gate.querySelector('linearGradient');
    var intro = gate.querySelector('.intro'), arrive = gate.querySelector('.arrive');
    var h = arrive.querySelector('h2'), line = arrive.querySelector('p'), go = arrive.querySelector('a');
    var calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // the logo outline, in units of its own height, measured from its middle
    var K = [[0, -0.5], [0.4818, 0.2434], [0, 0.5], [-0.4818, 0.2434]];
    var now = 0, mx = 0, my = 0, cx = 0, cy = 0, p = 0, lastKey = '';
    var clamp = function (v) { return Math.max(0, Math.min(1, v)); };
    var ease = function (v) { return v * v * (3 - 2 * v); };
    var mix = function (a, b, t) { return a + (b - a) * t; };

    var show = function (i) {
      pics[now].classList.remove('on');
      now = i; var im = pics[i];
      im.classList.add('on');
      h.textContent = im.dataset.name; line.textContent = im.dataset.line; go.href = im.dataset.href;
    };
    pics.forEach(function (im) { if (im.dataset.src) im.src = im.dataset.src; });
    setInterval(function () { if (p < 0.12 && !document.hidden && !calm) show((now + 1) % pics.length); }, 3800);

    var paint = function () {
      var W = world.clientWidth, H = world.clientHeight, small = W <= 820;
      p = clamp((scrollY - gate.offsetTop) / (gate.offsetHeight - innerHeight));
      cx += (mx - cx) * 0.08; cy += (my - cy) * 0.08;
      var key = [W, H, p.toFixed(4), cx.toFixed(3), cy.toFixed(3)].join();
      requestAnimationFrame(paint);
      if (key === lastKey) return; lastKey = key;

      var t = ease(clamp(p / 0.72));
      var size = small ? Math.min(W * 0.92, H * 0.47) : Math.min(H * 0.8, W * 0.46);
      var x0 = small ? W / 2 : W * 0.735, y0 = small ? H - size / 2 - H * 0.04 : H * 0.525;
      var big = Math.max(W * 3.2, H * 5);
      var s = size * Math.pow(big / size, t);
      var x = mix(x0, W / 2, ease(clamp(t * 1.6))), y = mix(y0, H * 0.42, ease(clamp(t * 1.6)));
      // tilt: the outline leans with the pointer, the world behind it moves the other way
      var k = 1 - t, sx = 1 - Math.abs(cx) * 0.07 * k;
      var pts = K.map(function (q) { return [x + q[0] * s * sx + q[1] * s * cx * 0.05 * k, y + q[1] * s + q[0] * s * cy * 0.07 * k]; });
      world.style.clipPath = t >= 1 ? 'none' : 'polygon(' + pts.map(function (q) { return q[0].toFixed(1) + 'px ' + q[1].toFixed(1) + 'px'; }).join() + ')';

      // the picture always covers the visible part of the outline, with room to drift
      var x1 = Math.max(0, Math.min(pts[3][0], pts[1][0])), x2 = Math.min(W, Math.max(pts[3][0], pts[1][0]));
      var y1 = Math.max(0, pts[0][1]), y2 = Math.min(H, pts[2][1]);
      var w = Math.max(x2 - x1, (y2 - y1) * 16 / 9) * 1.07, ih = w * 9 / 16;
      var ix = (x1 + x2) / 2 - w / 2 - cx * w * 0.022, iy = (y1 + y2) / 2 - ih / 2 - cy * ih * 0.022;
      pics.forEach(function (im) { im.style.width = '1600px'; im.style.transform = 'translate(' + ix.toFixed(1) + 'px,' + iy.toFixed(1) + 'px) scale(' + (w / 1600).toFixed(4) + ')'; });

      path.setAttribute('d', 'M' + pts.map(function (q) { return q[0].toFixed(1) + ' ' + q[1].toFixed(1); }).join('L') + 'Z');
      path.setAttribute('stroke-width', (size * 0.05 * Math.pow(s / size, 0.75)).toFixed(1));
      grad.setAttribute('y1', y - s / 2); grad.setAttribute('y2', y + s / 2);

      var out = clamp(p / 0.2);
      intro.style.opacity = 1 - out; intro.style.transform = 'translateX(' + (-out * 60) + 'px)';
      intro.style.visibility = out >= 1 ? 'hidden' : 'visible';
      var inn = clamp((p - 0.62) / 0.16);
      arrive.style.opacity = inn; arrive.style.visibility = inn > 0 ? 'visible' : 'hidden';
      arrive.style.transform = 'translateY(' + ((1 - inn) * 30) + 'px)';
      shade.style.opacity = inn;
    };
    show(0);
    if (matchMedia('(hover:hover)').matches && !calm) addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; });
    paint();
  }
  bar(); addEventListener('scroll', bar, { passive: true });

  /* game filter */
  var buttons = [].slice.call(document.querySelectorAll('.filters button')), grid = document.querySelector('.grid');
  buttons.forEach(function (b) {
    b.addEventListener('click', function () {
      buttons.forEach(function (o) { o.setAttribute('aria-pressed', o === b); });
      var f = b.dataset.f;
      grid.classList.toggle('some', f !== 'all');
      [].forEach.call(grid.children, function (t) { t.hidden = f !== 'all' && t.dataset.g !== f; });
    });
  });
})();
