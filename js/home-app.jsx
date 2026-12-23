import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const assetMap = import.meta.glob(
  "../assets/images/{zenfit-gym-environment,zenfit-athlete-photo,zenfit-athlete-female,prog-mobility,prog-strength,well-mindful,prog-hiit,prog-journey-recover,prog-mind,prog-journey-progress,prog-journey-train,prog-nutrition,prog-cta-bg,trainer-aarav-new,trainer-riya-new,trainer-kabir-new,trainer-ishita-new}.{png,jpg,webp}",
  { eager: true, import: "default" }
);
const img = (name) => assetMap[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];

const HERO_SLIDES = [
  {
    kicker: "COMPLETE FITNESS CLUB",
    title: ["Stronger", "Healthier", "Happier "],
    accent: "You.",
    lead: "Train smart, build strength, improve wellness and stay consistent with expert guidance, calm facilities and a community that keeps you going.",
  },
  {
    kicker: "TRAIN WITH PURPOSE",
    title: ["Build Power.", "Burn Fat.", ""],
    accent: "Feel Better.",
    lead: "Make every session count with focused strength work, smart conditioning and coaching built around your real schedule.",
  },
  {
    kicker: "MOVE WELL. LIVE WELL.",
    title: ["Find Balance.", "Move Freely.", ""],
    accent: "Live Strong.",
    lead: "Pair mobility, cedar recovery and mindful breathwork with a routine that lasts far beyond the gym floor.",
  },
];

const PROGRAMS = [
  { num: "01", cat: "Flow", dur: "50 min", kicker: "Move With Ease", title: "Yoga & Mobility", desc: "Build flexibility, balance and a calmer mind.", href: "programs.html#yoga", image: () => img("prog-mobility.jpg"), alt: "Sunlit yoga and mobility studio" },
  { num: "02", cat: "Strength", dur: "60 min", kicker: "Build Your Power", title: "Strength Training", desc: "Get stronger with focused, progressive coaching.", href: "programs.html#strength", image: () => img("prog-strength.jpg"), alt: "Focused strength session in emerald studio" },
  { num: "03", cat: "Flow", dur: "45 min", kicker: "Find Your Centre", title: "Mindful Balance", desc: "Improve posture, breathwork and everyday energy.", href: "programs.html#balance", image: () => img("well-mindful.jpg"), alt: "Calm mindful breathing session" },
  { num: "04", cat: "Conditioning", dur: "40 min", kicker: "Feel The Difference", title: "Full Body Fitness", desc: "Smart conditioning for lasting stamina and vitality.", href: "programs.html#fitness", image: () => img("prog-hiit.jpg"), alt: "Conditioning interval training session" },
];
const PROG_CATS = ["All", "Strength", "Flow", "Conditioning"];

const MANIFESTO_WORDS = [
  { t: "We" }, { t: "built" }, { t: "ZenFit" }, { t: "for" }, { t: "people" }, { t: "tired" },
  { t: "of" }, { t: "loud," }, { t: "burnout" }, { t: "gyms." }, { t: "Strength", accent: true },
  { t: "meets" }, { t: "stillness.", accent: true }, { t: "Coaching" }, { t: "meets" },
  { t: "care.", accent: true }, { t: "So" }, { t: "showing" }, { t: "up" }, { t: "becomes" },
  { t: "the" }, { t: "best" }, { t: "hour" }, { t: "of" }, { t: "your" }, { t: "day." },
];

const PILLARS = [
  {
    id: "train",
    label: "Train",
    sub: "Structured strength & smart progression",
    tag: "Pillar 01 · Performance",
    headline: "Move with intention, never chaos.",
    icon: "dumbbell",
    image: () => img("prog-journey-train.jpg"),
    alt: "Structured strength training session",
  },
  {
    id: "recover",
    label: "Recover",
    sub: "Cedar recovery, breathwork & deeper sleep",
    tag: "Pillar 02 · Restoration",
    headline: "Rest is where strength actually settles.",
    icon: "leaf",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Warm cedar recovery lounge",
  },
  {
    id: "grow",
    label: "Grow",
    sub: "Sustainable habits that outlast motivation",
    tag: "Pillar 03 · Longevity",
    headline: "Small weekly wins that compound for life.",
    icon: "chart",
    image: () => img("prog-journey-progress.jpg"),
    alt: "Athlete looking out over calm misty hills",
  },
];

const SCHEDULE = [
  [
    ["07:00 AM", "Morning Flow", "Yoga · Studio A", "All levels", 2, "6 spots"],
    ["09:30 AM", "Strength Foundations", "Strength · Studio B", "Beginner", 1, "4 spots"],
    ["06:00 PM", "Power Circuit", "Functional · Studio B", "Intermediate", 3, "3 spots"],
  ],
  [
    ["07:30 AM", "Breath & Mobility", "Recovery · Loft", "All levels", 1, "8 spots"],
    ["10:00 AM", "Core Stability", "Pilates · Studio A", "All levels", 2, "5 spots"],
    ["06:30 PM", "Interval Sweat", "HIIT · Studio B", "Intermediate", 3, "2 spots"],
  ],
  [
    ["07:00 AM", "Upper Body Lift", "Strength · Floor", "All levels", 2, "4 spots"],
    ["09:30 AM", "Vinyasa Reset", "Yoga · Studio A", "All levels", 2, "7 spots"],
    ["06:00 PM", "Metabolic Flow", "Conditioning · B", "Intermediate", 3, "3 spots"],
  ],
  [
    ["07:30 AM", "Lower Body Power", "Strength · Floor", "Intermediate", 3, "5 spots"],
    ["10:00 AM", "Deep Stretch", "Mobility · Loft", "All levels", 1, "9 spots"],
    ["06:30 PM", "Functional Core", "Training · Studio A", "All levels", 2, "6 spots"],
  ],
  [
    ["07:00 AM", "Full Body Build", "Strength · Floor", "All levels", 2, "5 spots"],
    ["09:30 AM", "Slow Unwind", "Breathwork · Loft", "All levels", 1, "8 spots"],
    ["05:30 PM", "Friday Team Sweat", "Group · Studio B", "All levels", 3, "4 spots"],
  ],
];
const DAYS = ["MON", "TUE", "WED", "THU", "FRI"];

