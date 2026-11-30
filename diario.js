(() => {
  const menu = document.querySelector('.menu-toggle');
  const navigation = document.querySelector('#navigation');
  const motionButton = document.querySelector('#motion-toggle');
  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  let motionEnabled = !preference.matches;
  let motionContext;
  let filterAnimation;

  function closeMenu() {
    menu.setAttribute('aria-expanded', 'false');
    navigation.classList.remove('open');
  }
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', String(open));
    navigation.classList.toggle('open', open);
  });
  navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && navigation.classList.contains('open')) {
      closeMenu();
      menu.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!event.target.closest('.header')) closeMenu();
  });
  window.matchMedia('(min-width: 801px)').addEventListener('change', closeMenu);

  function startMotion() {
    motionContext?.revert();
    if (!motionEnabled || !window.gsap) return;
    gsap.registerPlugin(ScrollTrigger, Flip);
    motionContext = gsap.context(() => {
      // The family portraits settle into their album positions.
      gsap.from('.family-portrait', {y: 24, stagger: .08, duration: .9, ease: 'power3.out'});
      gsap.from('.hero-center', {y: 16, duration: .85, ease: 'power3.out', delay: .08});
      gsap.from('.meet-photos .polaroid', {
        y: 30, stagger: .09, duration: .85, ease: 'power3.out',
        scrollTrigger: {trigger: '.meet-photos', start: 'top 88%', once: true}
      });
      gsap.from('.game-postcard', {
        rotation: 7, y: 22, duration: .9, ease: 'power3.out',
        scrollTrigger: {trigger: '.game-invitation', start: 'top 88%', once: true}
      });
    });
  }
  function syncMotion() {
    document.body.classList.toggle('motion-paused', !motionEnabled);
    motionButton.setAttribute('aria-pressed', String(motionEnabled));
    motionButton.textContent = motionEnabled ? 'Pausar movimiento' : 'Activar movimiento';
    if (!motionEnabled) filterAnimation?.kill();
    startMotion();
  }
  motionButton.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    syncMotion();
  });
  preference.addEventListener('change', event => {
    motionEnabled = !event.matches;
    syncMotion();
  });

  let scrollQueued = false;
  const progress = document.querySelector('.reading-line span');
  function updateProgress() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
    scrollQueued = false;
  }
  window.addEventListener('scroll', () => {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(updateProgress);
  }, {passive: true});
  syncMotion();
  updateProgress();
})();
