(() => {
  const $ = selector => document.querySelector('.almanac ' + selector);
  const num = n => String(n).padStart(2,'0');
  let shown, index, renderedTeam, pending;
  const list = $('#members'), dialog = $('dialog'), select = $('select');
  const directory = $('.directory'), filters = $('.filters'), results = $('.results');
  const modes = document.querySelectorAll('.mode button');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.22,.75,.2,1)';
  const people = [...list.children];
  const labels = [...select.options].map(option => option.text);
  $('.bar').hidden = false;
  people.forEach(card => card.querySelector('button').disabled = false);

  labels.forEach((name,i) => {
    const button = document.createElement('button');
    button.textContent = name;
    if (!i) button.insertAdjacentHTML('beforeend','<sup>'+people.length+'</sup>');
    button.onclick = () => choose(i);
    filters.append(button);
    button.onkeydown = e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + labels.length) % labels.length;
      filters.children[next].focus();
      choose(next);
    };
  });
  select.onchange = () => choose(select.selectedIndex);
  modes.forEach((button,i) => button.onclick = () => choose(select.selectedIndex, i === 1));

  function positionMarker() {
    const button = filters.children[select.selectedIndex];
    filters.style.setProperty('--start', button.offsetLeft+'px');
    filters.style.setProperty('--length', button.offsetWidth);
  }
  new ResizeObserver(positionMarker).observe(filters);

  function drawTeam(i) {
    renderedTeam = i;
    const option = select.options[i];
    shown = i ? people.filter(card => card.dataset.team === option.value) : people;
    results.textContent = option.dataset.description || '';
    list.replaceChildren(...shown);
    shown.forEach((card,j) => card.querySelector('button').dataset.id = j);
  }

  function revealTeam() {
    const items = [results, ...list.children].filter(item => item.getBoundingClientRect().top < innerHeight);
    items.forEach((item,i) => {
      item.animate([
        {opacity:0, transform:'translateY(13px)'},
        {opacity:1, transform:'none'}
      ], {duration:350, delay:Math.min(i,5)*32, easing:ease, fill:'backwards'});
    });
  }

  // Keep the same portraits on screen as the grid folds into rows, or back.
  function switchLayout(rows) {
    const frames = [...list.querySelectorAll('.frame')];
    const before = frames.map(frame => frame.getBoundingClientRect());
    frames.forEach(frame => frame.getAnimations().forEach(animation => animation.cancel()));
    list.classList.toggle('list', rows);
    const after = frames.map(frame => frame.getBoundingClientRect());
    frames.forEach((frame,i) => {
      const from = before[i], to = after[i];
      const overscan = Math.max(from.width, to.width);
      if (Math.min(from.top,to.top) >= innerHeight + overscan || !to.width) return;
      // Narrow the portraits while they pass one another on the way to their new cells.
      const dx = from.left-to.left, dy = from.top-to.top;
      const step = (offset,width) => ({
        offset,
        transform:`translate(${dx*(1-offset)}px,${dy*(1-offset)}px) scale(${width/to.width})`
      });
      const small = Math.min(from.width, to.width);
      frame.animate([step(0,from.width), step(rows ? .58 : .42, small * .84), step(1,to.width)],
        {duration:440, easing:'cubic-bezier(.32,.63,.2,1)'});
    });
  }

  // Update the controls immediately. A new choice supersedes any pending change.
  function choose(team, rows = modes[1].getAttribute('aria-pressed') === 'true') {
    clearTimeout(pending);
    select.selectedIndex = team;
    [...filters.children].forEach((button,i) => button.setAttribute('aria-pressed', i === team));
    modes.forEach((button,i) => button.setAttribute('aria-pressed', (i === 1) === rows));
    positionMarker();

    const filtering = team !== renderedTeam;
    const switching = rows !== list.classList.contains('list');
    const animate = !!shown && !reduced.matches && 'animate' in Element.prototype;
    directory.classList.toggle('filtering', animate && filtering);
    directory.classList.toggle('rearranging', animate && !filtering && switching);
    if (!filtering && !switching) return;

    function commit() {
      if (filtering) drawTeam(team);
      if (animate && !filtering) switchLayout(rows);
      else list.classList.toggle('list', rows);
      directory.classList.remove('filtering','rearranging');
      if (animate && filtering) revealTeam();
    }
    if (animate) pending = setTimeout(commit, filtering ? 130 : 110);
    else commit();
  }
  function fromLink() {
    const i = [...select.options].findIndex(option => option.value === location.hash.slice(1));
    if (i >= 0) choose(i);
    else if (!shown) choose(0);
  }
  fromLink();
  window.addEventListener('hashchange', fromLink);

  function profile(i){
    index=(i+shown.length)%shown.length;
    const card = shown[index];
    const team = card.querySelector('.group').textContent;
    $('article .photo')?.remove();
    $('article').prepend(card.querySelector('.photo').cloneNode(true));
    $('article small').textContent = team;
    $('#who').textContent = card.querySelector('.name').textContent;
    $('article b').textContent = card.querySelector('.role').textContent;
    $('article p').textContent = card.dataset.description;
    $('article a').href = document.querySelector('.address a').href + '?subject=' + encodeURIComponent('Joining UiS MoonLab – ' + team);
    $('.turn span').textContent=num(index+1)+' / '+num(shown.length);
  }
  list.onclick=e=>{
    const button=e.target.closest('button');
    if(!button)return;
    profile(+button.dataset.id);
    dialog.showModal();
  };
  $('.turn button:first-child').onclick=()=>profile(index-1);
  $('.turn button:last-child').onclick=()=>profile(index+1);
  dialog.onkeydown=e=>{
    if(e.key==='ArrowRight')profile(index+1);
    if(e.key==='ArrowLeft')profile(index-1);
  };
  dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
})();