const COACHES = [
  { name: "Aarav Mehta", exp: "8+ yrs", role: "Strength & Conditioning", avatar: () => img("trainer-aarav-new.webp"), cover: () => img("prog-strength.jpg") },
  { name: "Riya Sharma", exp: "6+ yrs", role: "Yoga & Breathwork", avatar: () => img("trainer-riya-new.webp"), cover: () => img("prog-mobility.jpg") },
  { name: "Kabir Ansari", exp: "7+ yrs", role: "HIIT & Performance", avatar: () => img("trainer-kabir-new.webp"), cover: () => img("prog-hiit.jpg") },
  { name: "Meera Kapoor", exp: "5+ yrs", role: "Nutrition & Habits", avatar: () => img("trainer-ishita-new.webp"), cover: () => img("prog-nutrition.jpg") },
];

const TIERS = [
  {
    id: "Move", badge: "Essential", monthly: 1499,
    desc: "Build a strong, consistent studio routine.",
    feats: ["Full gym floor & free weights", "Unlimited core group classes", "Starter movement orientation"],
    featured: false,
  },
  {
    id: "Balance", badge: "Most Popular", monthly: 2499,
    desc: "Strength paired with recovery & calm.",
    feats: ["Everything in Move + Yoga deck", "Cedar recovery & breathwork", "Monthly 1:1 progress check-in"],
    featured: true,
  },
  {
    id: "Thrive", badge: "Personal", monthly: 4499,
    desc: "Dedicated coaching & total transformation.",
    feats: ["Everything in Balance + VIP priority", "4× 1:1 personal coaching / mo", "Custom nutrition & habit plan"],
    featured: false,
  },
];

const STORIES = [
  {
    name: "Ananya Sharma",
    role: "Yoga & Mobility Member",
    quote: "ZenFit has completely changed my routine. I feel calmer, stronger, and genuinely excited to show up.",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Calm cedar recovery lounge at ZenFit",
  },
  {
    name: "Rohan Verma",
    role: "Strength Training Member",
    quote: "Thoughtful coaching and a steady rhythm made showing up the easiest part of my entire week.",
    image: () => img("prog-journey-train.jpg"),
    alt: "Focused strength coaching session",
  },
  {
    name: "Meera Nair",
    role: "Wellness & Recovery Member",
    quote: "Pairing strength with real recovery helped me build progress that actually lasts without burnout.",
    image: () => img("prog-mind.jpg"),
    alt: "Restorative mindful movement space",
  },
];

const JOURNAL_TEASERS = [
  { id: "routine", cat: "Training · 6 min", title: "Build a fitness routine you can actually keep", image: () => img("zenfit-gym-environment.webp"), alt: "Sunlit ZenFit training hall" },
  { id: "recovery", cat: "Wellness · 6 min", title: "Recovery is part of the work", image: () => img("prog-journey-recover.jpg"), alt: "Warm recovery lounge" },
  { id: "nutrition", cat: "Nutrition · 4 min", title: "What to eat after a workout", image: () => img("prog-nutrition.jpg"), alt: "Balanced post-workout meal" },
];

const MARQUEE = [
  "STRENGTH & CONDITIONING",
  "YOGA & MOBILITY",
  "CEDAR RECOVERY",
  "EXPERT COACHING",
  "FLEXIBLE MEMBERSHIPS",
  "ZENFIT JOURNAL · ISSUE 04",
];
const SUB_MARQUEE = [
  "600+ ACTIVE MEMBERS",
  "ZERO EGO CULTURE",
  "7-DAY FREE TRIAL",
  "FARIDABAD FLAGSHIP",
  "SMALL GROUP CLASSES",
  "MIND + BODY SANCTUARY",
];

function Icon({ name, size = 16 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.9,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    arrowLeft: <><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>,
    upRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    dumbbell: <><path d="M6.5 6.5v11" /><path d="M17.5 6.5v11" /><path d="M3 9.5v5" /><path d="M21 9.5v5" /><path d="M6.5 12h11" /></>,
    award: <><circle cx="12" cy="8" r="6" /><path d="M15.5 13 17 22l-5-3-5 3 1.5-9" /></>,
    heart: <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />,
    leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>,
    chart: <><line x1="6" y1="20" x2="6" y2="14" /><line x1="12" y1="20" x2="12" y2="9" /><line x1="18" y1="20" x2="18" y2="4" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  };
  return <svg {...props}>{paths[name] || paths.arrow}</svg>;
}

function MagneticLink({ href, className, children }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 18 });
  const sy = useSpring(y, { stiffness: 250, damping: 18 });

  return (
    <motion.a
      href={href}
      className={className}
      style={{ x: sx, y: sy }}
      onMouseMove={(e) => {
        if (reduced) return;
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - (r.left + r.width / 2)) * 0.16);
        y.set((e.clientY - (r.top + r.height / 2)) * 0.22);
      }}
      onMouseLeave={() => { x.set(0); y.set(0); }}
      whileTap={reduced ? undefined : { scale: 0.96 }}
    >
      {children}
    </motion.a>
  );
}

