/* ZenFit core engine: nav, global motion system, sliding tabs, spotlight cards, counters, forms & program detail */
(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (!reduceMotion) document.documentElement.classList.add('zf-anim-ready');

  // 0. Brand Logo Preloader (full animation on first visit & page reload; skips mid-session tab hops)
  const navEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isReload = navEntry?.type === 'reload';
  const hasSeenLoader = (() => {
    try { return sessionStorage.getItem('zenfit_loader_seen') === '1'; } catch { return false; }
  })();
  if (!reduceMotion && (!hasSeenLoader || isReload)) {
    try { sessionStorage.setItem('zenfit_loader_seen', '1'); } catch {}
    const loader = document.createElement('div');
    loader.id = 'zfLoader';
    loader.className = 'zf-loader';
    loader.setAttribute('role', 'status');
    loader.setAttribute('aria-label', 'Loading ZenFit');
    loader.innerHTML = `
      <div class="zf-loader-glow" aria-hidden="true"></div>
      <div class="zf-loader-inner">
        <div class="zf-loader-emblem">
          <span class="zf-loader-ring" aria-hidden="true"></span>
          <span class="zf-loader-ring zf-loader-ring-2" aria-hidden="true"></span>
          <svg class="zf-loader-logo" viewBox="0 0 32 32" width="68" height="68" fill="none" aria-hidden="true">
            <path class="zf-loader-wave" d="M4 18c3-7 7-7 10 0s7 7 10 0 3-4 4-2" stroke="#baff35" stroke-width="2.9" stroke-linecap="round"/>
            <circle class="zf-loader-dot" cx="25.5" cy="8.5" r="2.5" fill="#baff35"/>
          </svg>
        </div>
        <div class="zf-loader-brand">Zen<span>Fit</span></div>
        <div class="zf-loader-tagline">MOVE &middot; RECOVER &middot; GROW</div>
        <div class="zf-loader-bar-wrap">
          <div class="zf-loader-track"><div class="zf-loader-fill" id="zfLoaderFill"></div></div>
          <span class="zf-loader-pct" id="zfLoaderPct">00%</span>
        </div>
      </div>`;
    document.body.classList.add('zf-is-loading');
    document.body.prepend(loader);

    const fill = document.getElementById('zfLoaderFill');
    const pctEl = document.getElementById('zfLoaderPct');
    let progress = 0;
    let ready = document.readyState === 'complete';
    let dismissed = false;
    const minDuration = 1250;
    const startTime = performance.now();

    window.addEventListener('load', () => { ready = true; }, { once: true });

    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      if (fill) fill.style.width = '100%';
      if (pctEl) pctEl.textContent = '100%';
      loader.classList.add('is-done');
      document.body.classList.remove('zf-is-loading');
      window.setTimeout(() => loader.remove(), 820);
    };

    const tick = (now) => {
      if (dismissed) return;
      const elapsed = now - startTime;
      const target = ready ? Math.min(100, (elapsed / minDuration) * 100) : Math.min(88, (elapsed / minDuration) * 88);
      progress += (target - progress) * 0.22;
      if (elapsed >= minDuration && ready) {
        dismiss();
        return;
      }
      const rounded = Math.min(99, Math.round(progress));
      if (fill) fill.style.width = `${rounded}%`;
      if (pctEl) pctEl.textContent = `${String(rounded).padStart(2, '0')}%`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);

    // Failsafe so slow external assets never trap the visitor
    window.setTimeout(() => { ready = true; dismiss(); }, 2800);
  }

  // 1. Header scroll state & mobile navigation
  const header = $('.site-header');
  const toggle = $('#mobileToggle');
  const mobileNav = $('#mobileNav');

  const setMobileOpen = (open) => {
    if (!toggle || !mobileNav) return;
    mobileNav.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    mobileNav.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('nav-open', open);
  };

  if (toggle && mobileNav) {
    mobileNav.setAttribute('aria-hidden', String(!mobileNav.classList.contains('is-open')));
    toggle.addEventListener('click', () => setMobileOpen(!mobileNav.classList.contains('is-open')));
    $$('a', mobileNav).forEach((link) => link.addEventListener('click', () => setMobileOpen(false)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && mobileNav.classList.contains('is-open')) {
        setMobileOpen(false);
        toggle.focus();
      }
    });
  }

  // Active nav highlighting & aria-current
  const currentPage = document.body.dataset.page;
  const navLinks = $$('[data-nav]');
  navLinks.forEach((link) => {
    const active = link.dataset.nav === currentPage;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });

  // 2. Sliding Desktop Nav Underline Indicator
  const desktopNav = $('.desktop-nav');
  if (desktopNav && !reduceMotion) {
    const indicator = document.createElement('span');
    indicator.className = 'zf-nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    desktopNav.append(indicator);

    const moveIndicator = (target) => {
      if (!target) { indicator.style.opacity = '0'; return; }
      const navRect = desktopNav.getBoundingClientRect();
      const linkRect = target.getBoundingClientRect();
      indicator.style.width = `${linkRect.width}px`;
      indicator.style.transform = `translate3d(${linkRect.left - navRect.left}px, 0, 0)`;
      indicator.style.opacity = '1';
    };

    const getActive = () => $('.desktop-nav a.active') || null;
    const syncActive = () => requestAnimationFrame(() => moveIndicator(getActive()));
    syncActive();
    window.addEventListener('resize', syncActive, { passive: true });
    window.addEventListener('load', syncActive, { once: true });
    $$('a', desktopNav).forEach((link) => {
      link.addEventListener('mouseenter', () => moveIndicator(link));
      link.addEventListener('focus', () => moveIndicator(link));
    });
    desktopNav.addEventListener('mouseleave', () => moveIndicator(getActive()));
    desktopNav.addEventListener('focusout', () => moveIndicator(getActive()));
  }

  // 3. Top Scroll Progress Bar & Header Scrolled Class (single rAF scroll loop)
  const progressBar = document.createElement('div');
  progressBar.className = 'zf-scroll-progress';
  progressBar.setAttribute('aria-hidden', 'true');
  document.body.prepend(progressBar);

  let scrollTick = false;
  const updateScrollUI = () => {
    scrollTick = false;
    const y = window.scrollY;
    header?.classList.toggle('is-scrolled', y > 24);
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0, y / max));
    progressBar.style.transform = `scaleX(${ratio.toFixed(4)})`;
  };
  window.addEventListener('scroll', () => {
    if (!scrollTick) {
      scrollTick = true;
      requestAnimationFrame(updateScrollUI);
    }
  }, { passive: true });
  updateScrollUI();

  // 4. Universal Staggered Scroll Reveals across all pages
  const revealSelector = [
    '.zf-strip-item',
    '.home-programs-top',
    '.zen-program-card',
    '.home-programs-footer',
    '.wellness-visual-column',
    '.wellness-copy-column',
    '.wellness-glass-benefit',
    '.schedule-heading',
    '.schedule-panel',
    '.zen-cta',
    '.page-hero',
    '.simple-hero',
    '.about-story-copy',
    '.about-story-photo',
    '.about-real-life-image',
    '.about-real-life-copy',
    '.about-focus-strip > div',
    '.about-mission-card',
    '.about-values-list article',
    '.about-cta',
    '.membership-plan',
    '.benefits-heading',
    '.benefit-item',
    '.membership-join__image',
    '.membership-join__copy',
    '.journal-featured',
    '.journal-card',
    '.trending-panel',
    '.journal-newsletter',
    '.trainer-card',
    '.featured-trainer',
    '.wellness-card',
    '.wellness-habit-grid article',
    '.wellness-journey-copy',
    '.value-card',
    '.contact-detail',
    '.form-card',
    '.trial-image',
    '.article-detail',
    '.detail-hero',
    '.detail-body'
  ].join(',');

  const revealTargets = $$(revealSelector).filter((el) => !el.closest('#programs-root') && !el.closest('#community-react-root'));
  if (!reduceMotion && 'IntersectionObserver' in window) {
    // Group siblings for crisp stagger delays
    const parentCounts = new WeakMap();
    revealTargets.forEach((el) => {
      if (el.hasAttribute('data-zf-anim')) return;
      const parent = el.parentElement;
      const idx = parent ? (parentCounts.get(parent) || 0) : 0;
      if (parent) parentCounts.set(parent, idx + 1);
      const delay = Math.min(idx, 5) * 65;
      el.setAttribute('data-zf-anim', el.matches('.zen-program-card,.membership-plan,.trainer-card,.journal-card,.wellness-card') ? 'scale' : 'up');
      if (delay) el.style.setProperty('--zf-delay', `${delay}ms`);
    });

    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' });

    revealTargets.forEach((el) => io.observe(el));

    // Safety fallback: ensure elements near/above fold always reveal quickly
    window.setTimeout(() => {
      revealTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 1.1) el.classList.add('is-inview');
      });
    }, 650);
  } else {
    revealTargets.forEach((el) => el.classList.add('is-inview'));
  }

  // 5. Cursor-tracking Spotlight Glow on Cards (GPU CSS vars only)
  if (finePointer && !reduceMotion) {
    const cardSelector = '.zen-program-card,.trainer-card,.journal-card,.membership-plan,.value-card,.about-mission-card,.wellness-card';
    document.addEventListener('pointermove', (event) => {
      const card = event.target.closest?.(cardSelector);
      if (!card) return;
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
      card.style.setProperty('--my', `${event.clientY - rect.top}px`);
    }, { passive: true });
  }

  // 6. Sliding Pill Helper (reused by Schedule Tabs & Journal Filters)
  const attachSlidingPill = (container, itemSelector, activeSelector) => {
    if (!container || reduceMotion) return () => {};
    const pill = document.createElement('span');
    pill.className = 'zf-tab-pill';
    pill.setAttribute('aria-hidden', 'true');
    container.prepend(pill);
    container.classList.add('has-pill');

    const sync = () => {
      const active = container.querySelector(activeSelector);
      if (!active) { pill.style.opacity = '0'; return; }
      pill.style.opacity = '1';
      pill.style.width = `${active.offsetWidth}px`;
      pill.style.height = `${active.offsetHeight}px`;
      pill.style.transform = `translate3d(${active.offsetLeft}px, ${active.offsetTop}px, 0)`;
    };
    requestAnimationFrame(sync);
    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('load', sync, { once: true });
    return sync;
  };
  window.__zfAttachSlidingPill = attachSlidingPill;

  // 7. Animated Number Counters (+42%, 25+, 15+, 10K+)
  const countElements = [...$$('[data-wellness-count]'), ...$$('.trainers-hero-stats strong')];
  if (countElements.length && !reduceMotion && 'IntersectionObserver' in window) {
    const animateNumber = (el) => {
      if (el.dataset.counted) return;
      el.dataset.counted = '1';
      const raw = el.dataset.wellnessCount || el.textContent.trim();
      const match = raw.match(/^(\d+)(.*)$/);
      if (!match) return;
      const target = Number(match[1]);
      const suffix = match[2] || '';
      const duration = 1200;
      const start = performance.now();
      const step = (now) => {
        const t = Math.min(1, (now - start) / duration);
        const eased = 1 - Math.pow(1 - t, 3);
        el.textContent = `${Math.round(target * eased)}${suffix}`;
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };
    const counterObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateNumber(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    countElements.forEach((el) => counterObserver.observe(el));
  }

  // 8. Smooth Same-Origin Page Exit Transition
  if (!reduceMotion) {
    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link) return;
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
      const href = link.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || link.target === '_blank' || link.hasAttribute('download')) return;
      let targetUrl;
      try { targetUrl = new URL(link.href, location.href); } catch { return; }
      if (targetUrl.origin !== location.origin) return;
      if (targetUrl.pathname === location.pathname && targetUrl.search === location.search) return;
      event.preventDefault();
      document.documentElement.classList.add('zf-page-leaving');
      window.setTimeout(() => { location.href = targetUrl.href; }, 190);
    });
    window.addEventListener('pageshow', () => document.documentElement.classList.remove('zf-page-leaving'));
  }

  // 9. Homepage Weekly Schedule Tabs with Sliding Pill & Staggered Rows
  const schedule = {
    0: [['07:00 AM', 'Morning Flow', 'Yoga · Studio A', 'All levels'], ['09:30 AM', 'Strength Foundations', 'Strength · Studio B', 'Beginner'], ['06:00 PM', 'Power Circuit', 'Functional · Studio B', 'Intermediate']],
    1: [['07:30 AM', 'Mobility Reset', 'Recovery · Studio A', 'All levels'], ['05:30 PM', 'Full Body Strength', 'Strength · Studio B', 'All levels'], ['07:00 PM', 'Evening Calm', 'Yoga · Studio A', 'All levels']],
    2: [['07:00 AM', 'Sunrise Yoga', 'Yoga · Studio A', 'All levels'], ['12:00 PM', 'Core & Balance', 'Functional · Studio B', 'Intermediate'], ['06:30 PM', 'Strength Club', 'Strength · Studio B', 'Advanced']],
    3: [['08:00 AM', 'Stretch & Restore', 'Recovery · Studio A', 'All levels'], ['05:30 PM', 'Athletic Conditioning', 'Functional · Studio B', 'Intermediate'], ['07:00 PM', 'Slow Flow', 'Yoga · Studio A', 'All levels']],
    4: [['07:00 AM', 'Full Body Flow', 'Functional · Studio B', 'All levels'], ['05:00 PM', 'Strength Foundations', 'Strength · Studio B', 'Beginner'], ['06:30 PM', 'Friday Unwind', 'Yoga · Studio A', 'All levels']]
  };
  const scheduleRows = $('#scheduleRows');
  const scheduleDays = $('.schedule-days');
  const dayButtons = $$('[data-day]');
  const syncSchedulePill = attachSlidingPill(scheduleDays, 'button', 'button.active');

  dayButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      dayButtons.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      syncSchedulePill();
      if (scheduleRows && schedule[btn.dataset.day]) {
        scheduleRows.innerHTML = schedule[btn.dataset.day]
          .map((x, i) => `<div class="schedule-row zf-row-enter" style="--zf-delay:${i * 55}ms"><span class="schedule-time">◷ ${x[0]}</span><div class="schedule-class"><strong>${x[1]}</strong><small>${x[2]}</small></div><span class="schedule-level">${x[3]}</span><a href="free-trial.html?program=${encodeURIComponent(x[1])}" aria-label="Book ${x[1]}">↗</a></div>`)
          .join('');
      }
    });
  });

  // 10. Program Detail Dynamic Rendering (covers ALL slugs from both Home & Programs React app, using fast local art)
  const progAssets = import.meta.glob('../assets/images/prog-*.jpg', { eager: true, import: 'default' });
  const progImg = (name) => progAssets[`../assets/images/${name}`] || `assets/images/${name}`;
  const programs = [
    ['strength-building', 'Strength Building', 'Strength', 'All levels', '8 weeks · 45–60 min', 'Build lean muscle, increase strength, and improve overall power with structured progressive training.', progImg('prog-strength.jpg')],
    ['strength-training', 'Strength Training', 'Strength', 'All levels', '45–60 min', 'Build strength, improve technique and feel more capable with progressive training.', progImg('prog-strength.jpg')],
    ['fat-loss', 'Fat Loss Program', 'Fat Loss', 'Beginner+', '6 weeks · 40–50 min', 'Burn calories, build lasting consistency, and feel lighter and stronger week after week.', progImg('prog-fatloss.jpg')],
    ['mobility-flexibility', 'Mobility & Flexibility', 'Mobility', 'All levels', '4 weeks · 30–45 min', 'Improve flexibility, posture, and joint health with calm, guided mobility flows.', progImg('prog-mobility.jpg')],
    ['yoga-flexibility', 'Yoga & Flexibility', 'Mind & Body', 'Beginner friendly', '30–45 min', 'Move with intention, improve mobility and create space to reset.', progImg('prog-mobility.jpg')],
    ['functional-strength', 'Functional Strength', 'Functional', 'Intermediate', '6 weeks · 40–50 min', 'Train real-world movement patterns for better balance, stability, and everyday strength.', progImg('prog-journey-train.jpg')],
    ['functional-fitness', 'Functional Fitness', 'Functional', 'All levels', '40–50 min', 'Train everyday movement patterns with balanced, practical workouts.', progImg('prog-journey-train.jpg')],
    ['hiit-conditioning', 'HIIT & Conditioning', 'Cardio', 'Intermediate', '25–35 min', 'Short, focused intervals to challenge your stamina and energy.', progImg('prog-hiit.jpg')],
    ['mind-wellness', 'Mind & Wellness', 'Wellness', 'All levels', '4 weeks · 20 min/day', 'Calm the nervous system, deepen sleep, and recharge focus with gentle daily recovery rituals.', progImg('prog-mind.jpg')],
    ['personal-training', 'Personal Training', 'Coaching', 'Personalised', '45–60 min', 'One-to-one coaching shaped around your goals, experience and schedule.', progImg('prog-cta-bg.jpg')],
    ['home-workouts', 'Home Workouts', 'Home Fitness', 'Beginner+', '4 weeks · 25–35 min', 'Stay consistent anywhere with effective bodyweight and minimal-equipment routines.', progImg('prog-journey-progress.jpg')],
    ['nutrition-lifestyle', 'Nutrition & Lifestyle', 'Lifestyle', 'All levels', 'Ongoing guidance', 'Build practical eating and recovery habits that fuel performance and fit real life.', progImg('prog-nutrition.jpg')],
    ['mobility-recovery', 'Mobility & Recovery', 'Recovery', 'All levels', '20–35 min', 'Support your training with mobility, stretching and intentional recovery.', progImg('prog-journey-recover.jpg')]
  ];

  if (location.pathname.endsWith('program-detail.html')) {
    const slug = new URLSearchParams(location.search).get('slug');
    const p = programs.find((x) => x[0] === slug);
    const main = $('.route-main');
    if (p && main) {
      document.title = `${p[1]} | ZenFit`;
      main.innerHTML = `<div class="page"><section class="detail-hero section-wrap is-inview"><div class="detail-copy"><a href="programs.html" class="back-link">← All programs</a><span class="eyebrow"><i></i> ZENFIT PROGRAM</span><h1>${p[1].split(' ')[0]}<br><em>${p[1].split(' ').slice(1).join(' ')}</em></h1><p>${p[5]}</p><div class="detail-meta"><span>◷ ${p[4]}</span><span>◎ ${p[3]}</span></div><a class="btn btn-dark" href="free-trial.html?program=${encodeURIComponent(p[1])}">Start Your Journey</a></div><img src="${p[6]}" alt="${p[1]}"></section><section class="section-wrap detail-body is-inview"><div><h2>Move better, <em>feel stronger.</em></h2><p>Our ${p[1].toLowerCase()} experience is designed to help you build consistency, confidence and a stronger connection with movement. Sessions can be adapted to your experience and goals.</p></div><div class="detail-points"><h2>What to expect</h2><p>✓ Guidance from a supportive coaching team</p><p>✓ Progressions that meet you where you are</p><p>✓ A welcoming, encouraging environment</p><p>✓ A balanced approach to long-term progress</p></div></section></div>`;
    }
  }

  // 11. Free Trial Plan / Program Query Param Pre-Selection
  const params = new URLSearchParams(location.search);
  const selectedPlan = params.get('plan');
  const selectedProgram = params.get('program');
  const planBanner = $('#selectedPlanBanner');
  if (planBanner && (selectedPlan || selectedProgram)) {
    planBanner.textContent = selectedPlan
      ? `Selected plan: ${selectedPlan} Membership`
      : `Selected program: ${selectedProgram}`;
    planBanner.hidden = false;
  }
  const interestSelect = $('#trialInterest');
  if (interestSelect && selectedProgram) {
    const lower = selectedProgram.toLowerCase();
    const match = [...interestSelect.options].find((opt) => lower.includes(opt.textContent.toLowerCase().split(' ')[0]));
    if (match) interestSelect.value = match.value;
  }

  // 12. Unified Form Handler (inline confirmation + email-draft link)
  const recipient = 'hello@zenfit.in';
  const showFormFeedback = (node, text, mailtoHref) => {
    if (!node) return;
    node.replaceChildren();
    node.append(document.createTextNode(text + ' '));
    if (mailtoHref) {
      const link = document.createElement('a');
      link.href = mailtoHref;
      link.textContent = 'Open in email app →';
      link.style.cssText = 'color:inherit;font-weight:700;text-decoration:underline;text-underline-offset:3px;';
      node.append(link);
    }
  };

  const bindForm = (formId, messageId, buildEmail) => {
    const form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const data = new FormData(form);
      const email = String(data.get('email') || '').trim();
      const { subject, lines, message } = buildEmail(data, email);
      const mailto = `mailto:${recipient}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\n'))}`;
      showFormFeedback(document.getElementById(messageId), message, mailto);
      form.reset();
    });
  };

  bindForm('trialForm', 'trialMessage', (data, email) => ({
    subject: selectedPlan ? `ZenFit free trial request (${selectedPlan} plan)` : 'ZenFit free trial request',
    lines: [
      `Name: ${data.get('name') || ''}`,
      `Email: ${email}`,
      `Phone: ${data.get('phone') || ''}`,
      `Plan: ${selectedPlan || 'Free Trial'}`,
      `Interested in: ${data.get('interest') || ''}`,
      `Contact permission: ${data.has('consent') ? 'Yes' : 'Not selected'}`
    ],
    message: 'Request prepared! Send it directly via your email app.'
  }));

  bindForm('contactForm', 'contactMessage', (data, email) => ({
    subject: 'ZenFit contact message',
    lines: [`Name: ${data.get('name') || ''}`, `Email: ${email}`, '', String(data.get('message') || '')],
    message: 'Message ready! Deliver it directly via your email app.'
  }));

  bindForm('footerNewsletter', 'newsletterMessage', (_data, email) => ({
    subject: 'ZenFit newsletter subscription',
    lines: [`Please add this email to the ZenFit newsletter: ${email}`],
    message: 'Thanks for joining ZenFit! Confirm subscription:'
  }));

  // 13. Global Animated Footer System (stagger reveal, spotlight, watermark & back-to-top)
  const footer = $('.footer.closing-footer');
  if (footer) {
    // Giant subtle drifting watermark behind columns
    if (!$('.zf-footer-watermark', footer)) {
      const wm = document.createElement('div');
      wm.className = 'zf-footer-watermark';
      wm.setAttribute('aria-hidden', 'true');
      wm.textContent = 'ZENFIT';
      footer.append(wm);
    }

    // Animated Back to Top chip inside bottom legal bar
    const footerBottom = $('.closing-footer-bottom', footer);
    if (footerBottom && !$('.zf-footer-top', footerBottom)) {
      const topBtn = document.createElement('button');
      topBtn.type = 'button';
      topBtn.className = 'zf-footer-top';
      topBtn.setAttribute('aria-label', 'Back to top');
      topBtn.innerHTML = `<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="m6 11 6-6 6 6"/></svg><span>Top</span>`;
      topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
      footerBottom.append(topBtn);
    }

    // Cursor spotlight aura across footer
    if (finePointer && !reduceMotion) {
      footer.addEventListener('pointermove', (e) => {
        const r = footer.getBoundingClientRect();
        const x = (((e.clientX - r.left) / r.width) * 100).toFixed(1);
        const y = (((e.clientY - r.top) / r.height) * 100).toFixed(1);
        footer.style.setProperty('--zf-fx', `${x}%`);
        footer.style.setProperty('--zf-fy', `${y}%`);
      });
    }

    // Scroll-triggered staggered entrance (with instant fallback if IO unavailable)
    if (reduceMotion || !('IntersectionObserver' in window)) {
      footer.classList.add('is-footer-visible');
    } else {
      const io = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          footer.classList.add('is-footer-visible');
          io.disconnect();
        }
      }, { threshold: 0.12 });
      io.observe(footer);
    }
  }
})();
