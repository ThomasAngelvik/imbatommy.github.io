const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav');
const mobileViewport = window.matchMedia('(max-width: 660px)');

function setMenuOpen(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  navigation.hidden = mobileViewport.matches && !open;
}

function updateNavigation() {
  menuButton.hidden = !mobileViewport.matches;
  setMenuOpen(false);
}

menuButton.addEventListener('click', () => {
  setMenuOpen(menuButton.getAttribute('aria-expanded') === 'false');
});

navigation.addEventListener('click', (event) => {
  if (mobileViewport.matches && event.target.closest('a')) {
    const target = document.getElementById(event.target.closest('a').hash.slice(1));
    if (target) {
      target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
    }
    setMenuOpen(false);
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuButton.focus();
  }
});

mobileViewport.addEventListener('change', updateNavigation);
updateNavigation();

(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => [...document.querySelectorAll(sel)];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const press = (items, active) => items.forEach(el => el.setAttribute('aria-pressed', String(el === active)));
  all('dialog').forEach(dialog => {
    dialog.querySelector('.dismiss').onclick = () => dialog.close();
    dialog.onclick = event => {
      if (event.target !== dialog) return;
      const r = dialog.getBoundingClientRect();
      if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
    };
  });
  // Reveal once. Subsequent visits and repeated controls stay quick.
  const photo = $('.wheel-image');
  const seen = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return;
    photo.classList.add('reveal');
    seen.disconnect();
  }, {threshold:.12});
  seen.observe(photo);
  const wheel = $('#wheel');
  $('.inspect').hidden = false;
  $('.inspect').onclick = () => {
    const start = photo.getBoundingClientRect();
    wheel.showModal();
    const end = wheel.getBoundingClientRect();
    if (!motion.matches) wheel.animate([
      {transformOrigin:'top left',transform:'translate('+(start.left-end.left)+'px,'+(start.top-end.top)+'px) scale('+start.width/end.width+')'},
      {transformOrigin:'top left',transform:'none'}
    ],{duration:240,easing:'cubic-bezier(.2,.8,.25,1)'});
  };
  const parts = all('.markers button');
  const descriptions = [
    $('#part-text').textContent,
    'The hub connects the wheel to the axle. The spokes carry loads between the hub and the outer rim.',
    'The spring lets the wheel move up and down as it crosses rocks, helping the tread stay in contact with the ground.'
  ];
  parts.forEach((part,i) => part.onclick = () => {
    press(parts,part);
    $('#wheel-heading').textContent = part.getAttribute('aria-label');
    $('#part-text').textContent = descriptions[i];
  });
  $('.paths').hidden = false;
  $('#copy').hidden = false;
  const interests = all('[data-interest]');
  const email = $('#email-address').textContent;
  const studentPitch = $('#pitch').textContent;
  interests.forEach(button => button.onclick = () => {
    press(interests,button);
    const student = button.dataset.interest === 'join';
    $('#pitch').textContent = student ? studentPitch : 'Have access to a workshop, materials or technical expertise? Tell us how you’d like to support the rover project.';
    $('#mail').href = 'mailto:'+email+'?subject='+encodeURIComponent(student ? 'Joining UiS MoonLab' : 'Collaborating with UiS MoonLab');
  });
  const copy = $('#copy');
  const label = copy.querySelector('[aria-live]');
  let timer;
  copy.onclick = async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(email);
      label.textContent = 'Copied';
      copy.classList.add('done');
    } catch {
      const range = document.createRange();
      range.selectNodeContents($('#email-address'));
      getSelection().removeAllRanges();
      getSelection().addRange(range);
      label.textContent = 'Copy manually';
    }
    timer = setTimeout(() => {
      copy.classList.remove('done');
      label.textContent = 'Copy email';
    },2200);
  };
})();