/* Reusable 3D Tilt + Radial Lime Spotlight Card */
function TiltLinkCard({ href, className, delay = 0, children }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const px = useMotionValue(120);
  const py = useMotionValue(100);
  const rotateX = useSpring(useTransform(my, [0, 1], [6, -6]), { stiffness: 200, damping: 22 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-7, 7]), { stiffness: 200, damping: 22 });
  const spotBg = useMotionTemplate`radial-gradient(280px circle at ${px}px ${py}px, rgba(186,255,53,0.16), transparent 66%)`;

  return (
    <motion.a
      ref={ref}
      href={href}
      className={`zfh-tilt-card ${className}`}
      style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 900 }}
      initial={reduced ? undefined : { opacity: 0, y: 26, scale: 0.97 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.18 }}
      transition={{ duration: 0.6, delay, ease: EASE }}
      onMouseMove={(e) => {
        if (reduced || !ref.current) return;
        const r = ref.current.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width);
        my.set((e.clientY - r.top) / r.height);
        px.set(e.clientX - r.left);
        py.set(e.clientY - r.top);
      }}
      onMouseLeave={() => { mx.set(0.5); my.set(0.5); }}
    >
      <motion.div className="zfh-card-spot" style={{ background: spotBg }} aria-hidden="true" />
      {children}
    </motion.a>
  );
}

/* Word-by-Word Scroll-Scrubbed Manifesto */
function ManifestoWord({ word, progress, range }) {
  const opacity = useTransform(progress, range, [0.22, 1]);
  const y = useTransform(progress, range, [8, 0]);
  return (
    <motion.span className={`zfh-m-word ${word.accent ? "is-accent" : ""}`} style={{ opacity, y }}>
      {word.t}
    </motion.span>
  );
}

