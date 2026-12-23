import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const assetMap = import.meta.glob(
  "../assets/images/{trainer-*,prog-strength,prog-fatloss,prog-mobility,prog-hiit,prog-cta-bg,well-mindful}.{webp,jpg}",
  { eager: true, import: "default" }
);
const img = (name) => assetMap[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];

const COACHES = [
  {
    id: "aarav",
    num: "01",
    name: "Aarav Mehta",
    first: "Aarav",
    last: "Mehta",
    role: "Strength & Conditioning",
    shortLabel: "STRENGTH",
    years: "8+",
    rating: "4.9",
    clients: "180+",
    categories: ["Strength", "Conditioning"],
    styles: ["structured", "energetic"],
    goals: ["muscle"],
    tags: ["Strength", "Hypertrophy", "Power"],
    avatar: () => img("trainer-aarav-new.webp"),
    cover: () => img("prog-strength.jpg"),
    alt: "Aarav Mehta strength and conditioning coach performing a controlled dumbbell press",
    bio: "Performance-focused coach helping members build lasting strength, crisp movement mechanics, and athletic confidence with smart, sustainable programming.",
    quote: "Strong technique unlocks every future rep. Master the basics and the numbers follow.",
    certs: ["ACE Certified Personal Trainer", "Strength & Conditioning Specialist", "Olympic Lifting Foundations"],
    slots: ["Mon · 7 AM", "Wed · 6 PM", "Fri · 8 AM"],
    program: "Strength Building",
    dna: [
      { label: "Strength", value: 96 },
      { label: "Conditioning", value: 84 },
      { label: "Mobility", value: 72 },
      { label: "Nutrition", value: 76 },
      { label: "Recovery", value: 78 },
    ],
  },
  {
    id: "riya",
    num: "02",
    name: "Riya Sharma",
    first: "Riya",
    last: "Sharma",
    role: "Weight Loss & Nutrition",
    shortLabel: "FAT LOSS",
    years: "6+",
    rating: "4.9",
    clients: "145+",
    categories: ["Fat Loss", "Strength"],
    styles: ["flexible", "structured"],
    goals: ["fatloss", "wellness"],
    tags: ["Fat Loss", "Nutrition", "Habits"],
    avatar: () => img("trainer-riya-new.webp"),
    cover: () => img("prog-fatloss.jpg"),
    alt: "Athletic trail runner moving through sunlit misty pines for sustainable fat loss",
    bio: "Specializes in sustainable body transformation combining realistic nutrition habits, metabolic strength circuits, and zero-guilt weekly accountability.",
    quote: "The best plan isn't the strictest one — it's the one you still enjoy on week twelve.",
    certs: ["Precision Nutrition Level 1", "NASM Weight Loss Specialist", "Functional Circuit Coach"],
    slots: ["Tue · 8 AM", "Thu · 5:30 PM", "Sat · 9 AM"],
    program: "Fat Loss Program",
    dna: [
      { label: "Strength", value: 80 },
      { label: "Conditioning", value: 90 },
      { label: "Mobility", value: 76 },
      { label: "Nutrition", value: 97 },
      { label: "Recovery", value: 84 },
    ],
  },
  {
    id: "kabir",
    num: "03",
    name: "Kabir Ansari",
    first: "Kabir",
    last: "Ansari",
    role: "Yoga & Mobility",
    shortLabel: "MOBILITY",
    years: "7+",
    rating: "5.0",
    clients: "160+",
    categories: ["Yoga & Mobility", "Recovery"],
    styles: ["calm", "flexible"],
    goals: ["mobility"],
    tags: ["Yoga", "Joint Health", "Flow"],
    avatar: () => img("trainer-kabir-new.webp"),
    cover: () => img("prog-mobility.jpg"),
    alt: "Deep thoracic and hip mobility lunge stretch in a warm sunlit minimalist studio",
    bio: "Blends traditional yoga philosophy with modern joint mechanics to erase stiffness, rebuild posture, and leave you feeling lighter after every session.",
    quote: "Mobility is freedom of movement — when your joints feel open, everything gets easier.",
    certs: ["RYT-500 Yoga Alliance", "FRC Mobility Specialist", "Breathwork & Pranayama Lead"],
    slots: ["Mon · 7:30 AM", "Wed · 7 PM", "Fri · 6:30 PM"],
    program: "Mobility & Flexibility",
    dna: [
      { label: "Strength", value: 72 },
      { label: "Conditioning", value: 68 },
      { label: "Mobility", value: 98 },
      { label: "Nutrition", value: 78 },
      { label: "Recovery", value: 95 },
    ],
  },
  {
    id: "meera",
    num: "04",
    name: "Meera Kapoor",
    first: "Meera",
    last: "Kapoor",
    role: "HIIT & Recovery Coach",
    shortLabel: "PERFORMANCE",
    years: "5+",
    rating: "4.9",
    clients: "120+",
    categories: ["Recovery", "Conditioning"],
    styles: ["energetic", "calm"],
    goals: ["wellness", "fatloss"],
    tags: ["Endurance", "HIIT", "Recovery"],
    avatar: () => img("trainer-ishita-new.webp"),
    cover: () => img("prog-hiit.jpg"),
    alt: "High-intensity battle rope conditioning inside a moody dark emerald gym studio",
    bio: "Guides busy professionals to balance high-energy conditioning with restorative sleep, breathwork, and stress-resilient weekly routines.",
    quote: "Peak energy comes from knowing when to push hard and when to deeply recover.",
    certs: ["Certified Wellness Coach", "HIIT & Endurance Programmer", "Recovery & Sleep Guide"],
    slots: ["Tue · 6:30 PM", "Thu · 7:30 AM", "Sat · 10 AM"],
    program: "HIIT & Conditioning",
    dna: [
      { label: "Strength", value: 82 },
      { label: "Conditioning", value: 96 },
      { label: "Mobility", value: 84 },
      { label: "Nutrition", value: 82 },
      { label: "Recovery", value: 92 },
    ],
  },
];

