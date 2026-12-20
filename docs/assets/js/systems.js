(() => {
  const section = document.querySelector('.inside');
  const find = selector => section.querySelector(selector);
  const views = [...section.querySelectorAll('[data-view]')];
  const buttons = [...section.querySelectorAll('[data-system]')];
  const notes = [...section.querySelectorAll('[data-note]')];
  const parts = [...section.querySelectorAll('[data-part]')];
  const labels = [...section.querySelectorAll('[data-callout]')];
  const drawing = find('.drawing');
  const diagram = find('#mechanics');
  const graph = find('.graph');
  const readout = find('figcaption');
  const transfer = find('.transfer');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const styles = getComputedStyle(section);
  const color = key => styles.getPropertyValue('--' + key).trim();
  let chart;
  const names = ['software','electronics','mobility'];
  let selection = 0;
  let progress = 1;
  let frame = 0;

  // Fixed graph coordinates and their corresponding points in the rover SVG.
  const nodes = [
    {name:'Operator',    x:0,    y:1, target:[126,60],  system:0, side:'top'},
    {name:'Software',    x:1,    y:1, target:[296,200], system:0, side:'bottom'},
    {name:'Electronics', x:2,    y:1, target:[224,201], system:1, side:'top'},
    {name:'Mobility',    x:3,    y:1, target:[467,302], system:2, side:'top'},
    {name:'Sensors',     x:1.38, y:0, target:[432,44],  system:1, side:'top'},
    {name:'Motors',      x:2.52, y:2, target:[300,302], system:2, side:'bottom'}
  ];
  const edges = [[0,1],[1,0],[1,2],[2,4],[4,1],[2,5],[5,3]];
  function plotBounds() {
    const w=graph.clientWidth, h=graph.clientHeight;
    const small=w<510;
    return {w,h,small,padX:small?39:60,padY:small?43:62};
  }
  function renderNetwork() {
    if (!chart) return;
    const {w,h,small,padX,padY}=plotBounds();
    const radius=small ? 20 : 28;
    const focus=selection+1;
    const accent=color('active');
    const paper=color('board');
    const ink=color('pencil');
    chart.setOption({
      animation:!reduced.matches && progress===0,
      animationDuration:0,animationDurationUpdate:240,
      series:[{
        type:'graph',layout:'none',roam:false,
        left:padX,right:padX,top:padY,bottom:padY,
        edgeSymbol:['none','arrow'],edgeSymbolSize:small?6:9,
        label:{show:true,fontFamily:'DM, sans-serif',fontSize:small?14:18,
          distance:7,backgroundColor:paper,padding:[1,2],color:ink},
        data:nodes.map((node,i)=>({
          name:node.name,x:node.x*(w-2*padX)/3,y:node.y*(h-2*padY)/2,
          cursor:'pointer',symbolSize:i===focus?radius*1.5:radius,
          itemStyle:{color:i===focus?accent:ink},
          label:{position:node.side,fontWeight:i===focus?700:550}
        })),
        links:edges.map(([source,target])=>({
          source,target,lineStyle:{
            width:2,opacity:1,color:[source,target].includes(focus)?accent:color('guide'),
            curveness:source+target===1 ? .26 : 0
          }
        })),
        emphasis:{disabled:true}
      }]
    });
  }
  function select(index) {
    selection = index;
    const key = names[index];
    for(const button of buttons) button.setAttribute('aria-pressed',button.dataset.system===key);
    for(const note of notes) note.setAttribute('aria-hidden',note.dataset.note!==key);
    for(const label of labels) label.classList.toggle('visible',label.dataset.callout===key);
    for(const part of parts) part.classList.toggle('on',part.dataset.part===key);
    drawing.insertBefore(parts.find(part=>part.dataset.part===key),labels[0]);
    if (progress!==1) renderNetwork();
  }

  // Daylight. The graph folds onto the chassis. Use the actual plot and SVG
  // bounds so the camera, wheel hubs and control boards line up at any width.
  const svgNode = tag => {
    const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
    transfer.append(el);
    return el;
  };
  const wires = edges.map(()=>svgNode('line'));
  const dots = nodes.map(()=>svgNode('circle'));
  const clamp = value => Math.max(0,Math.min(1,value));
  const ease = t => t*t*(3-2*t);
  function trace(t) {
    graph.style.opacity=clamp(1-t*3.2);
    diagram.style.opacity=clamp((t-.29)/.71);
    transfer.style.opacity=Math.min(1,t*7,(1-t)*6);
    if(t===0 || t===1) return;
    const {w,h,padX:xPad,padY:yPad}=plotBounds();
    const scale=Math.min(w/600,h/420);
    transfer.setAttribute('viewBox','0 0 '+w+' '+h);
    const locations=nodes.map((node,i)=>{
      const p=ease(clamp((t-.04-.021*i)/.78));
      const x=xPad+node.x*(w-2*xPad)/3, y=yPad+node.y*(h-2*yPad)/2;
      const endX=w/2+scale*(node.target[0]-300);
      const endY=h/2+scale*(node.target[1]-210);
      return [x+(endX-x)*p, y+(endY-y)*p+Math.sin(p*Math.PI)*(i%2?-1:1)*h*.13];
    });
    dots.forEach((el,i)=>{
      el.setAttribute('cx',locations[i][0]);
      el.setAttribute('cy',locations[i][1]);
      el.setAttribute('r',Math.max(3,(w<510?10:14)*(1-t*.8))*(i===selection+1?1.45:1));
      el.setAttribute('fill',i===selection+1?'var(--active)':'var(--pencil)');
    });
    wires.forEach((el,i)=>{
      const [a,b]=edges[i];
      el.setAttribute('x1',locations[a][0]);el.setAttribute('y1',locations[a][1]);
      el.setAttribute('x2',locations[b][0]);el.setAttribute('y2',locations[b][1]);
      el.setAttribute('stroke',edges[i].includes(selection+1)?'var(--active)':'var(--guide)');
      el.setAttribute('stroke-width',2);
    });
  }

  function render(t) {
    progress=t;
    trace(t);
    graph.style.pointerEvents=t===0?'auto':'none';
    diagram.style.pointerEvents=t===1?'auto':'none';
    diagram.setAttribute('aria-hidden',t===0);
    graph.setAttribute('aria-hidden',t===1);
  }
  function announce(t) {
    views[0].setAttribute('aria-pressed',t===0);
    views[1].setAttribute('aria-pressed',t===1);
    readout.textContent=t===0?'Select a node to follow the signal.':t===1?
      'Select a part to see how it works.':'Compare the hardware and the signal path.';
  }
  function go(target) {
    if (progress===target && !frame) return;
    cancelAnimationFrame(frame);
    frame=0;
    if (target===0) renderNetwork();
    announce(target);
    if (reduced.matches || progress===target) {render(target);return}
    const initial=progress, start=performance.now();
    const duration=780*Math.sqrt(Math.abs(target-initial));
    function step(now) {
      const f=clamp((now-start)/duration);
      render(f===1 ? target : initial+(target-initial)*f);
      frame=f<1 ? requestAnimationFrame(step) : 0;
    }
    frame=requestAnimationFrame(step);
  }
  section.classList.add('enabled');
  find('.systems').hidden=false;
  const switcher = find('.view-switch');
  switcher.hidden=false;
  switcher.style.visibility='hidden';
  views.forEach((button,i)=>button.addEventListener('click',()=>go(i)));
  buttons.forEach((button,i)=>button.addEventListener('click',()=>select(i)));
  drawing.addEventListener('click',event=>{
    const pick=event.target.closest('[data-pick]');
    if(pick)select(names.indexOf(pick.dataset.pick));
  });
  // Make the labels and at least a 44px area around each node selectable.
  graph.addEventListener('click',event=>{
    if (!chart || progress!==0) return;
    const {w,h,padX,padY}=plotBounds();
    const rect=graph.getBoundingClientRect();
    const x=event.clientX-rect.left,y=event.clientY-rect.top;
    let best=Infinity, hit;
    for(const node of nodes) {
      const dx=x-padX-node.x*(w-2*padX)/3, dy=y-padY-node.y*(h-2*padY)/2;
      const distance=Math.hypot(dx,dy);
      const labelY=dy*(node.side==='top'?-1:1);
      const label=labelY>10 && labelY<51 && Math.abs(dx)<node.name.length*(w<510?3.6:4.7);
      if ((distance<=22 || label) && distance<best) {hit=node;best=distance}
    }
    if(hit)select(hit.system);
  });
  select(0);
  announce(progress);
  render(progress);
  // Keep the schematic usable while the graph library loads. Reserve the
  // switcher's space so a slow download doesn't shift the sections below.
  const loader = new IntersectionObserver(entries=>{
    if (!entries.some(entry=>entry.isIntersecting)) return;
    loader.disconnect();
    const script=document.createElement('script');
    script.src='assets/js/vendor/echarts.js';
    script.onload=()=>{
      chart=window.echarts.init(graph,null,{renderer:'svg'});
      switcher.style.visibility='';
      if (!section.matches(':focus-within') && selection===0) {
        announce(0);
        render(0);
      }
      // Avoid resizing an offscreen chart during scanner zooms.
      const resize = new ResizeObserver(()=>{
        const {w,h}=plotBounds();
        if (chart.getWidth()!==w || chart.getHeight()!==h) chart.resize();
        if (progress!==1) renderNetwork();
        render(progress);
      });
      const visible = new IntersectionObserver(([entry])=>{
        if (entry.isIntersecting) resize.observe(graph);
        else resize.disconnect();
      },{rootMargin:'150px'});
      visible.observe(graph);
    };
    document.head.append(script);
  },{rootMargin:'120px'});
  loader.observe(section);
})();
