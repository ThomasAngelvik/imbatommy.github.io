// Interactive lunar survey. Everything uses the same 368-unit vertical scale.
(() => {
  if (!window.HL) return;
  const { mk, seg, open, poly, r2, clamp } = HL;
  const section = document.querySelector('.scan');
  const stage = section.querySelector('.scan-stage');
  const svg = stage.querySelector('svg');
  const start = stage.querySelector('.scan-start');
  const help = section.querySelector('#scan-help');
  const group = (parent, attrs = {}) => mk('g', attrs, parent);
  const path = (parent, d, style = 'nf') => mk('path', { d, class: style }, parent);
  const dot = (parent, x, y, r, tone = '') => mk('circle', { cx: x, cy: y, r, class: 'dot ' + tone }, parent);
  const translate = (x, y) => 'translate(' + r2(x) + ' ' + r2(y) + ')';
  const height = 368, surface = 126, depth = height - surface;
  const degrees = 180 / Math.PI;

  // Long, shallow undulations under the wheels. The rocks and strata use
  // this same profile so they meet the driving surface at every width.
  function ground(x) {
    const a = x / width * 2 * Math.PI;
    const relief = 4 * Math.sin(2.8*a - .95) + 1.5 * Math.sin(5*a + 1.4) + .55 * Math.sin(9*a + .6);
    return surface + relief * clamp(width / 850, .65, 1);
  }

  function makeScout(parent) {
    const axle = 61, radius = 21;
    const wheels = [];
    const panels = (d, style = 'sil') => path(parent, d, style);
    const lamp = (x,y,r) => dot(parent,x,y,r);

    function wheel(x) {
      const hub = group(parent);
      const ring = (r, style) => mk('ellipse', { rx:r, ry:r, class:style }, hub);
      ring(radius, 'tire');
      const rim = group(hub);
      let d = '';
      for (let i=0; i<18; i++) {
        const a = i * Math.PI / 9;
        const at = r => [r*Math.cos(a), r*Math.sin(a)];
        d += seg(at(radius * .79), at(radius * .97));
        if (i%3 === 0) d += seg(at(radius*.29), at(radius*.64));
      }
      path(rim, d, 'nf spokes');
      ring(radius * .69, 'nf rim');
      ring(radius * .28, 'hub');
      dot(hub, 0, 0, radius * .1, 'off');
      wheels.push({hub, rim, x});
    }

    // Side profile, open suspension and the sponsor rover's angled aerial.
    panels('M-59 -23 -32 -45H35L61 -22M-28 -44 -2 -23 32 -44', 'nf linkage');
    panels('M-55 -62 -67 -98', 'nf antenna');
    lamp(-67,-98,3.8);
    panels('M-45 -66V-78H-6V-66M31 -65V-99H39V-65', 'metal');
    panels('M25 -96V-112H58L63 -108V-96Z', 'enamel');
    panels('M44 -109H59V-99H44Z', 'window');
    lamp(54,-104,3.1);
    panels('M-79 -69H80L67 -45H-63Z', 'enamel');
    panels('M-82 -73H82V-67H-82Z', 'metal');
    panels('M-57 -62H-13V-52H-52Z', 'window');
    panels('M-51 -57H-19', 'nf stripe');
    panels('M24 -60H58M24 -55H52', 'nf vents');
    panels('M-24 -45 -16 -37H16L24 -45', 'metal');
    lamp(0,-41,2.25);
    for (const x of [-axle,0,axle]) wheel(x);

    return {
      axle, height: 114,
      roll(distance, clearance) {
        for (const {hub,rim,x} of wheels) {
          hub.setAttribute('transform', translate(x, clearance(x) - radius));
          rim.setAttribute('transform', 'rotate('+r2(distance/radius*degrees)+')');
        }
      }
    };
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
    path(layer, `M-1 ${surface - 18} Q${width / 2} ${surface - 32} ${width + 1} ${surface - 18}v29H-1Z`);
    let marks = '';
    for (let i = 0; i < width / 5; i++) {
      const x = width * rand(), y = ground(x) - 17 + rand() * 16;
      marks += seg([x, y], [x + rand() * 8 + 1, y - .6]);
    }
    path(layer, marks, 'nf lo');
    for (let i = 0; i < width / 42; i++) {
      const x = rand() * width, y = ground(x) - 18 + rand() * 16, r = 2 + rand() ** 3 * 12;
      const rock = group(layer, { transform: translate(x, y) + ' scale(' + r + ')' });
      path(rock, 'M-1 0L-.6 -.7 .25 -.97 1 -.35 .85 .05 -.4 .13Z');
      path(rock, 'M-.6 -.7L.16 -.48 .25 -.97M.16 -.48L.55 .09', 'nf lo');
    }
    const road = [];
    for (let x=-2; x<=width+6; x+=4) road.push([x,ground(x)]);
    path(layer, open(road)+'V'+(height+2)+'H-2Z', 'sil');
    // No buried features in this layer. All tube contours share one clip below.
    let strata = '';
    for (let i = 0; i < width * 1.5; i++) {
      const x = rand() * width, y = ground(x) + 3 + rand() ** 2 * (height - ground(x) - 5);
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
  const defs = mk('defs', {}, svg);
  const land = group(svg, { class: 'land' });
  const survey = group(svg, {class:'survey'});
  // Overlapping pulses reveal the same fixed tunnel map as their returns fade.
  const memory = mk('mask', {id:'scan-memory', maskUnits:'userSpaceOnUse',
    x:0, y:surface-10, height:depth+10}, defs);
  const map = group(group(survey, {mask:'url(#scan-memory)'}), {class:'tubes'});
  const guides = group(survey, {'stroke-dasharray':'4 6'});
  const rover = group(svg, { class:'scan-rover' });
  const drive = HL.spring(.5, { k: 135, c: 24, eps: .0001 });
  const scout = makeScout(rover);
  let width, scale, limit, spread, travel;
  let scanning = false, touchStart;
  const locationX = fraction => limit + fraction * travel;

  const duration = 1.4; // Seconds from the surface to the bottom of the scene.
  const interval = 1.2; // Seconds between transmissions.
  const depthLoss = .22;
  const curve = 1.11;
  const smooth = t => { t = clamp(t, 0, 1); return t*t*(3-2*t); };
  let elapsed = 0, introDone = false;

  // Fraction of a pulse cycle since the wave passed, and remaining brightness.
  // Leave the last 5% dark so the next pulse has a distinct leading edge.
  const trail = [[.95,0], [.82,.13], [.62,.46], [.38,.82], [.14,1], [.012,1], [0,0]];
  const newStops = (gradient, color) => trail.map(() => mk('stop', {'stop-color':color}, gradient));

  // Allow a deep return to finish fading even after another pulse starts.
  const lifetime = duration + trail[0][0] * interval;
  function makeSweep(id) {
    // Center the fade between the ends and the low point of the arc.
    // Extend it past the soil so stops don't bunch up at the boundaries.
    const range = depth * (1 + curve) / 2;
    const fade = mk('linearGradient', {
      id, gradientUnits:'userSpaceOnUse', x1:0, x2:0, y1:surface-range, y2:surface+2*range
    }, defs);
    const stops = newStops(fade, 'white');
    const area = path(memory, '', 'fo');
    area.style.fill = 'url(#' + id + ')';
    const strength = mk('radialGradient', {
      id:id+'-guides', gradientUnits:'userSpaceOnUse', cx:0, cy:0, r:1
    }, defs);
    const rays = path(guides, '');
    rays.style.stroke = 'url(#'+id+'-guides)';
    rays.setAttribute('visibility','hidden');
    const radar = group(survey, {class:'beam', opacity:0});
    function accent(color, weight) {
      const line = path(radar, '');
      line.style.stroke = color;
      line.style.strokeWidth = weight;
      return line;
    }
    const glow = accent('var(--amber)', 9);
    const front = accent('var(--amber)', 1.8);
    const echo = accent('var(--mint)', 1);
    const ripple = accent('var(--amber)', 1);
    return {area, stops, rays, strength, guideStops:newStops(strength, 'var(--beam-mid)'),
      radar, glow, front, echo, ripple, origin:null, launched:0};
  }
  const sweeps = Array.from({length:Math.ceil(lifetime / interval)}, (_,i) => makeSweep('scan-'+i));
  let cycle = -1;

  function footprint(x, d) {
    const y = ground(x), r = 12 + spread * d;
    return 'M'+r2(x-12)+' '+r2(y)+'l'+r2(12-r)+' '+r2(depth*d)+
      'q'+r2(r)+' '+r2(bend(d))+' '+r2(2*r)+' 0L'+r2(x+12)+' '+r2(y)+'Z';
  }

  function placeSweep(sweep, x) {
    const atLaunch = translate(x,ground(x));
    sweep.rays.setAttribute('visibility','visible');
    sweep.rays.setAttribute('transform',atLaunch);
    sweep.radar.setAttribute('transform',atLaunch);
  }

  function clearSweep(sweep) {
    sweep.origin = null;
    sweep.area.setAttribute('d','');
    sweep.rays.setAttribute('visibility','hidden');
    sweep.radar.setAttribute('opacity',0);
  }

  function scanGround(time) {
    const n = Math.floor(time / interval);
    if (cycle !== n) {
      if (cycle < 0) sweeps.forEach(clearSweep);
      // Sample Scout only on transmission. Keep the map fraction for resizing.
      const next = sweeps[n % sweeps.length];
      next.origin = locationX(drive.x) / width;
      next.launched = n * interval;
      placeSweep(next, next.origin * width);
      cycle = n;
    }
    for (const sweep of sweeps) {
      if (sweep.origin === null) continue;
      const age = time - sweep.launched;
      if (age >= lifetime) {
        clearSweep(sweep);
        continue;
      }
      // Each wave keeps its own clock, including during an overlap.
      const d = pulseDistance(age);
      sweep.area.setAttribute('d',footprint(sweep.origin * width, Math.min(d,1.04)));
      returnBand(sweep, age);
      const {radar, front, glow, echo, ripple} = sweep;
      radar.setAttribute('opacity',smooth(d/.06) * smooth((1-d)/.12));
      if (age >= duration) continue;
      front.setAttribute('d',arc(d));
      glow.setAttribute('d',arc(d*.975));
      glow.setAttribute('opacity',.13);
      echo.setAttribute('d',arc(d*.87));
      echo.setAttribute('opacity',.55);
      ripple.setAttribute('d',arc(d*.72));
      ripple.setAttribute('opacity',.38);
    }
  }

  function layout() {
    if (!stage.clientHeight || !stage.clientWidth) return;
    width = height * stage.clientWidth / stage.clientHeight;
    memory.setAttribute('width',width);
    scale = clamp(width / 980, .7, .87);
    limit = 102 * scale;
    travel = width - 2 * limit;
    const narrow = clamp((900 - width) / 480, 0, 1);
    const tubeScale = .96 - .28 * narrow;
    const offset = (1 - tubeScale) * depth / 2;
    spread = depth * (1.02 - .54 * narrow);
    svg.setAttribute('viewBox', '0 0 ' + width + ' ' + height);
    land.replaceChildren();
    landscape(land, width);
    map.setAttribute('transform', translate(0, surface + offset) + ' scale(' + width / 1200 + ' ' + tubeScale + ')');
    const lines = [-1, -.5, 0, .5, 1].map(f =>
      seg([f * 12, 0], [f * (12 + spread * .94), depth * .94])).join('');
    // Guide gradients use local coordinates relative to each launch point.
    const lift = 12 * depth / spread;
    const ry = 2 * depth * curve;
    const rx = ry * spread / depth / Math.sqrt(curve*curve - 1);
    for (const sweep of sweeps) {
      sweep.rays.setAttribute('d',lines);
      if (sweep.origin !== null) placeSweep(sweep, sweep.origin * width);
      sweep.strength.setAttribute('gradientTransform',translate(0,-lift)+' scale('+rx+' '+ry+')');
    }
    render();
    if (scanning) pulse();
  }

  function render() {
    const x = locationX(drive.x);
    const half = scout.axle * scale;
    const left = ground(x-half), right = ground(x+half);
    const y = (left+right)/2, slope = (right-left)/(2*half);
    const tilt = Math.atan(slope);
    rover.setAttribute('transform',translate(x,y)+' rotate('+r2(tilt*degrees)+') scale('+scale+')');
    scout.roll((x-width/2)/scale, dx => (ground(x+dx*scale)-y)/scale - slope*dx);

    if (!scanning) {
      // Keep the native start button directly over the parked rover.
      start.style.width = 194*scale/width*100+'%';
      start.style.height = (scout.height+8)*scale/height*100+'%';
      start.style.top = (y+3-scout.height*scale)/height*100+'%';
      return;
    }
    stage.setAttribute('aria-valuenow', Math.round(drive.x * 100));
  }

  function writeStop(stop, distance, opacity, groundFixed = false) {
    const offset = groundFixed ? (distance + 1) / 3 : (distance + 12/spread) / 2;
    stop.setAttribute('offset',clamp(offset,0,1));
    stop.setAttribute('stop-opacity',opacity * (1 - depthLoss * clamp(distance,0,1)));
  }

  function pulseDistance(age) {
    const t = age / duration;
    return t - .06 * Math.sin(2 * Math.PI * t);
  }

  function returnBand(sweep, age) {
    // Follow the eased pulse in time so every depth gets the same fade duration.
    for (let i=0; i<trail.length; i++) {
      const [lag, power] = trail[i];
      const d = pulseDistance(age - lag * interval);
      writeStop(sweep.guideStops[i], d, power);
      // The recorded shape itself supplies the sharp leading edge.
      writeStop(sweep.stops[i], d, lag === 0 ? 1 : power, true);
    }
  }

  function bend(distance) {
    return 2 * (curve - 1) * depth * (distance + 12 / spread);
  }

  function arc(distance) {
    const y = distance * depth;
    const r = 12 + spread * distance;
    return 'M'+(-r)+' '+y+' q'+r+' '+bend(distance)+' '+(2*r)+' 0';
  }

  function pulse() {
    const still = HL.reducedMotion();
    if (!introDone) {
      const progress = still ? 1 : elapsed / duration;
      start.style.opacity = 1 - smooth(progress / .17);
      if (progress >= .17) start.hidden = true;
      help.style.opacity = smooth((progress-.24)/.5);
      introDone = progress >= .74;
    }

    if (still) {
      // Keep the full depth readable without a repeating animation.
      cycle = -1;
      sweeps.forEach(clearSweep);
      const stillScan = sweeps[0];
      const {radar, front, glow, echo, ripple} = stillScan;
      const x = locationX(drive.x);
      placeSweep(stillScan, x);
      stillScan.area.setAttribute('d',footprint(x,1.04));
      stillScan.stops.forEach((stop,i) => writeStop(stop, i/(trail.length-1), 1, true));
      stillScan.guideStops.forEach((stop,i) => writeStop(stop, i/(trail.length-1), 1));
      radar.setAttribute('opacity', .66);
      glow.setAttribute('opacity',0);
      front.setAttribute('d',arc(.25));
      echo.setAttribute('d',arc(.52));
      ripple.setAttribute('d',arc(.78));
      echo.setAttribute('opacity',.65);
      ripple.setAttribute('opacity',.75);
      return;
    }

    scanGround(Math.max(0, elapsed - .08)); // Let the start prompt fade away.
  }

  layout();
  const loop = HL.register(stage, dt => {
    if (!scanning) return false;
    const last = drive.x;
    const moving = HL.stepS(drive, dt);
    if (last !== drive.x) render();
    elapsed += dt;
    pulse();
    return moving || !HL.reducedMotion();
  });

  start.addEventListener('click', () => {
    tunnels(map);
    scanning = true;
    start.disabled = true;
    help.hidden = false;
    stage.tabIndex = 0;
    stage.setAttribute('aria-label','Rover position');
    stage.setAttribute('aria-describedby','scan-help');
    stage.setAttribute('aria-valuemin','0');
    stage.setAttribute('aria-valuemax','100');
    stage.setAttribute('role','slider');
    render();
    pulse();
    stage.focus({preventScroll:true});
    loop.wake();
  }, {once:true});

  function move(fraction) {
    drive.t = clamp(fraction, 0, 1);
    loop.wake();
  }
  const steer = x => move((x / 400 * width - limit) / travel);
  HL.pointer(stage, {
    down([x], event) {
      if (!scanning) return;
      if (event.pointerType === 'touch') touchStart = [event.clientX, event.clientY];
      else steer(x);
    },
    move([x], event) {
      if (!scanning) return;
      if (event.pointerType === 'touch' && touchStart) {
        const dx = Math.abs(event.clientX - touchStart[0]);
        const dy = Math.abs(event.clientY - touchStart[1]);
        if (dx < 5 || dx < dy) return;
        touchStart = null;
      }
      steer(x);
    },
    leave() {}
  });
  stage.addEventListener('pointerup', event => {
    if (scanning && event.pointerType === 'touch' && touchStart && Math.abs(event.clientY - touchStart[1]) < 5) {
      const bounds = stage.getBoundingClientRect();
      steer(400 * (event.clientX - bounds.left) / bounds.width);
    }
    touchStart = null;
  });
  stage.addEventListener('pointercancel', () => { touchStart = null; });
  stage.addEventListener('keydown', event => {
    if (!scanning) return;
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