const FILTERS = ["All", "Strength", "Fat Loss", "Yoga & Mobility", "Conditioning", "Recovery"];

const JOURNEY = [
  { n: "01", title: "Discovery Call", text: "15-min conversation covering goals, injury history, energy, and weekly schedule." },
  { n: "02", title: "Movement Audit", text: "Calm, practical assessment of posture, strength patterns, and joint mobility." },
  { n: "03", title: "Custom Blueprint", text: "A tailored weekly split balancing progressive sessions, fueling, and rest." },
  { n: "04", title: "Weekly Evolution", text: "Continuous adjustments, feedback loops, and real milestones tracked together." },
];

function Icon({ name, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    arrowUpRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
    bookmark: <path d="M6.5 4.5h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4v-15a1 1 0 0 1 1-1Z" />,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    search: <><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></>,
    star: <polygon points="12 2 15.1 8.3 22 9.3 17 14.1 18.2 21 12 17.7 5.8 21 7 14.1 2 9.3 8.9 8.3 12 2" fill="currentColor" stroke="none" />,
    award: <><circle cx="12" cy="8" r="6" /><path d="M15.5 13 17 22l-5-3-5 3 1.5-9" /></>,
    sparkles: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2.5" /><path d="M8 2v4M16 2v4M3 9.5h18" /></>,
  };
  return <svg {...props}>{paths[name] || paths.check}</svg>;
}

