/* ZenFit Journal: listing filters, search, pagination, newsletter & article detail */

// Journal index page
(() => {
  const grid = document.getElementById('journalGrid');
  if (!grid) return;
  const cards = [...grid.querySelectorAll('.journal-card')];
  const filters = [...document.querySelectorAll('.journal-filter')];
  const search = document.getElementById('journalSearch');
  const count = document.getElementById('articleCount');
  const empty = document.getElementById('journalEmpty');
  const pagination = document.querySelector('.journal-pagination');
  const pageSize = 3;
  let activeFilter = 'all';
  let query = '';
  let page = 1;
  let visibleCards = cards;

  const categoriesBar = document.querySelector('.journal-categories');
  const syncJournalPill = window.__zfAttachSlidingPill
    ? window.__zfAttachSlidingPill(categoriesBar, '.journal-filter', '.journal-filter.is-active')
    : () => {};

  function render(animate = false) {
    visibleCards = cards.filter((card) => {
      const categoryMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
      const text = `${card.dataset.search || ''} ${card.textContent}`.toLowerCase();
      return categoryMatch && text.includes(query);
    });
    const pages = Math.max(1, Math.ceil(visibleCards.length / pageSize));
    page = Math.min(page, pages);
    cards.forEach((card) => { card.hidden = true; card.classList.remove('zf-row-enter'); });
    const slice = visibleCards.slice((page - 1) * pageSize, page * pageSize);
    slice.forEach((card, idx) => {
      card.hidden = false;
      if (animate) {
        void card.offsetWidth;
        card.style.setProperty('--zf-delay', `${idx * 60}ms`);
        card.classList.add('zf-row-enter');
      }
    });
    if (count) count.textContent = `${String(visibleCards.length).padStart(2, '0')} stories`;
    if (empty) empty.hidden = visibleCards.length !== 0;
    if (pagination) {
      pagination.hidden = visibleCards.length <= pageSize;
      pagination.querySelectorAll('[data-page]').forEach((button) => {
        const value = button.dataset.page;
        if (value === 'prev') button.disabled = page === 1;
        else if (value === 'next') button.disabled = page === pages;
        else {
          const n = Number(value);
          button.hidden = n > pages;
          button.classList.toggle('is-current', n === page);
          if (n === page) button.setAttribute('aria-current', 'page');
          else button.removeAttribute('aria-current');
        }
      });
    }
    syncJournalPill();
  }

  filters.forEach((button) => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter;
    page = 1;
    filters.forEach((item) => {
      const selected = item === button;
      item.classList.toggle('is-active', selected);
      item.setAttribute('aria-pressed', String(selected));
    });
    render(true);
  }));
  search?.addEventListener('input', () => { query = search.value.trim().toLowerCase(); page = 1; render(true); });
  pagination?.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-page]');
    if (!button || button.disabled) return;
    const pages = Math.max(1, Math.ceil(visibleCards.length / pageSize));
    if (button.dataset.page === 'prev') page = Math.max(1, page - 1);
    else if (button.dataset.page === 'next') page = Math.min(pages, page + 1);
    else page = Number(button.dataset.page);
    render(true);
    grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  const newsletter = document.getElementById('journalNewsletter');
  newsletter?.addEventListener('submit', (event) => {
    event.preventDefault();
    const email = document.getElementById('journalEmail');
    if (!email?.reportValidity()) return;
    const msg = document.getElementById('journalNewsletterMessage');
    if (msg) msg.textContent = 'Thanks for subscribing to The Good Read!';
    newsletter.reset();
  });
  render();
})();

