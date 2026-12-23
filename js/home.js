/* ZenFit homepage interactions: hero slider, athlete carousel, motion reveals, wellness & cinematic stages */

// 1. Hero copy slider
(() => {
  const hero = document.querySelector('.zf-hero-slider');
  if (!hero) return;
  const copy = hero.querySelector('.zf-slide-copy');
  const title = hero.querySelector('#hero-title');
  const description = hero.querySelector('#heroDescription');
  const kicker = hero.querySelector('#heroKicker');
  const dots = [...hero.querySelectorAll('[data-hero-dot]')];
  const progress = [...hero.querySelectorAll('[data-hero-progress]')];
  const slides = [
    {
      kicker: 'COMPLETE FITNESS CLUB',
      title: 'Stronger<br>Healthier<br>Happier <em>You.</em>',
      description: 'Train smart, build strength, improve wellness and stay consistent with expert guidance, modern facilities and a community that keeps you going.'
    },
    {
      kicker: 'TRAIN WITH PURPOSE',
      title: 'Build Power.<br>Burn Fat.<br><em>Feel Better.</em>',
      description: 'Make every session count with focused strength work, smart conditioning and coaching that helps you move towards your goals.'
    },
    {
      kicker: 'MOVE WELL. LIVE WELL.',
      title: 'Find Balance.<br>Move Freely.<br><em>Live Strong.</em>',
      description: 'Pair mobility, recovery and mindful movement with a routine that fits real life. Build healthy habits that last beyond the gym.'
    }
  ];
  let active = 0;
  let timer = 0;
  let startX = 0;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function showSlide(index) {
    active = (index + slides.length) % slides.length;
    const slide = slides[active];
    copy?.classList.add('is-changing');
    window.setTimeout(() => {
      if (title) title.innerHTML = slide.title;
      if (description) description.textContent = slide.description;
      if (kicker) kicker.textContent = slide.kicker;
      copy?.classList.remove('is-changing');
    }, 180);
    dots.forEach((button, i) => button.setAttribute('aria-current', String(i === active)));
    progress.forEach((button, i) => button.setAttribute('aria-current', String(i === active)));
  }
  function stop() { if (timer) window.clearInterval(timer); timer = 0; }
  function start() {
    stop();
    if (!reduceMotion && !document.hidden) timer = window.setInterval(() => showSlide(active + 1), 6500);
  }
  hero.querySelector('#heroPrev')?.addEventListener('click', () => { showSlide(active - 1); start(); });
  hero.querySelector('#heroNext')?.addEventListener('click', () => { showSlide(active + 1); start(); });
  [...dots, ...progress].forEach((button) => button.addEventListener('click', () => {
    showSlide(Number(button.dataset.heroDot ?? button.dataset.heroProgress));
    start();
  }));
  hero.addEventListener('mouseenter', () => { hero.classList.add('is-paused'); stop(); });
  hero.addEventListener('mouseleave', () => { hero.classList.remove('is-paused'); start(); });
  hero.addEventListener('focusin', () => { hero.classList.add('is-paused'); stop(); });
  hero.addEventListener('focusout', () => { hero.classList.remove('is-paused'); start(); });
  hero.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { showSlide(active - 1); start(); }
    if (event.key === 'ArrowRight') { showSlide(active + 1); start(); }
  });
  hero.addEventListener('touchstart', (event) => { startX = event.changedTouches[0].clientX; }, { passive: true });
  hero.addEventListener('touchend', (event) => {
    const delta = event.changedTouches[0].clientX - startX;
    if (Math.abs(delta) > 55) { showSlide(active + (delta < 0 ? 1 : -1)); start(); }
  }, { passive: true });
  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
})();

// 2. Hero athlete duo rotation
(() => {
  const stage = document.querySelector('.zf-athlete-photo-wrap');
  if (!stage) return;
  const male = stage.querySelector('[data-athlete-slide="male"]');
  const female = stage.querySelector('[data-athlete-slide="female"]');
  if (!male || !female) return;

  const slides = [male, female];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let current = 0;
  let timer = null;
  let disposed = false;

  const setActive = (nextIndex, initial = false) => {
    current = nextIndex;
    slides.forEach((img, index) => {
      const active = index === current;
      img.classList.toggle('is-active', active);
      img.setAttribute('aria-hidden', String(!active));
      img.fetchPriority = active ? 'high' : 'low';
      if (initial || reduceMotion) {
        img.style.opacity = active ? '1' : '0';
        img.style.transform = active ? 'translate3d(-50%,0,0) scale(1)' : 'translate3d(-50%,18px,0) scale(.985)';
      }
    });
  };
  setActive(0, true);
  if (reduceMotion) return;

  const scheduleNext = () => {
    if (disposed) return;
    timer = window.setTimeout(() => {
      if (disposed) return;
      setActive((current + 1) % slides.length);
      scheduleNext();
    }, 4300);
  };
  scheduleNext();
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      disposed = true;
      window.clearTimeout(timer);
    } else if (disposed) {
      disposed = false;
      scheduleNext();
    }
  });
})();

