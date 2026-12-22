(() => {
  // Direct file previews don't have GitHub Pages' extensionless routing.
  if (location.protocol === 'file:') {
    document.querySelectorAll('a[href="sponsors"], a[href="team"]').forEach(link => {
      link.href = link.getAttribute('href') + '.html';
    });
    document.querySelectorAll('a[href="./"], a[href^="./#"]').forEach(link => {
      link.href = 'index.html' + link.hash;
    });
  }

  const narrow = matchMedia('(max-width:58rem)');
  const reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const menu = document.querySelector('.toggle');
  const header = document.querySelector('header');
  function setMenu(open) {
    if (menu.getAttribute('aria-expanded')===String(open)) return;
    menu.setAttribute('aria-expanded',String(open));
    menu.textContent = open ? 'Close' : 'Menu';
  }
  function fitMenu() {
    menu.hidden = !narrow.matches;
    setMenu(false);
  }
  fitMenu();
  narrow.addEventListener('change',fitMenu);
  menu.addEventListener('click',() => setMenu(menu.getAttribute('aria-expanded')!=='true'));
  document.addEventListener('click',e => {
    if (e.target.closest('a') || !header.contains(e.target)) setMenu(false);
  });
  header.addEventListener('focusout',event=>{
    if(event.relatedTarget && !header.contains(event.relatedTarget)) setMenu(false);
  });
  header.addEventListener('keydown',e => {
    if(e.key==='Escape' && !menu.hidden) {setMenu(false); menu.focus()}
  });

  // Moon Club's role picker. Keep the block steady even with unequal copy lengths.
  const team = document.querySelector('.team');
  if (!team) return;
  const roles = team.querySelector('.roles');
  const work = team.querySelector('.work');
  const articles = [...work.children];
  const buttons = [...roles.children];
  let index = 0, origin;
  function show(next) {
    const from = index;
    index = Math.min(buttons.length-1,Math.max(0,next));
    roles.style.setProperty('--shift',100*index+'%');
    buttons.forEach((button,i)=>{
      button.setAttribute('aria-pressed',String(i===index));
      articles[i].inert=i!==index;
      articles[i].setAttribute('aria-hidden',String(i!==index));
    });
    if(!reduced.matches && window.anime && index!==from) {
      anime.animate(articles[index],{x:[Math.sign(index-from)*24,0],opacity:[.4,1],duration:300,ease:'out(3)'});
    }
  }
  roles.hidden=false;
  team.classList.add('enabled');
  buttons.forEach((b,i)=>b.addEventListener('click',()=>show(i)));
  show(0);
  work.addEventListener('pointerdown',e=>{
    if(e.pointerType!=='mouse' && e.isPrimary && !e.target.closest('a'))origin={x:e.clientX,y:e.clientY};
  });
  work.addEventListener('pointercancel',()=>{origin=null});
  work.addEventListener('pointerup',e=>{
    if(!origin)return;
    const dx=e.clientX-origin.x,dy=e.clientY-origin.y;
    if(Math.abs(dx)>Math.max(35,1.4*Math.abs(dy))) show(index-Math.sign(dx));
    origin=null;
  });
})();