function ManifestoBand() {
  const ref = useRef(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 0.85", "end 0.55"] });

  return (
    <section ref={ref} className="zfh-manifesto" aria-label="ZenFit philosophy">
      <div className="zfh-manifesto-wm" aria-hidden="true">ZENFIT · BALANCE</div>
      <div className="zfh-wrap zfh-manifesto-grid">
        <div>
          <span className="zfh-eyebrow is-dark"><i></i> OUR PHILOSOPHY</span>
          <p className="zfh-manifesto-text">
            {MANIFESTO_WORDS.map((w, i) => {
              if (reduced) {
                return <span key={`${w.t}-${i}`} className={`zfh-m-word ${w.accent ? "is-accent" : ""}`}>{w.t}</span>;
              }
              const start = i / MANIFESTO_WORDS.length;
              const end = Math.min(1, start + 1 / MANIFESTO_WORDS.length + 0.08);
              return <ManifestoWord key={`${w.t}-${i}`} word={w} progress={scrollYProgress} range={[start, end]} />;
            })}
          </p>
        </div>

        <motion.div
          className="zfh-triad-card"
          initial={reduced ? undefined : { opacity: 0, scale: 0.94, y: 20 }}
          whileInView={reduced ? undefined : { opacity: 1, scale: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.65, ease: EASE }}
        >
          <div className="zfh-triad-orb">
            <span className="zfh-triad-ring-1" aria-hidden="true" />
            <span className="zfh-triad-ring-2" aria-hidden="true" />
            <div className="zfh-triad-core">
              4.9★
              <small>600+ Members</small>
            </div>
          </div>
          <div className="zfh-triad-tags">
            <span>Strength</span>
            <span>Stillness</span>
            <span>Recovery</span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function HomeApp() {
  const reduced = useReducedMotion();
  const [heroIdx, setHeroIdx] = useState(0);
  const [progCat, setProgCat] = useState("All");
  const [pillarIdx, setPillarIdx] = useState(0);
  const [pillarPaused, setPillarPaused] = useState(false);
  const [dayIdx, setDayIdx] = useState(0);
  const [billing, setBilling] = useState("annual");
  const [storyIdx, setStoryIdx] = useState(0);
  const [storyDir, setStoryDir] = useState(1);

  // Global top scroll progress hairline
  const { scrollYProgress } = useScroll();
  const scrollScale = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  // Hero scroll parallax + multi-plane pointer parallax
  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const bgY = useTransform(heroScroll, [0, 1], [0, 90]);
  const duoY = useTransform(heroScroll, [0, 1], [0, -28]);

  const ptrX = useMotionValue(0);
  const ptrY = useMotionValue(0);
  const maleX = useSpring(useTransform(ptrX, [-0.5, 0.5], [-16, 16]), { stiffness: 140, damping: 22 });
  const maleY = useSpring(useTransform(ptrY, [-0.5, 0.5], [-8, 8]), { stiffness: 140, damping: 22 });
  const femaleX = useSpring(useTransform(ptrX, [-0.5, 0.5], [14, -14]), { stiffness: 130, damping: 24 });
  const femaleY = useSpring(useTransform(ptrY, [-0.5, 0.5], [6, -6]), { stiffness: 130, damping: 24 });
  const haloX = useSpring(useTransform(ptrX, [-0.5, 0.5], [-26, 26]), { stiffness: 90, damping: 22 });

  // 3D tilt for testimonial quote card
  const commRef = useRef(null);
  const cmx = useMotionValue(0);
  const cmy = useMotionValue(0);
  const commRotX = useSpring(useTransform(cmy, [-0.5, 0.5], [4, -4]), { stiffness: 180, damping: 22 });
  const commRotY = useSpring(useTransform(cmx, [-0.5, 0.5], [-5, 5]), { stiffness: 180, damping: 22 });

  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => setHeroIdx((i) => (i + 1) % HERO_SLIDES.length), 6200);
    return () => window.clearInterval(t);
  }, [reduced]);

  useEffect(() => {
    if (reduced || pillarPaused) return;
    const t = window.setInterval(() => setPillarIdx((i) => (i + 1) % PILLARS.length), 5500);
    return () => window.clearInterval(t);
  }, [reduced, pillarPaused]);

  useEffect(() => {
    if (reduced) return;
    const t = window.setInterval(() => {
      setStoryDir(1);
      setStoryIdx((i) => (i + 1) % STORIES.length);
    }, 5800);
    return () => window.clearInterval(t);
  }, [reduced]);

  const filteredProgs = progCat === "All" ? PROGRAMS : PROGRAMS.filter((p) => p.cat === progCat);

  const slide = HERO_SLIDES[heroIdx];
  const pillar = PILLARS[pillarIdx];
  const story = STORIES[storyIdx];

  const handleHeroPointer = (e) => {
    if (reduced || !heroRef.current) return;
    const r = heroRef.current.getBoundingClientRect();
    ptrX.set((e.clientX - r.left) / r.width - 0.5);
    ptrY.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <div className="zfh-page">
      {!reduced && <motion.div className="zfh-scroll-bar" style={{ scaleX: scrollScale }} aria-hidden="true" />}

      {/* 1. MULTI-PLANE CURSOR-PARALLAX HERO */}
      <section
        ref={heroRef}
        className="zfh-hero"
        aria-label="ZenFit fitness club hero"
        onMouseMove={handleHeroPointer}
        onMouseLeave={() => { ptrX.set(0); ptrY.set(0); }}
      >
        <motion.div className="zfh-hero-bg" style={reduced ? undefined : { y: bgY }}>
          <img src={img("zenfit-gym-environment.webp")} alt="" fetchpriority="high" />
        </motion.div>
        <div className="zfh-hero-scrim" aria-hidden="true" />
        <div className="zfh-hero-grid-lines" aria-hidden="true" />
        <div className="zfh-orb zfh-orb-1" aria-hidden="true" />
        <div className="zfh-orb zfh-orb-2" aria-hidden="true" />
        {!reduced && (
          <div className="zfh-particles" aria-hidden="true">
            {[
              { left: "12%", size: 4, dur: "9s", delay: "0s" },
              { left: "24%", size: 3, dur: "12s", delay: "2s" },
              { left: "36%", size: 5, dur: "10s", delay: "1s" },
              { left: "48%", size: 4, dur: "13s", delay: "4s" },
              { left: "58%", size: 3, dur: "8.5s", delay: "0.5s" },
              { left: "66%", size: 5, dur: "11s", delay: "3s" },
              { left: "78%", size: 4, dur: "9.5s", delay: "1.5s" },
              { left: "88%", size: 3, dur: "12.5s", delay: "2.5s" },
            ].map((p, idx) => (
              <span
                key={idx}
                className="zfh-particle"
                style={{ left: p.left, width: p.size, height: p.size, animationDuration: p.dur, animationDelay: p.delay }}
              />
            ))}
          </div>
        )}

        <div className="zfh-wrap zfh-hero-layout">
          <div className="zfh-hero-copy">
            <motion.div
              className="zfh-status-pill"
              initial={reduced ? undefined : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span className="zfh-pulse-dot" aria-hidden="true" />
              {slide.kicker}
            </motion.div>

            <AnimatePresence mode="wait">
              <motion.div
                key={heroIdx}
                initial={reduced ? undefined : { opacity: 0, y: 18, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={reduced ? undefined : { opacity: 0, y: -14, filter: "blur(4px)" }}
                transition={{ duration: 0.42, ease: EASE }}
              >
                <h1 className="zfh-hero-title">
                  {slide.title[0]}<br />
                  {slide.title[1]}<br />
                  {slide.title[2]}<em>{slide.accent}</em>
                </h1>
                <p className="zfh-hero-lead">{slide.lead}</p>
              </motion.div>
            </AnimatePresence>

            <motion.div
              className="zfh-hero-actions"
              initial={reduced ? undefined : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.14, ease: EASE }}
            >
              <MagneticLink className="zfh-btn zfh-btn-lime" href="free-trial.html">
                Book Your Free Trial <Icon name="arrow" size={16} />
              </MagneticLink>
              <MagneticLink className="zfh-btn zfh-btn-glass" href="about.html">
                Read Our Story
              </MagneticLink>
            </motion.div>

            <div className="zfh-hero-controls">
              <div className="zfh-slide-dots" role="tablist" aria-label="Hero slides">
                {HERO_SLIDES.map((s, idx) => {
                  const active = idx === heroIdx;
                  return (
                    <button
                      key={s.kicker}
                      type="button"
                      aria-label={`Show slide ${idx + 1}`}
                      aria-selected={active}
                      className={`zfh-slide-dot ${active ? "is-active" : ""}`}
                      onClick={() => setHeroIdx(idx)}
                    >
                      {active && (
                        <motion.span
                          key={`bar-${heroIdx}`}
                          className="zfh-slide-dot-fill"
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{ duration: reduced ? 0 : 6.2, ease: "linear" }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
              <span className="zfh-slide-num">0{heroIdx + 1} / 0{HERO_SLIDES.length}</span>
            </div>

            <div className="zfh-hero-metrics">
              <div className="zfh-metric">
                <span className="zfh-metric-icon"><Icon name="dumbbell" size={16} /></span>
                <div><strong>Strength</strong><small>Build real capability</small></div>
              </div>
              <div className="zfh-metric">
                <span className="zfh-metric-icon"><Icon name="award" size={16} /></span>
                <div><strong>Coaching</strong><small>Guidance that fits you</small></div>
              </div>
              <div className="zfh-metric">
                <span className="zfh-metric-icon"><Icon name="heart" size={16} /></span>
                <div><strong>Wellness</strong><small>Move well, live well</small></div>
              </div>
            </div>
          </div>

          <motion.div className="zfh-hero-stage" style={reduced ? undefined : { y: duoY }}>
            <motion.div className="zfh-stage-halo" style={reduced ? undefined : { x: haloX }} aria-hidden="true" />
            <div className="zfh-stage-ring" aria-hidden="true" />
            <div className="zfh-stage-ring-inner" aria-hidden="true" />

            {/* Looping Rotating Seal Badge filling center breathing space */}
            <div className="zfh-seal-badge" aria-hidden="true">
              <svg className="zfh-seal-svg" viewBox="0 0 120 120">
                <defs>
                  <path id="zfhSealPath" d="M 60,60 m -44,0 a 44,44 0 1,1 88,0 a 44,44 0 1,1 -88,0" />
                </defs>
                <text fill="currentColor" fontSize="10.2" fontWeight="700" letterSpacing="2.8" fontFamily="Manrope, sans-serif">
                  <textPath href="#zfhSealPath">MOVE • RECOVER • GROW • ZENFIT • </textPath>
                </text>
              </svg>
              <span className="zfh-seal-core">
                <svg viewBox="0 0 32 32" width="18" height="18" fill="none">
                  <path d="M4 18c3-7 7-7 10 0s7 7 10 0 3-4 4-2" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </div>

            <div className="zfh-duo-slot zfh-slot-female">
              <motion.img
                className="zfh-duo-img zfh-duo-female"
                src={img("zenfit-athlete-female.png")}
                alt="ZenFit female athlete wearing a forest green training top"
                width="620"
                height="780"
                initial={reduced ? undefined : { opacity: 0, y: 34, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.9, delay: 0.16, ease: EASE }}
                style={reduced ? undefined : { x: femaleX, y: femaleY }}
              />
            </div>

            <div className="zfh-duo-slot zfh-slot-male">
              <motion.img
                className="zfh-duo-img zfh-duo-male"
                src={img("zenfit-athlete-photo.png")}
                alt="ZenFit male athlete wearing an emerald green training top"
                fetchpriority="high"
                width="620"
                height="780"
                initial={reduced ? undefined : { opacity: 0, y: 40, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.85, delay: 0.06, ease: EASE }}
                style={reduced ? undefined : { x: maleX, y: maleY }}
              />
            </div>

            {/* Looping Live Studio Pulse Waveform Card */}
            <div className="zfh-wave-card">
              <div className="zfh-wave-top">
                <span>Studio Pulse</span>
                <span className="zfh-wave-live-dot" aria-hidden="true" />
              </div>
              <svg className="zfh-wave-svg" viewBox="0 0 190 28" aria-hidden="true">
                <path className="zfh-wave-path" d="M0 16 Q18 16 28 16 T48 6 T68 24 T88 12 T108 16 T128 4 T148 22 T168 14 L190 14" />
              </svg>
              <strong>600+ Active</strong>
              <small>Strength · Breath · Flow</small>
            </div>

            <motion.div
              className="zfh-float-pill is-right"
              initial={reduced ? undefined : { opacity: 0, x: 24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, delay: 0.42, ease: EASE }}
            >
              <span>All-Access Club</span>
              <strong>4 Pillars</strong>
              <small>Strength · Flow · Fuel · Rest</small>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 1B. COMPACT PROOF BAR */}
      <div className="zfh-proof-strip" aria-label="Club highlights">
        <div className="zfh-wrap zfh-proof-grid">
          <div className="zfh-proof-item"><strong>600+</strong><span>Active club<br />members</span></div>
          <div className="zfh-proof-item"><strong>04</strong><span>Dedicated<br />training zones</span></div>
          <div className="zfh-proof-item"><strong>28+</strong><span>Weekly guided<br />group classes</span></div>
          <div className="zfh-proof-item"><strong>4.9/5</strong><span>Member satisfaction<br />score</span></div>
        </div>
      </div>

      {/* 2. DUAL OPPOSITE-DIRECTION KINETIC MARQUEES */}
      <div className="zfh-marquee" aria-hidden="true">
        <div className="zfh-marquee-track">
          {[...MARQUEE, ...MARQUEE].map((item, idx) => (
            <span className="zfh-marquee-item" key={`${item}-${idx}`}>
              {item}
              <span className="zfh-marquee-dot" />
            </span>
          ))}
        </div>
      </div>
      <div className="zfh-marquee-sub" aria-hidden="true">
        <div className="zfh-marquee-track">
          {[...SUB_MARQUEE, ...SUB_MARQUEE].map((item, idx) => (
            <span className="zfh-marquee-item" key={`${item}-${idx}`}>
              {item}
              <span className="zfh-marquee-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. PROGRAMS SHOWCASE WITH FILTER TABS + 3D TILT + SPOTLIGHT */}
      <section className="zfh-programs" aria-labelledby="zfhProgTitle">
        <div className="zfh-wrap">
          <div className="zfh-sec-head">
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 20 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span className="zfh-eyebrow is-dark"><i></i> OUR PROGRAMS</span>
              <h2 id="zfhProgTitle" className="zfh-sec-title">
                Structured plans for a <em>healthier you.</em>
              </h2>
            </motion.div>

            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <div className="zfh-prog-tabs" role="tablist" aria-label="Filter programs">
                {PROG_CATS.map((cat) => {
                  const active = cat === progCat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`zfh-prog-tab ${active ? "is-active" : ""}`}
                      onClick={() => setProgCat(cat)}
                    >
                      {active && (
                        <motion.span
                          layoutId="homeProgTab"
                          className="zfh-prog-tab-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      {cat}
                    </button>
                  );
                })}
              </div>
              <a className="zfh-text-link" href="programs.html">
                All programs <Icon name="upRight" size={14} />
              </a>
            </div>
          </div>

          <div className="zfh-prog-grid">
            {filteredProgs.map((p, idx) => (
              <TiltLinkCard key={p.num} href={p.href} className="zfh-prog-card" delay={idx * 0.06}>
                <div className="zfh-prog-media">
                  <img src={p.image()} alt={p.alt} loading="lazy" width="600" height="450" />
                  <span className="zfh-prog-num">{p.num}</span>
                  <span className="zfh-prog-dur">{p.dur}</span>
                </div>
                <div className="zfh-prog-body">
                  <small>{p.kicker}</small>
                  <h3>{p.title}</h3>
                  <p>{p.desc}</p>
                  <div className="zfh-card-cta-row">
                    <span className="zfh-card-cta">Explore track</span>
                    <span className="zfh-arrow-chip"><Icon name="arrow" size={13} /></span>
                  </div>
                </div>
                <span className="zfh-prog-bar" aria-hidden="true" />
              </TiltLinkCard>
            ))}
          </div>
        </div>
      </section>

      {/* 3B. WORD-BY-WORD SCROLL-SCRUBBED MANIFESTO */}
      <ManifestoBand />

      {/* 4. UNIFIED WELLNESS & EXPERIENCE SANCTUARY */}
      <section className="zfh-sanctuary" aria-labelledby="zfhSancTitle">
        <div className="zfh-wrap zfh-sanc-grid">
          <motion.div
            className="zfh-sanc-visual"
            initial={reduced ? undefined : { opacity: 0, scale: 0.94 }}
            whileInView={reduced ? undefined : { opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={pillar.id}
                src={pillar.image()}
                alt={pillar.alt}
                loading="lazy"
                initial={{ opacity: 0, scale: 1.08 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              />
            </AnimatePresence>
            <div className="zfh-sanc-overlay">
              <div>
                <span>{pillar.tag}</span>
                <strong>{pillar.headline}</strong>
              </div>
              <div className="zfh-sanc-pulse" aria-hidden="true">LIVE</div>
            </div>
          </motion.div>

          <div>
            <span className="zfh-eyebrow"><i></i> THE ZENFIT DIFFERENCE</span>
            <h2 id="zfhSancTitle" className="zfh-sec-title is-light">
              Small steps. <em>Big changes.</em>
            </h2>
            <p className="zfh-sec-sub is-light">
              Wellness isn&apos;t separate from training — it&apos;s how you feel when movement, recovery, and everyday life move together.
            </p>

            <div
              className="zfh-pillar-tabs"
              role="tablist"
              aria-label="ZenFit pillars"
              onMouseEnter={() => setPillarPaused(true)}
              onMouseLeave={() => setPillarPaused(false)}
            >
              {PILLARS.map((p, idx) => {
                const active = idx === pillarIdx;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zfh-pillar-tab ${active ? "is-active" : ""}`}
                    onClick={() => setPillarIdx(idx)}
                  >
                    <span className="zfh-pillar-icon"><Icon name={p.icon} size={18} /></span>
                    <div>
                      <h3>{p.label}</h3>
                      <p>{p.sub}</p>
                    </div>
                    {active && !reduced && !pillarPaused && (
                      <motion.span
                        key={`pbar-${pillarIdx}`}
                        className="zfh-pillar-prog"
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 5.5, ease: "linear" }}
                      />
                    )}
                  </button>
                );
              })}
            </div>

            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <MagneticLink className="zfh-btn zfh-btn-lime" href="wellness.html">
                Explore Wellness <Icon name="arrow" size={15} />
              </MagneticLink>
              <MagneticLink className="zfh-btn zfh-btn-glass" href="about.html">
                Our Philosophy
              </MagneticLink>
            </div>
          </div>
        </div>
      </section>

      {/* 5. WEEKLY CLASS SCHEDULE */}
      <section className="zfh-schedule" aria-labelledby="zfhSchedTitle">
        <div className="zfh-wrap">
          <div className="zfh-sec-head">
            <div>
              <span className="zfh-eyebrow is-dark"><i></i> WEEKLY PREVIEW</span>
              <h2 id="zfhSchedTitle" className="zfh-sec-title">
                A little space in <em>your day.</em>
              </h2>
            </div>
            <a className="zfh-text-link" href="programs.html">
              View all classes <Icon name="upRight" size={14} />
            </a>
          </div>

          <motion.div
            className="zfh-sched-card"
            initial={reduced ? undefined : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <div className="zfh-sched-top">
              <div>
                <strong style={{ fontFamily: "Manrope, sans-serif", fontSize: 18 }}>Sample weekly timetable</strong>
                <div style={{ fontSize: 12.5, color: "#56675d", marginTop: 3 }}>Select a day to reserve your trial spot</div>
              </div>
              <div className="zfh-day-tabs" role="tablist" aria-label="Select weekday">
                {DAYS.map((day, idx) => (
                  <button
                    key={day}
                    type="button"
                    role="tab"
                    aria-selected={idx === dayIdx}
                    className={`zfh-day-btn ${idx === dayIdx ? "is-active" : ""}`}
                    onClick={() => setDayIdx(idx)}
                  >
                    {idx === dayIdx && (
                      <motion.span
                        layoutId="homeDayPill"
                        className="zfh-day-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {day}
                  </button>
                ))}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={dayIdx}
                initial={reduced ? undefined : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.24, ease: EASE }}
              >
                {SCHEDULE[dayIdx].map(([time, name, meta, level, intensity, spots], idx) => (
                  <motion.div
                    className="zfh-sched-row"
                    key={`${dayIdx}-${name}`}
                    initial={reduced ? undefined : { opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.28, delay: idx * 0.05, ease: EASE }}
                  >
                    <span className="zfh-sched-time" style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
                      <Icon name="clock" size={14} /> {time}
                    </span>
                    <div className="zfh-sched-name">
                      <strong>
                        {name}
                        {idx === 0 && <span className="zfh-next-badge">Next Up</span>}
                      </strong>
                      <small>{meta}</small>
                    </div>
                    <span className="zfh-intensity" aria-label={`Intensity ${intensity} of 3`}>
                      {[1, 2, 3].map((dot) => (
                        <i key={dot} className={dot <= intensity ? "is-on" : ""} />
                      ))}
                    </span>
                    <span className="zfh-spots-pill">
                      <span className="zfh-spots-dot" aria-hidden="true" />
                      {spots}
                    </span>
                    <span className="zfh-level-pill">{level}</span>
                    <a
                      className="zfh-book-dot"
                      href={`free-trial.html?program=${encodeURIComponent(name)}`}
                      aria-label={`Book ${name}`}
                    >
                      <Icon name="upRight" size={15} />
                    </a>
                  </motion.div>
                ))}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 6. COACHES MINI-DECK WITH 3D TILT */}
      <section className="zfh-coaches" aria-labelledby="zfhCoachTitle">
        <div className="zfh-wrap">
          <div className="zfh-sec-head">
            <div>
              <span className="zfh-eyebrow is-dark"><i></i> EXPERT COACHING</span>
              <h2 id="zfhCoachTitle" className="zfh-sec-title">
                Train with coaches who <em>listen.</em>
              </h2>
            </div>
            <a className="zfh-text-link" href="trainers.html">
              Meet the full team <Icon name="upRight" size={14} />
            </a>
          </div>

          <div className="zfh-coach-grid">
            {COACHES.map((c, idx) => (
              <TiltLinkCard key={c.name} href="trainers.html" className="zfh-coach-card" delay={idx * 0.07}>
                <div className="zfh-coach-cover">
                  <img src={c.cover()} alt={`${c.role} session`} loading="lazy" />
                  <span className="zfh-coach-exp">{c.exp}</span>
                </div>
                <div className="zfh-coach-body">
                  <img className="zfh-coach-avatar" src={c.avatar()} alt={c.name} loading="lazy" width="54" height="54" />
                  <h3>{c.name}</h3>
                  <span>{c.role}</span>
                  <div className="zfh-coach-foot">
                    <span>View profile</span>
                    <Icon name="upRight" size={14} />
                  </div>
                </div>
              </TiltLinkCard>
            ))}
          </div>
        </div>
      </section>

      {/* 7. MEMBERSHIP PREVIEW WITH BILLING SWITCHER + ROTATING NEON BORDER */}
      <section className="zfh-membership" aria-labelledby="zfhMemTitle">
        <div className="zfh-wrap">
          <div className="zfh-sec-head">
            <div>
              <span className="zfh-eyebrow"><i></i> ALL-ACCESS PASSES</span>
              <h2 id="zfhMemTitle" className="zfh-sec-title is-light">
                Flexible plans, <em>one club.</em>
              </h2>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <div className="zfh-bill-switch" role="tablist" aria-label="Billing cycle">
                {[["monthly", "Monthly"], ["annual", "Annual -20%"]].map(([id, label]) => {
                  const active = billing === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      className={`zfh-bill-btn ${active ? "is-active" : ""}`}
                      onClick={() => setBilling(id)}
                    >
                      {active && (
                        <motion.span
                          layoutId="homeBillPill"
                          className="zfh-bill-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      {label}
                    </button>
                  );
                })}
              </div>
              <MagneticLink className="zfh-btn zfh-btn-glass" href="membership.html">
                Compare Tiers <Icon name="upRight" size={15} />
              </MagneticLink>
            </div>
          </div>

          <div className="zfh-tier-grid">
            {TIERS.map((t, idx) => {
              const rate = billing === "annual" ? Math.round(t.monthly * 0.8) : t.monthly;
              const saveYr = (t.monthly - rate) * 12;
              return (
                <motion.article
                  key={t.id}
                  className={`zfh-tier-card ${t.featured ? "is-featured" : ""}`}
                  initial={reduced ? undefined : { opacity: 0, y: 24 }}
                  whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.55, delay: idx * 0.08, ease: EASE }}
                  whileHover={reduced ? undefined : { y: -6 }}
                >
                  <span className="zfh-tier-badge">{t.badge}</span>
                  <h3>{t.id}</h3>
                  <p className="zfh-tier-price">
                    <span className="zfh-price-roll">
                      <AnimatePresence mode="wait">
                        <motion.span
                          key={`${t.id}-${billing}`}
                          style={{ display: "inline-block" }}
                          initial={reduced ? { opacity: 0 } : { y: 18, opacity: 0 }}
                          animate={{ y: 0, opacity: 1 }}
                          exit={reduced ? { opacity: 0 } : { y: -18, opacity: 0 }}
                          transition={{ duration: 0.24, ease: EASE }}
                        >
                          ₹{rate.toLocaleString("en-IN")}
                        </motion.span>
                      </AnimatePresence>
                    </span>{" "}
                    <span>/ month</span>
                  </p>
                  <div className="zfh-tier-save">
                    {saveYr > 0 ? `Save ₹${saveYr.toLocaleString("en-IN")} / year` : "Cancel anytime"}
                  </div>
                  <p>{t.desc}</p>
                  <ul className="zfh-tier-feats">
                    {t.feats.map((f) => (
                      <li key={f}><Icon name="check" size={14} /><span>{f}</span></li>
                    ))}
                  </ul>
                  <a
                    className={`zfh-btn ${t.featured ? "zfh-btn-lime" : "zfh-btn-glass"}`}
                    href={`free-trial.html?plan=${encodeURIComponent(t.id)}`}
                  >
                    Choose {t.id} <Icon name="upRight" size={14} />
                  </a>
                </motion.article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. 3D PERSPECTIVE COMMUNITY STORIES */}
      <section id="community" className="zfh-community" aria-labelledby="zfhCommTitle">
        <div className="zfh-wrap">
          <div className="zfh-sec-head">
            <div>
              <span className="zfh-eyebrow is-dark"><i></i> REAL PEOPLE, REAL PROGRESS</span>
              <h2 id="zfhCommTitle" className="zfh-sec-title">
                Good things happen when we <em>move together.</em>
              </h2>
            </div>
          </div>

          <div className="zfh-comm-grid">
            <motion.div
              ref={commRef}
              className="zfh-quote-card"
              style={reduced ? undefined : { rotateX: commRotX, rotateY: commRotY, transformPerspective: 1000 }}
              onMouseMove={(e) => {
                if (reduced || !commRef.current) return;
                const r = commRef.current.getBoundingClientRect();
                cmx.set((e.clientX - r.left) / r.width - 0.5);
                cmy.set((e.clientY - r.top) / r.height - 0.5);
              }}
              onMouseLeave={() => { cmx.set(0); cmy.set(0); }}
            >
              <div>
                <div className="zfh-stars" aria-label="5 out of 5 stars">★★★★★</div>
                <AnimatePresence mode="wait">
                  <motion.blockquote
                    key={storyIdx}
                    initial={reduced ? undefined : { opacity: 0, x: storyDir * 20, filter: "blur(4px)" }}
                    animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                    exit={reduced ? undefined : { opacity: 0, x: storyDir * -16, filter: "blur(3px)" }}
                    transition={{ duration: 0.34, ease: EASE }}
                  >
                    “{story.quote}”
                  </motion.blockquote>
                </AnimatePresence>
              </div>

              <div className="zfh-author-row">
                <div>
                  <strong>{story.name}</strong>
                  <small>{story.role}</small>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <div className="zfh-comm-dots" role="tablist" aria-label="Community stories">
                    {STORIES.map((s, idx) => {
                      const active = idx === storyIdx;
                      return (
                        <button
                          key={s.name}
                          type="button"
                          aria-label={`Story from ${s.name}`}
                          aria-selected={active}
                          className={`zfh-comm-dot ${active ? "is-active" : ""}`}
                          onClick={() => {
                            setStoryDir(idx >= storyIdx ? 1 : -1);
                            setStoryIdx(idx);
                          }}
                        >
                          {active && !reduced && (
                            <motion.span
                              key={`cdot-${storyIdx}`}
                              className="zfh-comm-dot-fill"
                              initial={{ scaleX: 0 }}
                              animate={{ scaleX: 1 }}
                              transition={{ duration: 5.8, ease: "linear" }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    className="zfh-comm-arrow"
                    aria-label="Previous story"
                    onClick={() => { setStoryDir(-1); setStoryIdx((i) => (i - 1 + STORIES.length) % STORIES.length); }}
                  >
                    <Icon name="arrowLeft" size={14} />
                  </button>
                  <button
                    type="button"
                    className="zfh-comm-arrow"
                    aria-label="Next story"
                    onClick={() => { setStoryDir(1); setStoryIdx((i) => (i + 1) % STORIES.length); }}
                  >
                    <Icon name="arrow" size={14} />
                  </button>
                </div>
              </div>
            </motion.div>

            <div className="zfh-comm-photo">
              <AnimatePresence mode="wait">
                <motion.img
                  key={storyIdx}
                  src={story.image()}
                  alt={story.alt}
                  loading="lazy"
                  initial={{ opacity: 0, scale: 1.07 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: EASE }}
                />
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* 9. JOURNAL ISSUE 04 TEASER */}
      <section className="zfh-journal" aria-labelledby="zfhJourTitle">
        <div className="zfh-wrap">
          <div className="zfh-sec-head">
            <div>
              <span className="zfh-eyebrow is-dark"><i></i> FROM THE JOURNAL · ISSUE 04</span>
              <h2 id="zfhJourTitle" className="zfh-sec-title">
                Read slower. <em>Move smarter.</em>
              </h2>
            </div>
            <a className="zfh-text-link" href="journal.html">
              Open Reading Room <Icon name="upRight" size={14} />
            </a>
          </div>

          <div className="zfh-journal-grid">
            {JOURNAL_TEASERS.map((j, idx) => (
              <TiltLinkCard
                key={j.id}
                href={`article.html?story=${encodeURIComponent(j.id)}`}
                className="zfh-j-card"
                delay={idx * 0.08}
              >
                <div className="zfh-j-media">
                  <img src={j.image()} alt={j.alt} loading="lazy" />
                  <span className="zfh-j-stamp">Issue 04</span>
                </div>
                <div className="zfh-j-body">
                  <small>{j.cat}</small>
                  <h3>{j.title}</h3>
                </div>
              </TiltLinkCard>
            ))}
          </div>
        </div>
      </section>

      {/* 10. RADAR PORTAL CLOSING CTA */}
      <section className="zfh-cta" aria-labelledby="zfhCtaTitle">
        <div className="zfh-wrap">
          <motion.div
            className="zfh-cta-card"
            initial={reduced ? undefined : { opacity: 0, y: 28, scale: 0.97 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <img src={img("prog-cta-bg.jpg")} alt="ZenFit sanctuary atmosphere" loading="lazy" />
            <span className="zfh-radar" aria-hidden="true" />
            <span className="zfh-radar r2" aria-hidden="true" />
            <span className="zfh-radar r3" aria-hidden="true" />

            <span className="zfh-eyebrow"><i></i> READY WHEN YOU ARE</span>
            <h2 id="zfhCtaTitle" className="zfh-cta-title">
              Your healthier journey starts <em>today.</em>
            </h2>
            <p className="zfh-cta-sub">
              Experience ZenFit with a complimentary 7-day trial — explore strength, mobility, recovery, and coaching with zero commitment.
            </p>
            <div className="zfh-cta-actions">
              <MagneticLink className="zfh-btn zfh-btn-lime" href="free-trial.html">
                Start Free Trial <Icon name="arrow" size={16} />
              </MagneticLink>
              <MagneticLink className="zfh-btn zfh-btn-glass" href="about.html">
                Our Story
              </MagneticLink>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

const rootEl = document.getElementById("homeRoot");
if (rootEl) {
  createRoot(rootEl).render(<HomeApp />);
}
