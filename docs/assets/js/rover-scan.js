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
  const land = group(svg, { class: 'land' });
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
  // Rasterize the detailed walls only on activation and size changes. The
  // moving layer reveals the cached map without repainting the SVG terrain.
  const top = surface - 10;
  const survey = document.createElement('canvas');
  survey.className = 'survey';
  survey.setAttribute('aria-hidden','true');
  survey.style.height = (height-top)/height*100 + '%';
  svg.after(survey);
  const ctx = survey.getContext('2d');
  const cache = document.createElement('canvas');
  const map = group(mk('defs',{},svg), {class:'tubes'});
  let unit, amber, mint, beam, rays, stripStart;

  function cacheMap() {
    const density = clamp(devicePixelRatio, 1.5, 1.75);
    const scale = Math.min(density*stage.clientHeight/height, 4096/width);
    cache.width = Math.round(width*scale);
    stripStart = null;
    cache.height = survey.height = Math.round((height-top)*scale);
    unit = height/stage.clientHeight;
    const styles = getComputedStyle(stage);
    const color = name => styles.getPropertyValue(name).trim();
    amber = color('--amber');
    mint = color('--mint');
    beam = color('--beam-mid');
    const pen = cache.getContext('2d');
    pen.setTransform(cache.width/width,0,0,cache.height/(height-top),0,0);
    pen.translate(0,-top);
    pen.lineCap = pen.lineJoin = 'round';
    // Transform the geometry separately to preserve non-scaling SVG strokes.
    const matrix = map.transform.baseVal.consolidate().matrix;
    for (const line of map.children) {
      const shape = new Path2D();
      shape.addPath(new Path2D(line.getAttribute('d')),matrix);
      const style = getComputedStyle(line);
      if (style.fill !== 'none') {
        pen.fillStyle = style.fill;
        pen.fill(shape);
      }
      pen.lineWidth = parseFloat(style.strokeWidth)*unit;
      pen.strokeStyle = style.stroke;
      pen.stroke(shape);
    }
    rays = new Path2D();
    for (const f of [-1,-.5,0,.5,1]) {
      rays.moveTo(f*12,0);
      rays.lineTo(f*(12+spread*.94),depth*.94);
    }
  }

  const lifetime = duration + trail[0][0]*interval;
  const sweeps = [];
  let cycle = -1;

  function pulseDistance(age) {
    const t = age / duration;
    return t - .06 * Math.sin(2 * Math.PI * t);
  }

  function wave(d, closed = false) {
    const r = 12 + spread*d, y = depth*d;
    const bend = 2*(curve-1)*depth*(d+12/spread);
    ctx.beginPath();
    if (closed) {
      ctx.moveTo(-12,0);
      ctx.lineTo(-r,y);
    } else ctx.moveTo(-r,y);
    ctx.quadraticCurveTo(0,y+bend,r,y);
    if (closed) {
      ctx.lineTo(12,0);
      ctx.closePath();
    }
  }

  function paintSurvey(time, still) {
    const n = Math.floor(time/interval);
    if (still) cycle = -1;
    if (cycle === -1) sweeps.length = 0;
    if (cycle !== n) {
      // Capture the launch point as a fraction of the map, even on resize.
      sweeps.push({origin:locationX(drive.x)/width, launched:n*interval});
      if (!still) cycle = n;
    }
    while (time-sweeps[0].launched >= lifetime) sweeps.shift();
    const start = prepareStrip();
    for (const sweep of sweeps) drawMask(sweep, time, still);
    // Keep only the cached tunnel pixels inside the fading masks.
    ctx.save();
    ctx.resetTransform();
    ctx.globalCompositeOperation = 'source-in';
    ctx.drawImage(cache,start,0,survey.width,cache.height,0,0,survey.width,cache.height);
    ctx.restore();
    for (const sweep of sweeps) drawBeam(sweep, still);
  }

  function prepareStrip() {
    // Keep the animated bitmap only as wide as the visible scans.
    const density = cache.width / width;
    const margin = spread * 1.04 + 18;
    let left = width, right = 0;
    for (const s of sweeps) {
      left = Math.min(left, s.origin*width - margin);
      right = Math.max(right, s.origin*width + margin);
    }
    const start = Math.max(0,Math.floor(left*density));
    const end = Math.min(cache.width,Math.ceil(right*density));
    if (survey.width !== end-start || stripStart !== start) {
      survey.width = end-start;
      stripStart = start;
      survey.style.width = 100*survey.width/cache.width+'%';
      survey.style.left = 100*start/cache.width+'%';
    }
    ctx.resetTransform();
    ctx.clearRect(0,0,survey.width,survey.height);
    ctx.setTransform(density,0,0,cache.height/(height-top),-start,0);
    ctx.translate(0,-top);
    ctx.lineCap = 'round';
    return start;
  }

  function drawMask(s, time, still) {
    const range = depth*(1+curve)/2;
    s.x = s.origin*width;
    s.y = ground(s.x);
    const age = time-s.launched;
    s.d = still ? 1.04 : pulseDistance(age);
    const soil = ctx.createLinearGradient(0,surface-range,0,surface+2*range);
    const guide = ctx.createLinearGradient(0,-range,0,2*range);
    for (const [lag,power] of trail) {
      const d = still ? 1-lag/trail[0][0] : pulseDistance(age-lag*interval);
      const strength = 1-depthLoss*clamp(d,0,1);
      const offset = clamp((d+1)/3,0,1);
      const alpha = strength*(still ? 1 : power);
      soil.addColorStop(offset, 'rgba(0,0,0,'+(lag ? alpha : strength)+')');
      guide.addColorStop(offset, beam+Math.round(255*alpha).toString(16).padStart(2,'0'));
    }
    s.guide = guide;
    ctx.save();
    ctx.translate(s.x,s.y);
    wave(Math.min(s.d,1.04),true);
    ctx.translate(-s.x,-s.y);
    ctx.fillStyle = soil;
    ctx.fill();
    ctx.restore();
  }

  function drawBeam({x,y,d,guide}, still) {
    ctx.save();
    ctx.translate(x,y);
    // Stroke the guides in map coordinates with a depth-dependent fade.
    ctx.setLineDash([4*unit,6*unit]);
    ctx.lineWidth = unit;
    ctx.strokeStyle = guide;
    ctx.stroke(rays);
    ctx.setLineDash([]);
    const opacity = still ? .66 : smooth(d/.06)*smooth((1-d)/.12);
    if (opacity) {
      function arc(distance,color,weight,alpha) {
        wave(distance);
        ctx.lineWidth = weight*unit;
        ctx.strokeStyle = color;
        ctx.globalAlpha = opacity*alpha;
        ctx.stroke();
      }
      if (!still) arc(d*.975,amber,9,.13);
      arc(still ? .25:d,amber,1.8,1);
      arc(still ? .52:d*.87,mint,1,still ? .65:.55);
      arc(still ? .78:d*.72,amber,1,still ? .75:.38);
    }
    ctx.restore();
  }


  function layout() {
    if (!stage.clientHeight || !stage.clientWidth) return;
    width = height * stage.clientWidth / stage.clientHeight;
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
    if (scanning) cacheMap();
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

  function pulse() {
    const still = HL.reducedMotion();
    if (!introDone) {
      const progress = still ? 1 : elapsed / duration;
      start.style.opacity = 1 - smooth(progress / .17);
      if (progress >= .17) start.hidden = true;
      help.style.opacity = smooth((progress-.24)/.5);
      introDone = progress >= .74;
    }

    paintSurvey(Math.max(0, elapsed - .08), still);
  }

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
    if (!width) layout();
    tunnels(map);
    cacheMap();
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
