// Homepage sponsor strip. The logo list and class assignments live in index.html.
(() => {
  'use strict';
  const canvas = document.querySelector('.ridge-run');
  if (!canvas) return;
  const link = canvas.closest('a');
  const primary = link.querySelector('.sponsor-logos');
  const logos = [...primary.querySelectorAll('img')];
  const tier = logo => Number(logo.dataset.class);
  for (const logo of logos) {
    if (![1, 2, 3].includes(tier(logo))) logo.dataset.class = '3';
  }

  // Give the highest class present the first row. Smaller sponsors flank
  // the middle pair on desktop and follow them on narrow screens.
  if (logos.length > 1) {
    link.classList.add('roster');
    const first = Math.min(...logos.map(tier));
    const others = logos.filter(logo => tier(logo) !== first);
    if (others.length) {
      const secondary = document.createElement('span');
      secondary.className = 'sponsor-logos secondary';
      const medium = others.filter(logo => tier(logo) === 2);
      const small = others.filter(logo => tier(logo) === 3);
      const split = Math.floor(small.length / 2);
      secondary.append(...small.slice(0, split), ...medium, ...small.slice(split));
      canvas.after(secondary);
    }
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ink = '#101112', paper = '#fffefd', red = '#f44320', tau = 2*Math.PI;
  const clamp = value => Math.max(0, Math.min(1, value));
  const smooth = t => t*t*(3-2*t);
  const mix = (a,b,t) => a+(b-a)*t;
  let width, height, start, end, background;
  let position = 0, target = 0, frame, activeLogo;

  function disc(c,x,y,r,color) {
    c.fillStyle=color;
    c.beginPath(); c.arc(x,y,r,0,tau); c.fill();
  }
  function stroke(c,path,color,width) {
    c.strokeStyle=color;
    c.lineWidth=width;
    c.stroke(path);
  }
  function line(c,x,y,u,v,color,width) {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.strokeStyle=color; c.lineWidth=width; c.stroke();
  }

  // The wheels follow the same elevation function as the silhouette.
  function landscape(c,w,h) {
    const s=Math.min(h/57,w/185);
    const wide=w>290;
    const bump=(u,at,size)=>Math.exp(-(((u-at)/size)**2));
    const surface=x=>{
      const u=x/w;
      return h*.69+s*(1-6*bump(u,.12,.085)+5*bump(u,.34,.09)
        -8*bump(u,.58,.127)+5*bump(u,.72,.08)-5*bump(u,.89,.06)
        +.63*Math.sin(59*u)+.34*Math.sin(106*u)+.22*Math.cos(184*u));
    };
    const single = logos.length === 1;
    start = w * (single ? .18 : .082);
    end = w * (w < 290 ? .728 : single ? .799 : .851);
    const base=h*.69;
    const profile=new Path2D(), distant=new Path2D();
    for(let j=0;j<=w;j+=1){
      const u=j/w;
      const near=surface(j);
      const far=base-s*(16*bump(u,.39,.082)+6*bump(u,.29,.15)+
        11*bump(u,.73,.062)+3*bump(u,.78,.05)+Math.sin(u*40)+.85*Math.cos(u*89)+.35*Math.sin(u*188));
      profile.lineTo(j,near);
      distant.lineTo(j,Math.min(near,far));
    }
    stroke(c,distant,'#acb0ae',.9);
    stroke(c,profile,ink,1.25);
    // Small stones on the near slope.
    for(let j=1;j<w/13;j++){
      const tx=(j*28.7)%w;
      const ty=surface(tx)+s*(3+8*((j*.6623)%1));
      const size=(j%3===0?4.6:1.75)*s;
      line(c,tx,ty,tx+size,ty-.65*s,'#939894',.9);
    }
    if(wide) {
      const sy=base-s*32;
      disc(c,w*.69,sy,4.4*s,red);
      line(c,w*.69-10*s,sy+8*s,w*.69+10*s,sy+8*s,'#9a9e9a',.85);
    }
    // A small survey flag and fading wheel marks.
    const pin=w * (w < 290 ? .90 : w < 480 ? .945 : .919), ground=surface(pin);
    line(c,pin,ground,pin,ground-19*s,ink,1.3);
    c.fillStyle=red;
    c.beginPath(); c.moveTo(pin,ground-19*s);
    c.lineTo(pin+11*s,ground-15.7*s); c.lineTo(pin,ground-12.3*s); c.fill();
    return surface;
  }

  // Only the rover and its trail change between frames.
  function paint() {
    const c=ctx, s=Math.min(height/57,width/185);
    const x=mix(start,end,position);
    const arrival=1-clamp(Math.abs(position-target)*7);
    const surface=background.surface;
    c.clearRect(0,0,width,height);
    c.drawImage(background.sky,0,0,width,height);
    for(let j=0;j<16;j++){
      const px=x-(21+j*6)*s;
      if(px<start-17*s)break;
      c.globalAlpha=1-j/16;
      line(c,px,surface(px)-2*s,px+2.7*s,surface(px+3*s)-2*s,red,1.7*s);
    }
    c.globalAlpha=1;
    const left=surface(x-14*s),right=surface(x+14*s);
    const y=(left+right)/2-4.9*s;
    // Wheel arms and spokes.
    for(const offset of [-14,0,14]){
      const wx=x+offset*s,wy=surface(wx)-4.9*s;
      line(c,wx,wy,x+offset*.53*s,y-8*s,ink,2.4*s);
      disc(c,wx,wy,5.45*s,ink);
      disc(c,wx,wy,3.35*s,paper);
      disc(c,wx,wy,2.12*s,ink);
      const rad=(x-start)/(s*5);
      line(c,wx,wy,wx+4.65*s*Math.cos(rad),wy+4.65*s*Math.sin(rad),ink,1.5*s);
    }
    c.save();
    c.translate(x,y); c.rotate(Math.atan2(right-left,28*s)); c.scale(s,s);
    c.fillStyle=ink;
    c.fill(new Path2D('M-18 -14H16L13 -7H-13Z M-11 -17H2V-14H-11Z M8 -24H10V-13H8Z M5 -27H16V-22H5Z'));
    c.fillStyle=paper; c.fillRect(11,-26,3,2);
    line(c,-13,-14,-17,-24,ink,1.4);
    disc(c,-17,-24,2.05,red);
    if(activeLogo && primary.contains(activeLogo) && arrival>0) {
      c.globalAlpha=arrival;
      for(const r of [5.5,9]){
        c.beginPath();c.arc(-17,-24,r,-2.92,-1.6);
        c.lineWidth=1.35;c.strokeStyle=red;c.stroke();
      }
      c.globalAlpha=1;
    }
    c.fillStyle=red;c.fillRect(-9,-12.4,10,2.65);
    line(c,-14,-6,14,-6,ink,1.6);
    c.restore();
    // The second row is below the route. Aim the scanner into the soil.
    if(activeLogo && !primary.contains(activeLogo) && arrival>0) {
      c.save();
      c.globalAlpha=arrival;
      const base=surface(x)-1.8*s;
      for(const r of [6,10,14]) {
        c.beginPath();
        c.arc(x,base,r*s,.28*Math.PI,.72*Math.PI);
        c.lineWidth=1.25*s;c.strokeStyle=red;c.stroke();
      }
      c.restore();
    }
  }

  function destination(logo) {
    // A single logo sits beside the route, so use the entire crossing.
    if (!logo || logos.length === 1) return 1;
    const rect = logo.getBoundingClientRect();
    const center = rect.left + rect.width / 2 - canvas.getBoundingClientRect().left;
    return clamp((center - start) / (end - start));
  }

  function move(next, logo = null) {
    activeLogo = logo;
    if (next === target && !reduced.matches) {
      paint();
      return;
    }
    cancelAnimationFrame(frame);
    target = next;
    const from = position;
    const begin = performance.now();
    const duration = (logos.length === 1 ? 1820 : 2150) *
      Math.abs(target - from) ** .78 * (next ? 1 : .74);
    function step(now) {
      const t = reduced.matches || !duration ? 1 : clamp((now-begin)/duration);
      position = mix(from, target, smooth(t));
      paint();
      if (t < 1) frame = requestAnimationFrame(step);
    }
    step(begin);
  }

  function resize() {
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    const ratio = Math.min(3, Math.max(devicePixelRatio, 2));
    const sky = document.createElement('canvas');
    sky.width = canvas.width = Math.round(width * ratio);
    sky.height = canvas.height = Math.round(height * ratio);
    const base = sky.getContext('2d');
    for (const c of [ctx, base]) c.setTransform(sky.width/width,0,0,sky.height/height,0,0);
    background = {sky, surface: landscape(base, width, height)};
    if (activeLogo) move(destination(activeLogo), activeLogo);
    else paint();
  }

  canvas.hidden = false;
  resize();
  new ResizeObserver(resize).observe(canvas);

  let hovering = false, focused = false, crossing = false;
  function reset() {
    if (!hovering && !focused && !crossing) move(0);
  }
  link.addEventListener('pointerover', event => {
    if (event.pointerType === 'touch') return;
    hovering = true;
    const logo = event.target.closest('.sponsor-logos img');
    move(destination(logo), logo);
  });
  link.addEventListener('pointerleave', () => { hovering = false; reset(); });
  link.addEventListener('focus', () => {
    focused = link.matches(':focus-visible');
    if (focused) move(1);
  });
  link.addEventListener('blur', () => { focused = false; reset(); });
  reduced.addEventListener('change', () => move(target, activeLogo));

  // Play once as the credit enters view on touch devices. Taps always navigate.
  if (matchMedia('(hover: none)').matches && !reduced.matches) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.intersectionRatio >= .65)) return;
      observer.disconnect();
      if (reduced.matches) return;
      crossing = true;
      move(1);
      setTimeout(() => { crossing = false; reset(); }, 2800);
    }, {threshold:.65});
    observer.observe(canvas);
  }
})();
