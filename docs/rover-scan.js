// MoonLab's cross-section uses Hairline's camera, rounded solids and motion loop.
(() => {
  if (!window.HL) return;
  const { mk, seg, open, poly, r2, clamp, Cam, proj, facing, rings, prism, put, solid } = HL;
  const section = document.querySelector('.scan');
  const stage = section.querySelector('.scan-stage');
  const svg = stage.querySelector('svg');
  const group = (parent, attrs = {}) => mk('g', attrs, parent);
  const path = (parent, d, style = 'nf') => mk('path', { d, class: style }, parent);
  const dot = (parent, x, y, r, tone = '') => mk('circle', { cx: x, cy: y, r, class: 'dot ' + tone }, parent);
  const translate = (x, y) => 'translate(' + r2(x) + ' ' + r2(y) + ')';
  const height = 368;
  const surface = 126;
  const depth = height - surface;

  function buildRover(parent) {
    const camera = Cam(22, .31, 1);
    camera.oy = -16.5;
    const P = proj(camera);
    const front = facing(camera);
    function plate(x, y, z, w, d, h, radius) {
      const body = solid(parent);
      put(body, prism(P, front, ...rings(x, y, x + w, y + d, radius, 1.3), z, z + h));
      return body;
    }
    const line = (a, b, css) => path(parent, seg(P(...a), P(...b)), css);
    const wheels = [];

    function wheel(x, y) {
      const axle = P(x, y + 8, 21);
      const back = P(x, y - 8, 21);
      const rim = (centre, a, r) => [
        centre[0] + Math.cos(camera.az) * r * Math.cos(a),
        centre[1] + camera.k * Math.sin(camera.az) * r * Math.cos(a) + .951 * r * Math.sin(a)
      ];
      const edge = [];
      let tread = '';
      for (let i = 0; i < 48; i++) {
        const a = i * Math.PI / 24;
        edge.push(rim(axle, a, 21), rim(back, a, 21));
        if (i % 2 === 0 && Math.cos(a + .7) > 0) tread += seg(rim(axle, a, 21), rim(back, a, 21));
      }
      path(parent, poly(HL.hull(edge)), 'sil');
      path(parent, tread);
      const face = group(parent, { transform: translate(...axle) + ' matrix(.927 .116 0 .951 0 0)' });
      for (const r of [21, 17.5, 14]) mk('ellipse', { rx: r, ry: r, class: r === 21 ? 'sil' : '' }, face);
      const spokes = group(face);
      let ribs = '';
      for (let i = 0; i < 24; i++) {
        const a = i * Math.PI / 12;
        const at = r => [r * Math.cos(a), r * Math.sin(a)];
        ribs += seg(at(17.5), at(21));
        if (i % 3 === 0) ribs += seg(at(6), at(14));
      }
      path(spokes, ribs);
      mk('ellipse', { rx: 6, ry: 6, class: 'sil' }, face);
      dot(face, 0, 0, 2.2, 'm');
      wheels.push(spokes);
    }

    wheel(-54, -34);
    wheel(54, -34);
    plate(-57, -29, 34, 114, 58, 29, 5);
    plate(-16, -13, 26, 32, 26, 8, 3).sil.classList.add('hi');
    for (const side of [-1, 1]) {
      const arm = [[9, 49], [23, 49], [57, 25], [54, 18], [21, 40], [9, 40]];
      path(parent, poly(arm.map(([x, z]) => P(x * side, 35, z))), 'sil');
      line([side * 22, 35, 45], [side * 51, 35, 25]);
      wheel(side * 54, 34);
    }
    plate(-12, 29, 38, 24, 8, 14, 3);
    for (let x = -6; x <= 6; x += 6) dot(parent, ...P(x, 37, 45), 1.45, x === -6 ? '' : 'm');
    for (let x = -44; x < -16; x += 4) line([x, 29, 53], [x, 29, 59]);
    // Deck, photovoltaic cells, radio aerial and stereo camera.
    plate(-70, -35, 62, 140, 70, 5, 4);
    for (let x = -60; x <= 60; x += 12) line([x, -32, 67], [x, 32, 67]);
    for (let y = -30; y <= 30; y += 10) line([-66, y, 67], [66, y, 67]);
    plate(-59, -22, 67, 11, 11, 5, 2);
    line([-54, -17, 72], [-54, -17, 96], 'nf sil');
    dot(parent, ...P(-54, -17, 96), 2);
    plate(22, -10, 67, 22, 20, 6, 3);
    plate(29, -4, 73, 8, 8, 34, 2);
    plate(24, -7, 103, 18, 14, 7, 3);
    plate(13, -10, 109, 40, 20, 19, 4);
    for (const x of [24, 42]) {
      const lens = group(parent, { transform: translate(...P(x, 10, 118)) + ' matrix(.927 .116 0 .951 0 0)' });
      mk('ellipse', { rx: 6.2, ry: 6.2, class: 'sil' }, lens);
      mk('ellipse', { rx: 3, ry: 3, class: 'hi' }, lens);
    }
    return wheels;
  }

  // Seeded details keep the same rocks and stars on every visit.
  function landscape(layer, width) {
    let seed = 847;
    const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < width / 18; i++) {
      const x = width * rand(), y = 8 + rand() * 112;
      if (i % 12 === 0) path(layer, 'M' + x + ' ' + y + 'm-3 0h6m-3 -3v6');
      else dot(layer, x, y, .55 + rand() * .65, i % 4 ? 'off' : 'm');
    }
    // A distant crater rim and successively closer contour lines.
    for (let row = 0; row < 2; row++) {
      const samples = [];
      for (let x = -12; x <= width + 14; x += 12) {
        const t = x / width;
        const ridge = 48 * Math.exp(-(((t - .15) * 7) ** 2)) + 54 * Math.exp(-(((t - .84) * 7) ** 2));
        const relief = ridge + Math.sin(x * .036 + row) * 8 + Math.sin(x * .013) * 7 + rand() * 6;
        samples.push([x, surface - 28 - (row ? .52 : 1) * relief]);
      }
      path(layer, poly([...samples, [width + 14, surface], [-12, surface]]), row ? '' : 'lo');
      for (let j = 1; j < 5; j++) {
        path(layer, open(samples.map(([x, y]) => [x + j * 2, y + (surface - 16 - y) * j / 5])), 'nf lo');
      }
    }
    path(layer, `M-1 ${surface - 18} Q${width / 2} ${surface - 32} ${width + 1} ${surface - 18}v21H-1Z`);
    let marks = '';
    for (let i = 0; i < width / 5; i++) {
      const x = width * rand(), y = surface - 17 + rand() * 16;
      marks += seg([x, y], [x + rand() * 8 + 1, y - .6]);
    }
    path(layer, marks, 'nf lo');
    for (let i = 0; i < width / 42; i++) {
      const x = rand() * width, y = surface - 18 + rand() * 16, r = 2 + rand() ** 3 * 12;
      const rock = group(layer, { transform: translate(x, y) + ' scale(' + r + ')' });
      path(rock, 'M-1 0L-.6 -.7 .25 -.97 1 -.35 .85 .05 -.4 .13Z');
      path(rock, 'M-.6 -.7L.16 -.48 .25 -.97M.16 -.48L.55 .09', 'nf lo');
    }
    path(layer, `M-2 ${surface}H${width + 2}V${height + 2}H-2Z`, 'sil');
    // No buried features in this layer. All tube contours share one clip below.
    let strata = '';
    for (let i = 0; i < width * 1.5; i++) {
      const x = rand() * width, y = surface + 3 + rand() ** 2 * (depth - 5);
      const size = rand() ** 6 * 6 + .3;
      strata += seg([x, y], [x + size, y - size * .23]);
    }
    path(layer, strata, 'nf lo');
  }

  function tunnels(layer) {
    // Separate shallow and deep passages, with roughly 38-unit openings.
    // The walls are traced continuously so each fork opens into its parent.
    traceTube(layer, `
      M-30 78 C65 51 90 93 163 82 S245 29 329 42
      S439 104 512 76 Q545 66 570 40
      C601 11 644 16 654 23 Q662 31 638 36
      Q602 43 595 60 C668 42 702 96 774 79
      S865 23 949 48 S1055 105 1135 80 Q1186 62 1230 75
      L1230 113 C1148 94 1112 147 1026 123
      Q997 115 974 116 C947 118 913 149 877 144
      Q857 138 878 129 Q911 117 925 84
      C869 62 840 109 770 119 S657 75 586 100
      S485 139 407 112 Q388 105 362 121
      C321 148 270 146 259 137 Q256 129 281 126
      Q314 122 332 85 C273 64 228 121 157 121
      S66 93 -30 116Z`);
    traceTube(layer, `
      M-30 174 C62 207 98 127 179 150
      S289 196 355 166 S437 130 523 161
      Q579 180 637 142 C675 117 705 121 713 127
      Q719 134 697 139 Q673 145 665 162
      C731 179 789 131 850 157 S949 196 1016 167
      S1137 121 1230 170 L1230 209
      C1140 165 1103 173 1046 198 S930 235 861 206
      S783 185 739 198 Q702 211 715 221
      Q716 235 690 228 Q666 223 651 202
      C597 191 568 225 490 191 S404 192 329 211
      S220 199 165 185 S54 242 -30 210Z`);
  }

  function traceTube(layer, outlinePath) {
    const outline = path(layer, outlinePath, 'sil');
    // Offset survey lines follow the wall normals, even at the forks.
    const length = outline.getTotalLength();
    const points = Array.from({ length: Math.ceil(length / 4) }, (_, i) => outline.getPointAtLength(i * 4));
    const contours = [[], [], []];
    let hatching = '';
    points.forEach((p, i) => {
      const s = i * 4;
      const a = points[i - 1] || p, b = points[i + 1] || p;
      const normal = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2;
      const offset = d => [p.x + d * Math.cos(normal), p.y + d * Math.sin(normal)];
      const rough = Math.sin(s / 9) + .55 * Math.cos(s / 2);
      contours[0].push(offset(3.5 + .7 * rough));
      contours[1].push(offset(7 + rough));
      contours[2].push(offset(-5 + rough));
      hatching += seg(offset(-1), offset(-7 - 2 * rough));
    });
    path(layer, hatching, 'nf lo');
    path(layer, poly(contours[2]), 'nf lo');
    path(layer, poly(contours[1]), 'nf lo');
    path(layer, poly(contours[0]));
  }

  HL.inject(document);
  section.hidden = false;
  const clip = mk('clipPath', { id: 'surveyed-ground' }, mk('defs', {}, svg));
  const windowShape = mk('polygon', {}, clip);
  const land = group(svg, { class: 'land' });
  const map = group(group(svg, { 'clip-path': 'url(#surveyed-ground)' }), { class: 'tubes' });
  tunnels(map);
  const radar = group(svg, { class: 'beam' });
  const rays = path(radar, '', 'nf');
  rays.setAttribute('stroke-dasharray', '4 6');
  const waves = Array.from({ length: 4 }, () => path(radar, '', 'nf hi'));
  const rover = group(svg);
  const wheels = buildRover(rover);
  const drive = HL.spring(.5, { k: 135, c: 24, eps: .0001 });
  let width, scale, limit, spread, travel;
  const locationX = fraction => limit + fraction * travel;
  let phase = 0;

  function layout() {
    width = height * stage.clientWidth / stage.clientHeight;
    scale = .7 * clamp(width / 740, .68, 1.13);
    limit = 96 * scale;
    travel = width - 2 * limit;
    const narrow = clamp((900 - width) / 480, 0, 1);
    const tubeScale = .96 - .28 * narrow;
    const offset = (1 - tubeScale) * depth / 2;
    spread = depth * (1.02 - .54 * narrow);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    land.replaceChildren();
    landscape(land, width);
    map.setAttribute('transform', translate(0, surface + offset) + ' scale(' + width / 1200 + ' ' + tubeScale + ')');
    rays.setAttribute('d', [-1, -.5, 0, .5, 1].map(f =>
      seg([f * 12, 0], [f * (12 + spread * .94), depth * .94])).join(''));
    render();
    pulse();
  }

  function render() {
    const x = locationX(drive.x);
    rover.setAttribute('transform', translate(x, surface) + ' scale(' + scale + ')');
    wheels.forEach(wheel => wheel.setAttribute('transform', 'rotate(' + r2((x - width / 2) * 180 / (21 * scale * Math.PI)) + ')'));
    radar.setAttribute('transform', translate(x, surface));
    // Only the live beam reveals the map. Both layers follow the actual
    // rover position, including while the spring is catching the pointer.
    windowShape.setAttribute('points', [
      [x - 12, surface], [x + 12, surface],
      [x + 12 + spread, height], [x - 12 - spread, height]
    ].join(' '));
    stage.setAttribute('aria-valuenow', Math.round(drive.x * 100));
  }

  function pulse() {
    waves.forEach((wave, i) => {
      const t = (phase + i) / waves.length;
      const y = t * depth * .94;
      const radius = 12 + t * spread * .94;
      wave.setAttribute('d', 'M' + -radius + ' ' + y + 'q' + radius + ' ' + (t * 28) + ' ' + (2 * radius) + ' 0');
      wave.setAttribute('opacity', Math.min(1, 6 * t, 3 * (1 - t)));
    });
  }

  layout();
  const loop = HL.register(stage, dt => {
    const last = drive.x;
    const moving = HL.stepS(drive, dt);
    if (last !== drive.x) render();
    const still = HL.reducedMotion();
    phase = still ? .62 : (phase + dt * 1.15) % 1;
    pulse();
    return moving || !still;
  });

  function move(fraction) {
    drive.t = clamp(fraction, 0, 1);
    loop.wake();
  }
  // Hairline reports the pointer on a 400-unit axis regardless of viewport.
  const steer = x => move((x / 400 * width - limit) / travel);
  let touchStart;
  HL.pointer(stage, {
    down([x], event) {
      if (event.pointerType === 'touch') touchStart = [event.clientX, event.clientY];
      else steer(x);
    },
    move([x], event) {
      if (event.pointerType === 'touch' && touchStart) {
        const dx = Math.abs(event.clientX - touchStart[0]);
        const dy = Math.abs(event.clientY - touchStart[1]);
        if (dx < 5 || dx < dy) return; // Let visitors scroll past the scene.
        touchStart = null;
      }
      steer(x);
    },
    leave() {} // Leave the rover at its last survey position.
  });
  stage.addEventListener('pointerup', event => {
    if (event.pointerType === 'touch' && touchStart && Math.abs(event.clientY - touchStart[1]) < 5) {
      const bounds = stage.getBoundingClientRect();
      steer(400 * (event.clientX - bounds.left) / bounds.width);
    }
    touchStart = null;
  });
  stage.addEventListener('pointercancel', () => { touchStart = null; });
  stage.addEventListener('keydown', event => {
    const targets = {
      ArrowLeft: drive.t - .05, ArrowRight: drive.t + .05,
      ArrowDown: drive.t - .05, ArrowUp: drive.t + .05, Home: 0, End: 1
    };
    if (!Object.hasOwn(targets, event.key)) return;
    event.preventDefault();
    move(targets[event.key]);
  });
  new ResizeObserver(layout).observe(stage);
})();