// Article detail page (single source of truth, fast local assets)
(() => {
  const title = document.getElementById('articleTitle');
  if (!title) return;
  const articleAssets = import.meta.glob('../assets/images/*.{webp,jpg}', { eager: true, import: 'default' });
  const coverUrl = (name) => articleAssets[`../assets/images/${name}`] || `assets/images/${name}`;
  const stories = {
    routine: {
      category: 'Training',
      title: 'Build a fitness routine you can actually keep',
      intro: 'Small, repeatable choices make a stronger foundation than an all-or-nothing plan.',
      image: coverUrl('zenfit-gym-environment.webp'),
      alt: 'Strength equipment in a modern training space',
      sections: [
        ['Start with a realistic week', 'Choose a number of sessions that fits your current schedule. Two or three consistent workouts are more useful than an ambitious plan you cannot repeat.'],
        ['Keep the basics in your plan', 'Build around strength, cardiovascular movement and time to recover. You can add variety once the routine feels familiar.'],
        ['Make consistency easier', 'Set a regular time, prepare what you need in advance and adjust when life gets busy. Missing a day does not mean you have to abandon the week.']
      ]
    },
    hiit: {
      category: 'Training',
      title: 'HIIT without the hype: making intervals work for you',
      intro: 'Intervals can add variety to a training week when the effort and recovery are matched to your current fitness.',
      image: coverUrl('prog-hiit.jpg'),
      alt: 'Athlete training in a gym',
      sections: [
        ['Start with controlled efforts', 'Use short work periods that let you maintain good movement quality. You do not need to sprint at maximum effort every time.'],
        ['Give recovery equal attention', 'Rest between efforts so your next interval stays controlled. Longer recovery is a useful choice when you are new to interval training.'],
        ['Use it as one part of training', 'A balanced week can include strength work, easier movement and recovery days alongside intervals.']
      ]
    },
    nutrition: {
      category: 'Nutrition',
      title: 'What to eat after a workout',
      intro: 'A satisfying post-workout meal can be simple: include a source of protein, carbohydrates and fluids that suit your day.',
      image: coverUrl('prog-nutrition.jpg'),
      alt: 'Balanced meal with fresh ingredients',
      sections: [
        ['Include protein', 'Foods such as lentils, dairy, tofu, beans, fish or eggs can help you include protein in a meal. Choose what fits your preferences.'],
        ['Add carbohydrates', 'Rice, roti, oats, potatoes and fruit can help replenish energy after activity. The amount depends on your training and appetite.'],
        ['Remember fluids', 'Drink water through the day and replace fluids after a sweaty session. You do not need a complicated recovery drink for every workout.']
      ]
    },
    recovery: {
      category: 'Wellness',
      title: 'Recovery is part of the work',
      intro: 'Rest, mobility and sleep are not separate from training. They help make a routine more sustainable.',
      image: coverUrl('prog-journey-recover.jpg'),
      alt: 'Quiet recovery space',
      sections: [
        ['Plan easier days', 'Alternate demanding sessions with lighter movement or rest. Recovery needs vary with training load, sleep and daily stress.'],
        ['Keep mobility comfortable', 'Gentle mobility work can help you move comfortably. Avoid forcing stretches or pushing through pain.'],
        ['Protect your sleep routine', 'A consistent wind-down and regular sleep schedule can support recovery and everyday energy.']
      ]
    },
    mindfulness: {
      category: 'Wellness',
      title: 'A quieter way to reset after a busy day',
      intro: 'A short pause for breathing and gentle movement can create a useful transition between a busy day and rest.',
      image: coverUrl('well-mindful.jpg'),
      alt: 'Mindful movement outdoors',
      sections: [
        ['Take a short pause', 'Step away from screens for a few minutes and settle into a comfortable position.'],
        ['Breathe at an easy pace', 'Let your breathing stay natural and unforced. The aim is to pause, not to achieve a perfect technique.'],
        ['Add gentle movement', 'A relaxed walk or a few comfortable mobility movements can help you shift pace after sitting for long periods.']
      ]
    },
    habits: {
      category: 'Lifestyle',
      title: 'Healthy habits that fit into real life',
      intro: 'A useful habit is one you can return to on ordinary days, not only when your schedule is perfect.',
      image: coverUrl('prog-journey-progress.jpg'),
      alt: 'Outdoor movement in a green landscape',
      sections: [
        ['Attach movement to your day', 'A walk, stairs or a short mobility break can add activity without needing a separate workout slot.'],
        ['Make the next choice easier', 'Keep water nearby, plan a simple meal and set out what you need for your next session.'],
        ['Focus on repeatable progress', 'Start with one change and give it time to become familiar before adding another.']
      ]
    },
    strength: {
      category: 'Guides',
      title: 'Strength training: start with the basics',
      intro: 'A good starting point is learning a few fundamental movement patterns with a load you can control.',
      image: coverUrl('prog-strength.jpg'),
      alt: 'Strength coach in a gym',
      sections: [
        ['Learn the movement patterns', 'Build familiarity with movements such as squats, hinges, pushes, pulls and carries. Start with a comfortable range of motion.'],
        ['Choose a manageable load', 'Use a weight that lets you maintain control and technique through each repetition. Increase gradually as the movement becomes familiar.'],
        ['Allow time to progress', 'A simple full-body plan repeated consistently can be a strong foundation. Add complexity only when you are ready.']
      ]
    }
  };

  const key = new URLSearchParams(location.search).get('story') || 'routine';
  const story = stories[key] || stories.routine;
  document.title = `${story.title} | ZenFit Journal`;
  title.textContent = story.title;
  const eyebrow = document.querySelector('.article-detail .eyebrow');
  if (eyebrow) eyebrow.innerHTML = `<i></i> ${story.category.toUpperCase()} · ZENFIT JOURNAL`;
  const intro = document.querySelector('.article-intro');
  if (intro) intro.textContent = story.intro;
  const cover = document.querySelector('.article-cover');
  if (cover) { cover.src = story.image; cover.alt = story.alt; }
  const body = document.querySelector('.article-body');
  if (body) body.innerHTML = story.sections.map(([heading, paragraph]) => `<h2>${heading}</h2><p>${paragraph}</p>`).join('');
})();
