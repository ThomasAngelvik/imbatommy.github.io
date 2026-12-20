// A rotating relief Moon and a projected, inclined sponsor orbit.
(() => {
  const scene = document.querySelector('.orbit-scene');
  const canvas = scene.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const sky = document.createElement('canvas');
  const back = sky.getContext('2d');
  const hint = document.querySelector('.orbit-hint');
  const caption = hint.querySelector('span');
  const instruction = caption.textContent;
  const sponsors = [...scene.querySelectorAll('.satellite')];
  if (!ctx || !back || !window.HL || !sponsors.length) return;

  const {cos, sin, PI, sqrt} = Math;
  const tau = PI*2, ink = '#101112';
  const radius = 268, cx = 500, cy = 370;
  const major = 421, minor = 162, angle = -.40;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const startPhase = .23;
  let spin = 0, phase = startPhase, velocity = 0, lastPaint = 0;
  let width, height, logoRadius, drag, hovered, focused;

  // Synthetic relief, expressed as heights on the unit sphere. The first
  // craters match the original engraving. Scatter the rest over both faces.
  let seed = 432;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const craters = [
    [-.26, -.55, .19], [.12, -.26, .10], [.37, -.60, .24], [-.73, -.04, .14],
    [.57, .10, .17], [-.57, -.75, .105], [-.46, -.25, .065], [-.035, -.45, .06],
    [.69, -.49, .08], [.76, -.17, .10], [-.23, .23, .23], [.12, .61, .15], [-.58, .53, .09]
  ];
  for (const c of craters) c.push(sqrt(1 - c[0] ** 2 - c[1] ** 2));
  craters.push([.21,-.16,.20,-sqrt(1-.21**2-.16**2)], [-.29,-.52,.16,-sqrt(1-.29**2-.52**2)]);
  for (let i = 0; i < 350; i++) {
    const angle = tau * random(), y = 2 * random() - 1;
    const w = sqrt(1 - y*y), x = sin(angle)*w, z = cos(angle)*w;
    const r = .018 + random() ** 3 * (i < 45 ? .205 : .077);
    if (craters.every(([a,b,r0,c]) => (x-a)**2 + (y-b)**2 + (z-c)**2 > (r+r0)**2 * .92)) {
      craters.push([x,y,r,z]);
    }
  }

  function elevation(x, y, z, nearby) {
    let h = .005*sin(24*x + 4*cos(3*z))*cos(20*y + 3*z)
          + .003*sin(47*x + 36*y + 17*z)*cos(28*x - 35*y)
          + .002*sin(85*x + 50*z)*cos(85*y + 31*z)
          + .0015*sin(141*x - 78*z)*cos(119*y);
    for (const crater of nearby) {
      const d2 = ((x-crater[0])**2 + (y-crater[1])**2 + (z-crater[3])**2) / crater[2]**2;
      if (d2 > 2.4) continue;
      const rim = (sqrt(d2) - .93) / .185;
      h += crater[2] * (.18*Math.exp(-rim*rim) - .33*Math.exp(-d2*d2*4.3) + .065*Math.exp(-d2*34));
    }
    return h;
  }

  // Cache a loop of heights at each latitude. Rotation only changes which
  // longitudes project onto the visible part of the parallel.
  const tilt = .23, samples = 480;
  function parallel(y) {
    const w = sqrt(1 - y*y);
    const limit = Math.acos(HL.clamp(-Math.tan(tilt)*y/w, -1, 1));
    const steps = Math.max(12, Math.ceil(205*w*limit/PI));
    const heights = new Float32Array(samples + 1);
    const nearby = craters.filter(c => Math.abs(y - c[1]) < c[2]*1.56);
    for (let j = 0; j < samples; j++) {
      const lon = tau*j/samples;
      heights[j] = elevation(w*sin(lon), y, w*cos(lon), nearby);
    }
    heights[samples] = heights[0];
    const points = [];
    for (let j = 0; j <= steps; j++) {
      const lon = (j/steps*2 - 1)*limit, z = w*cos(lon);
      const v = cos(tilt)*y - sin(tilt)*z;
      const depth = sin(tilt)*y + cos(tilt)*z;
      points.push({
        x: w*sin(lon)*radius, y: v*radius, dy: (v*.68 - depth*.82)*radius,
        u: samples*(lon/tau + 1)
      });
    }
    return {heights, points};
  }
  const lines = Array.from({length:79}, (_, i) =>
    parallel(-cos(tilt) + .001 + (1 + cos(tilt) - .002)*i/78));
  const stars = Array.from({length:116}, () =>
    [random()*980+10, random()*700+20, .5+random()**3*1.6, random()*.65+.22]);

  function drawMoon() {
    ctx.save();
    ctx.rotate(.23);
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, tau);
    ctx.fillStyle = ink;
    ctx.fill();
    ctx.clip();
    const light = ctx.createLinearGradient(-radius, -radius, radius, radius);
    light.addColorStop(0, '#fffefd');
    light.addColorStop(.52, '#e7e6df');
    light.addColorStop(.9, '#76797c');
    light.addColorStop(1, '#363840');
    ctx.strokeStyle = light;
    ctx.lineWidth = 2.15;
    ctx.lineJoin = 'round';
    const offset = samples*(spin/tau % 1);
    ctx.beginPath();
    for (const {heights,points} of lines) {
      for (let j = 0; j < points.length; j++) {
        const p = points[j], u = (p.u + samples - offset) % samples, k = Math.floor(u);
        const h = HL.lerp(heights[k], heights[k+1], u-k);
        const x = p.x*(1+h), y = p.y + p.dy*h;
        if (j === 0) ctx.moveTo(x,y);
        else ctx.lineTo(x,y);
      }
    }
    ctx.stroke();
    ctx.restore();
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, tau);
    ctx.strokeStyle = '#c4c4bc';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  function arc(pen, start, end, color, weight) {
    pen.beginPath();
    pen.ellipse(0, 0, major, minor, 0, start, end);
    pen.strokeStyle = color;
    pen.lineWidth = weight;
    pen.stroke();
  }

  // Stars and the far arc stay behind both the Moon and its satellites.
  function drawSky() {
    sky.width = canvas.width;
    sky.height = canvas.height;
    back.setTransform(sky.width/1000, 0, 0, sky.height/740, 0, 0);
    back.fillStyle = '#f5f3ed';
    for (const [x,y,r,alpha] of stars) {
      back.globalAlpha = alpha;
      back.beginPath();
      back.arc(x, y, r, 0, tau);
      back.fill();
    }
    back.globalAlpha = 1;
    back.translate(cx, cy);
    back.rotate(angle);
    arc(back, PI, tau, '#ed765d', 2.25);
  }

  function paint() {
    ctx.setTransform(canvas.width/1000, 0, 0, canvas.height/740, 0, 0);
    ctx.clearRect(0, 0, 1000, 740);
    ctx.translate(cx, cy);
    drawMoon();
    ctx.rotate(angle);
    arc(ctx, 0, PI, ink, 11);
    arc(ctx, 0, PI, '#ff6342', 3.45);
    const degrees = Math.round((spin % tau + tau) % tau * 360 / tau);
    if (canvas.getAttribute('aria-valuenow') !== String(degrees)) {
      canvas.setAttribute('aria-valuenow', degrees);
      canvas.setAttribute('aria-valuetext', degrees + ' degrees');
    }
  }

  function placeSponsors() {
    sponsors.forEach((link, i) => {
      const t = phase + i*tau/sponsors.length;
      const x = major*cos(t), y = minor*sin(t);
      const px = (cx + cos(angle)*x - sin(angle)*y)/1000;
      const py = (cy + sin(angle)*x + cos(angle)*y)/740;
      const scale = 1 + .1*sin(t);
      const overlap = Math.hypot(x,y) < radius + logoRadius*scale + 12;
      link.classList.toggle('behind', sin(t) < 0 && overlap);
      link.style.transform = 'translate3d(' + px*width + 'px,' + py*height
        + 'px,0) translate(-50%,-50%) scale(' + scale + ')';
    });
  }

  function resize() {
    const rect = scene.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width = rect.width;
    height = rect.height;
    logoRadius = sponsors[0].offsetWidth * 500/width;
    const density = HL.clamp(devicePixelRatio, 1.5, 2.5);
    canvas.width = Math.round(width*density);
    canvas.height = Math.round(height*density);
    drawSky();
    paint();
    placeSponsors();
  }

  function tick(dt, now) {
    if (!width || motion.matches || drag || focused === canvas) return false;
    spin += (tau/96 + velocity)*dt;
    velocity *= Math.exp(-4*dt);
    // Keep the link easy to select and the heavier relief drawing at ~30 fps.
    if (!hovered && !focused) {
      phase += tau/32*dt;
      placeSponsors();
    }
    if (now - lastPaint >= 30) {
      paint();
      lastPaint = now;
    }
    return true;
  }

  document.querySelector('.moon-poster').hidden = true;
  sky.className = 'sky';
  sky.setAttribute('aria-hidden', 'true');
  scene.append(sky);
  hint.hidden = false;
  scene.style.setProperty('--diameter', radius/5 + '%');
  scene.hidden = false;
  new ResizeObserver(resize).observe(scene);
  const loop = HL.register(scene, tick);
  // A stationary scene must not leave a selected logo behind the Moon.
  function reveal(link) {
    if (!link?.classList.contains('behind')) return;
    phase = startPhase - sponsors.indexOf(link)*tau/sponsors.length;
    placeSponsors();
  }

  motion.addEventListener('change', () => {
    if (motion.matches) reveal(sponsors[0]);
    velocity = 0;
    loop.wake();
  });

  // The same projected ellipse, inverted, maps a dragged logo onto its track.
  function orbitAngle(e) {
    const rect = scene.getBoundingClientRect();
    const x = (e.clientX - rect.left)*1000/width - cx;
    const y = (e.clientY - rect.top)*740/height - cy;
    return Math.atan2((-sin(angle)*x + cos(angle)*y)/minor,
                      ( cos(angle)*x + sin(angle)*y)/major);
  }

  function updateHint() {
    const link = focused && focused !== canvas ? focused : hovered;
    const preview = link && !drag;
    caption.textContent = preview ? link.querySelector('img').alt : instruction;
    hint.classList.toggle('preview', Boolean(preview));
  }

  let suppressClick = false, pendingPaint = 0;
  scene.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    const link = e.target.closest('.satellite');
    suppressClick = false;
    velocity = 0;
    focused = null;
    drag = {id:e.pointerId, link, x:e.clientX, y:e.clientY, time:e.timeStamp, angle:orbitAngle(e)};
    updateHint();
    (link || scene).setPointerCapture(e.pointerId);
  });
  scene.addEventListener('pointermove', e => {
    if (!drag || drag.id !== e.pointerId) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx,dy) < 5) return;
    if (!drag.moved && !drag.link && e.pointerType === 'touch' && Math.abs(dy) > Math.abs(dx)) return;
    drag.moved = true;
    scene.classList.add('dragging');
    if (drag.link) {
      const a = orbitAngle(e);
      phase += a - drag.angle;
      drag.angle = a;
      placeSponsors();
    } else {
      const delta = dx * PI / (width*2*radius/1000);
      spin += delta;
      velocity = HL.clamp(delta * 1000 / Math.max(e.timeStamp - drag.time, 8), -4, 4);
      if (!pendingPaint) pendingPaint = requestAnimationFrame(() => {
        pendingPaint = 0;
        paint();
      });
    }
    drag.x = e.clientX;
    drag.y = e.clientY;
    drag.time = e.timeStamp;
  });

  function release(e) {
    if (!drag || drag.id !== e.pointerId) return;
    suppressClick = Boolean(drag.moved && drag.link);
    if (e.type !== 'pointerup' || e.timeStamp - drag.time > 70 || motion.matches) velocity = 0;
    if (motion.matches && drag.moved) reveal(drag.link);
    drag = null;
    scene.classList.remove('dragging');
    updateHint();
    loop.wake();
  }
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    scene.addEventListener(type, release);
  }
  for (const link of sponsors) {
    link.addEventListener('click', e => {
      if (suppressClick && e.detail) e.preventDefault();
    });
    link.addEventListener('pointerenter', e => {
      if (e.pointerType === 'mouse' && !drag) {
        hovered = link;
        updateHint();
      }
    });
    link.addEventListener('pointerleave', () => {
      if (hovered === link) hovered = null;
      updateHint();
    });
  }

  scene.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible')) return;
    focused = e.target;
    updateHint();
    reveal(focused);
  });
  scene.addEventListener('focusout', () => {
    focused = null;
    updateHint();
    loop.wake();
  });
  canvas.addEventListener('keydown', e => {
    const step = tau / 36;
    const positions = {ArrowRight:spin+step, ArrowLeft:spin-step, ArrowUp:spin+step,
      ArrowDown:spin-step, Home:0, End:tau - .0001};
    if (!Object.hasOwn(positions, e.key)) return;
    e.preventDefault();
    focused = canvas;
    velocity = 0;
    spin = positions[e.key];
    paint();
  });
})();