/* 1. Interactive Framer-style Accordion Editorial Hero */
function AccordionHero({ onOpen, reduced }) {
  const [expanded, setExpanded] = useState(0);
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const deckScale = useTransform(scrollYProgress, [0, 1], [1, 0.96]);
  const deckY = useTransform(scrollYProgress, [0, 1], [0, 26]);

  return (
    <section className="zft-hero" ref={heroRef} aria-labelledby="zftHeroTitle">
      <div className="zft-hero-grid-bg" aria-hidden="true" />
      <div className="zft-hero-orb zft-hero-orb-1" aria-hidden="true" />
      <div className="zft-hero-orb zft-hero-orb-2" aria-hidden="true" />

      <div className="zft-wrap">
        <div className="zft-hero-head">
          <div className="zft-hero-title-block">
            <motion.div
              className="zft-status-pill"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="zft-live-dot" /> CERTIFIED COACHING COLLECTIVE &middot; 600+ TRANSFORMED
            </motion.div>

            <motion.h1
              id="zftHeroTitle"
              initial={reduced ? false : { opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.06, ease: EASE }}
            >
              Coaches Who<br />Move You <em>Forward.</em>
            </motion.h1>
          </div>

          <motion.div
            className="zft-hero-aside"
            initial={reduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
          >
            <p>Four dedicated specialists across strength, fat loss, mobility, and recovery — hovering any panel reveals their world.</p>
            <div className="zft-hero-ctas">
              <a className="zft-btn zft-btn-lime" href="#coach-matcher">
                <Icon name="sparkles" size={15} /> Match My Coach
              </a>
              <a className="zft-btn zft-btn-glass" href="#trainer-team">
                Browse Roster <Icon name="arrow" size={16} />
              </a>
            </div>
          </motion.div>
        </div>

        {/* Full-bleed expanding Accordion Deck */}
        <motion.div
          className="zft-deck"
          style={reduced ? undefined : { scale: deckScale, y: deckY }}
          aria-label="Featured ZenFit coaches showcase"
        >
          {COACHES.map((coach, i) => {
            const isOpen = expanded === i;
            return (
              <motion.article
                key={coach.id}
                className={`zft-panel ${isOpen ? "is-open" : ""}`}
                initial={reduced ? false : { opacity: 0, y: 36 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.68, delay: 0.14 + i * 0.08, ease: EASE }}
                onMouseEnter={() => setExpanded(i)}
                onFocus={() => setExpanded(i)}
                onClick={() => (isOpen ? onOpen(coach) : setExpanded(i))}
                tabIndex={0}
                role="button"
                aria-label={`${coach.name} — ${coach.role}`}
                aria-expanded={isOpen}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    isOpen ? onOpen(coach) : setExpanded(i);
                  }
                }}
              >
                <img src={coach.cover()} alt={coach.alt} loading={i < 2 ? "eager" : "lazy"} />
                <div className="zft-panel-scrim" aria-hidden="true" />

                <div className="zft-panel-top">
                  <span className="zft-panel-num">{coach.num}</span>
                  <span className="zft-panel-tag">{coach.shortLabel}</span>
                </div>

                {/* Vertical collapsed label */}
                <span className="zft-panel-vertical" aria-hidden={isOpen}>
                  {coach.first} &middot; {coach.shortLabel}
                </span>

                {/* Expanded rich overlay */}
                <div className="zft-panel-content">
                  <div className="zft-panel-coach-row">
                    <img className="zft-panel-avatar" src={coach.avatar()} alt={coach.name} />
                    <div>
                      <strong>{coach.name}</strong>
                      <small>{coach.role}</small>
                    </div>
                  </div>
                  <p className="zft-panel-quote">&ldquo;{coach.quote}&rdquo;</p>
                  <div className="zft-panel-foot">
                    <span className="zft-panel-meta">
                      <b><Icon name="star" size={12} /> {coach.rating}</b>
                      <i />
                      <span>{coach.years} yrs</span>
                      <i />
                      <span>{coach.clients} coached</span>
                    </span>
                    <span className="zft-panel-open">
                      Open Profile <em><Icon name="arrowUpRight" size={15} /></em>
                    </span>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </motion.div>

        <div className="zft-hero-strip">
          <div><strong>04</strong><span>Lead Specialists</span></div>
          <i />
          <div><strong>26+</strong><span>Years Combined</span></div>
          <i />
          <div><strong>600+</strong><span>Members Coached</span></div>
          <i />
          <div><strong>4.9 / 5</strong><span>Average Rating</span></div>
        </div>
      </div>
    </section>
  );
}

/* 2. Coach Roster Card with 3D Tilt + High-Res Action Cover + Avatar Chip */
function CoachCard({ coach, index, saved, onToggleSave, onOpen, reduced }) {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 24, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 260, damping: 24, mass: 0.4 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4, 4]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [3, -3]);

  const onMove = (e) => {
    if (reduced || !ref.current || window.matchMedia("(hover: none)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
    ref.current.style.setProperty("--px", `${e.clientX - rect.left}px`);
    ref.current.style.setProperty("--py", `${e.clientY - rect.top}px`);
  };

  return (
    <motion.article
      ref={ref}
      layout
      className="zft-card"
      style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
      initial={reduced ? false : { opacity: 0, y: 26, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.93, y: -12, transition: { duration: 0.2 } }}
      transition={{ duration: 0.48, delay: reduced ? 0 : index * 0.06, ease: EASE }}
      onPointerMove={onMove}
      onPointerLeave={() => { mx.set(0); my.set(0); }}
    >
      <div className="zft-card-spot" aria-hidden="true" />
      <div
        className="zft-card-cover"
        onClick={() => onOpen(coach)}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(coach); } }}
      >
        <img src={coach.cover()} alt={coach.alt} loading="lazy" />
        <div className="zft-card-cover-shade" aria-hidden="true" />
        <span className="zft-card-badge">{coach.shortLabel}</span>
        <motion.button
          type="button"
          className={`zft-save-btn ${saved ? "is-saved" : ""}`}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${coach.name} from saved` : `Save ${coach.name}`}
          onClick={(e) => { e.stopPropagation(); onToggleSave(coach.id); }}
          whileTap={reduced ? undefined : { scale: 0.85 }}
          animate={saved && !reduced ? { scale: [1, 1.25, 1] } : undefined}
        >
          <svg viewBox="0 0 24 24" width="15" height="15" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M6.5 4.5h11a1 1 0 0 1 1 1v15l-6.5-4-6.5 4v-15a1 1 0 0 1 1-1Z" />
          </svg>
        </motion.button>
      </div>

      <div className="zft-card-body">
        <div className="zft-card-identity">
          <img className="zft-card-avatar" src={coach.avatar()} alt={coach.name} loading="lazy" />
          <div className="zft-card-rating">
            <Icon name="star" size={12} /> {coach.rating}
          </div>
        </div>

        <span className="zft-card-meta">{coach.num} &middot; {coach.years} YRS &middot; {coach.clients}</span>
        <h3>{coach.name}</h3>
        <p className="zft-card-role">{coach.role}</p>

        <div className="zft-card-tags">
          {coach.tags.map((t) => <span key={t}>{t}</span>)}
        </div>

        <div className="zft-card-foot">
          <button type="button" className="zft-profile-btn" onClick={() => onOpen(coach)}>
            Open Profile <i><Icon name="arrowUpRight" size={14} /></i>
          </button>
          <a className="zft-quick-book" href={`free-trial.html?program=${encodeURIComponent(coach.program)}`}>
            Book 1:1
          </a>
        </div>
      </div>
    </motion.article>
  );
}

/* 3. Framer-grade Slide-Over Coach Drawer (via Portal!) */
function CoachDrawer({ coach, onClose, reduced }) {
  useEffect(() => {
    if (!coach) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [coach, onClose]);

  return createPortal(
    <AnimatePresence>
      {coach && (
        <motion.div
          className="zft-drawer-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zftDrawerTitle"
        >
          <motion.aside
            className="zft-drawer"
            initial={reduced ? { opacity: 1 } : { x: "100%" }}
            animate={{ x: 0 }}
            exit={reduced ? { opacity: 0 } : { x: "100%" }}
            transition={reduced ? { duration: 0 } : { type: "spring", stiffness: 320, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="zft-drawer-close" onClick={onClose} aria-label="Close coach profile">
              <Icon name="close" size={18} />
            </button>

            <div className="zft-drawer-hero">
              <img src={coach.cover()} alt={coach.alt} />
              <div className="zft-drawer-hero-shade" aria-hidden="true" />
              <span className="zft-drawer-pill">COACH {coach.num} &middot; {coach.shortLabel}</span>
            </div>

            <div className="zft-drawer-body">
              <div className="zft-drawer-id">
                <img src={coach.avatar()} alt={coach.name} />
                <div>
                  <h2 id="zftDrawerTitle">{coach.first} <em>{coach.last}</em></h2>
                  <p>{coach.role}</p>
                </div>
              </div>

              <div className="zft-drawer-stats">
                <div><strong>{coach.years}</strong><span>Years Exp.</span></div>
                <div><strong>{coach.clients}</strong><span>Coached</span></div>
                <div><strong>{coach.rating}★</strong><span>Rating</span></div>
              </div>

              <p className="zft-drawer-bio">{coach.bio}</p>
              <blockquote className="zft-drawer-quote">&ldquo;{coach.quote}&rdquo;</blockquote>

              <div className="zft-drawer-section">
                <h4>Coaching DNA</h4>
                <div className="zft-dna-list">
                  {coach.dna.map((d) => (
                    <div key={d.label} className="zft-dna-row">
                      <span><b>{d.label}</b><em>{d.value}%</em></span>
                      <div className="zft-dna-track">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${d.value}%` }}
                          transition={{ duration: reduced ? 0 : 0.7, ease: EASE }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="zft-drawer-section">
                <h4><Icon name="award" size={14} /> Certifications</h4>
                <ul className="zft-drawer-certs">
                  {coach.certs.map((c) => (
                    <li key={c}><span><Icon name="check" size={12} /></span>{c}</li>
                  ))}
                </ul>
              </div>

              <div className="zft-drawer-section">
                <h4><Icon name="calendar" size={14} /> Available 1-on-1 Slots</h4>
                <div className="zft-slot-chips">
                  {coach.slots.map((s) => (
                    <a key={s} href={`free-trial.html?program=${encodeURIComponent(coach.program)}`}>{s}</a>
                  ))}
                </div>
              </div>

              <a className="zft-btn zft-btn-lime zft-drawer-cta" href={`free-trial.html?program=${encodeURIComponent(coach.program)}`}>
                Book 1-on-1 with {coach.first} <Icon name="arrowUpRight" size={16} />
              </a>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/* 4. Interactive Featured Spotlight + Animated DNA Bars */
function SpotlightSection({ onOpen, reduced }) {
  const [idx, setIdx] = useState(0);
  const coach = COACHES[idx];

  return (
    <section className="zft-spotlight" id="featured-trainer" aria-labelledby="zftSpotTitle">
      <div className="zft-wrap">
        <div className="zft-spot-card">
          <div className="zft-spot-media">
            <AnimatePresence mode="wait">
              <motion.img
                key={coach.id}
                src={coach.cover()}
                alt={coach.alt}
                initial={reduced ? false : { opacity: 0, scale: 1.07 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduced ? undefined : { opacity: 0, scale: 1.02 }}
                transition={{ duration: reduced ? 0 : 0.48, ease: EASE }}
              />
            </AnimatePresence>
            <div className="zft-spot-media-shade" aria-hidden="true" />
            <div className="zft-spot-chip">
              <img src={coach.avatar()} alt={coach.name} />
              <div>
                <strong>{coach.name}</strong>
                <small>{coach.years} Years &middot; {coach.rating}★</small>
              </div>
            </div>
          </div>

          <div className="zft-spot-info">
            <div className="zft-spot-tabs" role="tablist" aria-label="Choose spotlight coach">
              {COACHES.map((c, i) => (
                <button
                  key={c.id}
                  type="button"
                  role="tab"
                  aria-selected={i === idx}
                  className={i === idx ? "is-active" : ""}
                  onClick={() => setIdx(i)}
                >
                  {i === idx && (
                    <motion.span
                      layoutId="zftSpotPill"
                      className="zft-spot-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    />
                  )}
                  <span>{c.num} {c.first}</span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={coach.id}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: reduced ? 0 : 0.34, ease: EASE }}
              >
                <span className="zft-eyebrow"><i /> COACHING DNA &middot; {coach.shortLabel}</span>
                <h2 id="zftSpotTitle">{coach.first} <em>{coach.last}</em></h2>
                <p className="zft-spot-bio">{coach.bio}</p>

                <div className="zft-dna-list is-dark">
                  {coach.dna.map((d) => (
                    <div key={d.label} className="zft-dna-row">
                      <span><b>{d.label}</b><em>{d.value}%</em></span>
                      <div className="zft-dna-track">
                        <motion.div
                          initial={false}
                          animate={{ width: `${d.value}%` }}
                          transition={{ duration: reduced ? 0 : 0.55, ease: EASE }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="zft-spot-actions">
                  <button type="button" className="zft-btn zft-btn-lime" onClick={() => onOpen(coach)}>
                    View Full Profile <Icon name="arrowUpRight" size={16} />
                  </button>
                  <a className="zft-btn zft-btn-glass" href={`free-trial.html?program=${encodeURIComponent(coach.program)}`}>
                    Book Session
                  </a>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 5. Scroll-Driven Coaching Process Timeline */
function ProcessTimeline({ reduced }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 55%"] });
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="zft-process" ref={ref} id="coaching-philosophy" aria-labelledby="zftProcTitle">
      <div className="zft-wrap">
        <div className="zft-proc-head">
          <span className="zft-eyebrow is-dark"><i /> HOW 1-ON-1 COACHING WORKS</span>
          <h2 id="zftProcTitle">From day one to <em>lasting</em> change.</h2>
        </div>

        <div className="zft-proc-line" aria-hidden="true">
          <div className="zft-proc-bg" />
          <motion.div className="zft-proc-fill" style={reduced ? { scaleX: 1 } : { scaleX }} />
        </div>

        <div className="zft-proc-grid">
          {JOURNEY.map((step, i) => (
            <motion.article
              key={step.n}
              className="zft-proc-card"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: reduced ? 0 : i * 0.08, ease: EASE }}
              whileHover={reduced ? undefined : { y: -6 }}
            >
              <span className="zft-proc-num">{step.n}</span>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 6. Smart Coach Matcher */
function CoachMatcher({ onOpen, reduced }) {
  const [goal, setGoal] = useState("muscle");
  const [style, setStyle] = useState("structured");

  const match = useMemo(() => {
    const exact = COACHES.find((c) => c.goals.includes(goal) && c.styles.includes(style));
    return exact || COACHES.find((c) => c.goals.includes(goal)) || COACHES[0];
  }, [goal, style]);

  return (
    <section className="zft-matcher" id="coach-matcher" aria-labelledby="zftMatchTitle">
      <div className="zft-wrap">
        <div className="zft-matcher-card">
          <div className="zft-matcher-left">
            <span className="zft-eyebrow"><i /> SMART COACH MATCHER</span>
            <h2 id="zftMatchTitle">Find who <em>clicks</em><br />with your vibe.</h2>
            <p>Choose your goal and preferred coaching energy for an instant ZenFit match.</p>

            <div className="zft-match-group">
              <small>01 &middot; Primary Goal</small>
              <div className="zft-match-pills">
                {[
                  { id: "muscle", label: "Build Strength" },
                  { id: "fatloss", label: "Fat Loss" },
                  { id: "mobility", label: "Yoga & Mobility" },
                  { id: "wellness", label: "Wellness & Balance" },
                ].map((o) => (
                  <button key={o.id} type="button" className={goal === o.id ? "is-on" : ""} onClick={() => setGoal(o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="zft-match-group">
              <small>02 &middot; Coaching Energy</small>
              <div className="zft-match-pills">
                {[
                  { id: "structured", label: "Structured" },
                  { id: "energetic", label: "High Energy" },
                  { id: "calm", label: "Calm & Mindful" },
                  { id: "flexible", label: "Flexible" },
                ].map((o) => (
                  <button key={o.id} type="button" className={style === o.id ? "is-on" : ""} onClick={() => setStyle(o.id)}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={match.id}
              className="zft-match-result"
              initial={reduced ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, scale: 0.96, y: -10 }}
              transition={{ duration: reduced ? 0 : 0.34, ease: EASE }}
            >
              <div className="zft-match-media">
                <img src={match.cover()} alt={match.alt} />
                <div className="zft-match-shade" aria-hidden="true" />
                <span className="zft-match-badge"><Icon name="sparkles" size={12} /> PERFECT MATCH</span>
              </div>
              <div className="zft-match-body">
                <div className="zft-match-id">
                  <img src={match.avatar()} alt={match.name} />
                  <div>
                    <h3>{match.name}</h3>
                    <small>{match.role} &middot; {match.rating}★</small>
                  </div>
                </div>
                <div className="zft-match-actions">
                  <button type="button" className="zft-btn zft-btn-lime" onClick={() => onOpen(match)}>
                    Open Drawer <Icon name="arrowUpRight" size={15} />
                  </button>
                  <a className="zft-btn zft-btn-glass" href={`free-trial.html?program=${encodeURIComponent(match.program)}`}>
                    Book Intro
                  </a>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* Main App */
function TrainersApp() {
  const reduced = useReducedMotion();
  const [filter, setFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [onlySaved, setOnlySaved] = useState(false);
  const [activeCoach, setActiveCoach] = useState(null);
  const [savedIds, setSavedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("zenfit_saved_coaches") || "[]"); } catch { return []; }
  });

  const toggleSave = (id) => {
    setSavedIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try { localStorage.setItem("zenfit_saved_coaches", JSON.stringify(next)); } catch {}
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return COACHES.filter((c) => {
      const catOk = filter === "All" || c.categories.includes(filter);
      const savedOk = !onlySaved || savedIds.includes(c.id);
      const qOk = !q || `${c.name} ${c.role} ${c.tags.join(" ")}`.toLowerCase().includes(q);
      return catOk && savedOk && qOk;
    });
  }, [filter, query, onlySaved, savedIds]);

  return (
    <div className="zft-page">
      {/* 1. Interactive Accordion Editorial Hero */}
      <AccordionHero onOpen={setActiveCoach} reduced={reduced} />

      {/* 2. Kinetic Lime Marquee */}
      <div className="zft-marquee" aria-hidden="true">
        <div className="zft-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="zft-marquee-group">
              <span>ACE CERTIFIED</span><i>✦</i>
              <span>RYT-500 YOGA</span><i>✦</i>
              <span>PRECISION NUTRITION</span><i>✦</i>
              <span>FRC MOBILITY</span><i>✦</i>
              <span>STRENGTH &amp; POWER</span><i>✦</i>
              <span>RECOVERY SCIENCE</span><i>✦</i>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Coach Roster */}
      <section className="zft-team" id="trainer-team" aria-labelledby="zftTeamTitle">
        <div className="zft-wrap">
          <div className="zft-team-head">
            <div>
              <span className="zft-eyebrow is-dark"><i /> THE ROSTER</span>
              <h2 id="zftTeamTitle">Choose your <em>coach.</em></h2>
            </div>
            <p>Filter by discipline, bookmark favorites, or slide open any profile for availability and Coaching DNA.</p>
          </div>

          <div className="zft-toolbar">
            <div className="zft-tabs" role="tablist" aria-label="Filter coaches">
              {FILTERS.map((cat) => {
                const active = filter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zft-tab ${active ? "is-active" : ""}`}
                    onClick={() => setFilter(cat)}
                  >
                    {active && (
                      <motion.span
                        layoutId="zftFilterPill"
                        className="zft-tab-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="zft-tab-label">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="zft-toolbar-right">
              <label className="zft-search">
                <Icon name="search" size={15} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search coaches..."
                  aria-label="Search coaches"
                />
              </label>
              <button
                type="button"
                className={`zft-saved-toggle ${onlySaved ? "is-active" : ""}`}
                aria-pressed={onlySaved}
                onClick={() => setOnlySaved((s) => !s)}
              >
                <Icon name="bookmark" size={14} /> Saved ({savedIds.length})
              </button>
            </div>
          </div>

          <motion.div className="zft-grid" layout>
            <AnimatePresence mode="popLayout">
              {filtered.map((coach, i) => (
                <CoachCard
                  key={coach.id}
                  coach={coach}
                  index={i}
                  saved={savedIds.includes(coach.id)}
                  onToggleSave={toggleSave}
                  onOpen={setActiveCoach}
                  reduced={reduced}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <div className="zft-empty">
              <strong>No coaches match that filter.</strong>
              <p>Try clearing filters or bookmarking a coach first.</p>
              <button type="button" className="zft-btn zft-btn-dark" onClick={() => { setFilter("All"); setQuery(""); setOnlySaved(false); }}>
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* 4. Interactive Featured Spotlight + DNA Bars */}
      <SpotlightSection onOpen={setActiveCoach} reduced={reduced} />

      {/* 5. Scroll-Driven Coaching Process */}
      <ProcessTimeline reduced={reduced} />

      {/* 6. Interactive Coach Matcher */}
      <CoachMatcher onOpen={setActiveCoach} reduced={reduced} />

      {/* 7. Closing Editorial CTA */}
      <section className="zft-final" aria-labelledby="zftFinalTitle">
        <div className="zft-wrap">
          <motion.div
            className="zft-final-card"
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            <img className="zft-final-bg" src={img("prog-cta-bg.jpg")} alt="" aria-hidden="true" loading="lazy" />
            <div className="zft-final-shade" aria-hidden="true" />
            <div className="zft-final-copy">
              <span className="zft-eyebrow"><i /> 1-ON-1 COACHING</span>
              <h2 id="zftFinalTitle">Ready to train with<br />the <em>best?</em></h2>
              <p>Book a complimentary intro session, meet your matched coach, and start with a clear plan.</p>
              <div className="zft-final-actions">
                <a className="zft-btn zft-btn-lime" href="free-trial.html?program=Personal%20Training">
                  Start Personal Training <Icon name="arrowUpRight" size={17} />
                </a>
                <a className="zft-btn zft-btn-glass" href="programs.html">Explore Programs</a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <CoachDrawer coach={activeCoach} onClose={() => setActiveCoach(null)} reduced={reduced} />
    </div>
  );
}

const mount = document.getElementById("trainersRoot");
if (mount) createRoot(mount).render(<TrainersApp />);