// 3. Scroll reveals & subtle hero pointer parallax
(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = document.querySelector('.zf-hero-slider') || document.querySelector('.clean-hero');
  if (hero) document.body.classList.add('zf-motion-ready');

  const revealTargets = [
    ...document.querySelectorAll('.clean-section, .clean-why, .clean-experience, .clean-schedule, .clean-reviews, .clean-cta')
  ];
  revealTargets.forEach((section) => {
    section.classList.add('zf-reveal');
    section.querySelectorAll('.zen-program-card, .zen-benefit, .experience-item, .schedule-row, .zen-review-card').forEach((card, index) => {
      card.classList.add('zf-stagger-item');
      card.style.setProperty('--zf-stagger', `${Math.min(index, 5) * 75}ms`);
    });
  });

  if (!reduceMotion && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible', 'is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealTargets.forEach((el) => observer.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible', 'is-in'));
  }

  if (hero && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    let frame = 0;
    hero.addEventListener('pointermove', (event) => {
      if (frame) cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();
        const px = (event.clientX - rect.left) / rect.width - 0.5;
        const py = (event.clientY - rect.top) / rect.height - 0.5;
        hero.style.setProperty('--zf-pointer-x', `${(px * 7).toFixed(2)}px`);
        hero.style.setProperty('--zf-pointer-y', `${(py * 5).toFixed(2)}px`);
      });
    }, { passive: true });
    hero.addEventListener('pointerleave', () => {
      hero.style.setProperty('--zf-pointer-x', '0px');
      hero.style.setProperty('--zf-pointer-y', '0px');
    }, { passive: true });
  }
})();

// 4. Interactive wellness glass card stack
(() => {
  const root = document.querySelector('.wellness-immersive');
  if (!root) return;
  const cards = [...root.querySelectorAll('[data-wellness-photo]')];
  const thumbs = [...root.querySelectorAll('[data-wellness-go]')];
  const prev = root.querySelector('.wellness-photo-prev');
  const next = root.querySelector('.wellness-photo-next');
  if (cards.length < 2) return;

  let activeIndex = 0;
  let pulseTimer;

  const render = () => {
    cards.forEach((card, index) => {
      const offset = (index - activeIndex + cards.length) % cards.length;
      const position = offset === 0 ? 'active' : offset <= Math.floor(cards.length / 2) ? 'next' : 'prev';
      card.dataset.position = position;
      card.setAttribute('aria-pressed', String(position === 'active'));
      card.tabIndex = 0;
      card.style.zIndex = position === 'active' ? '5' : position === 'next' ? '3' : '2';
    });
    thumbs.forEach((thumb, index) => {
      const selected = index === activeIndex;
      thumb.classList.toggle('is-active', selected);
      thumb.setAttribute('aria-pressed', String(selected));
    });
  };

  const activate = (index) => {
    const nextIndex = (index + cards.length) % cards.length;
    if (nextIndex === activeIndex) {
      const activeCard = cards[activeIndex];
      activeCard.classList.remove('is-pulsing');
      void activeCard.offsetWidth;
      activeCard.classList.add('is-pulsing');
      window.clearTimeout(pulseTimer);
      pulseTimer = window.setTimeout(() => activeCard.classList.remove('is-pulsing'), 600);
      return;
    }
    activeIndex = nextIndex;
    render();
  };

  cards.forEach((card) => card.addEventListener('click', () => activate(Number(card.dataset.wellnessPhoto))));
  thumbs.forEach((thumb) => thumb.addEventListener('click', () => activate(Number(thumb.dataset.wellnessGo))));
  prev?.addEventListener('click', () => activate(activeIndex - 1));
  next?.addEventListener('click', () => activate(activeIndex + 1));
  root.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') { event.preventDefault(); activate(activeIndex - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); activate(activeIndex + 1); }
  });
  render();

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  const stage = root.querySelector('.wellness-photo-stage');
  if (!reduceMotion && finePointer && stage) {
    root.addEventListener('pointermove', (event) => {
      const rect = root.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      stage.style.transform = `rotateY(${x * 1.8}deg) rotateX(${-y * 1.4}deg)`;
    });
    root.addEventListener('pointerleave', () => { stage.style.transform = ''; });
  }
})();

// 5. Cinematic experience reveals & subtle stage parallax
(() => {
  const section = document.querySelector('.zen-cinematic-experience');
  if (!section) return;
  const revealItems = section.querySelectorAll('[data-zce-reveal]');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.16, rootMargin: '0px 0px -35px 0px' });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  const stage = section.querySelector('.zce-stage');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (stage && !reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let frame = 0;
    stage.addEventListener('pointermove', (event) => {
      const rect = stage.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const athlete = stage.querySelector('.zce-athlete');
        if (athlete) athlete.style.translate = `${x * 8}px ${y * 5}px`;
      });
    });
    stage.addEventListener('pointerleave', () => {
      const athlete = stage.querySelector('.zce-athlete');
      if (athlete) athlete.style.translate = '';
    });
  }
})();
