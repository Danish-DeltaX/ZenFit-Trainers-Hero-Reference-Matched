import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const assetMap = import.meta.glob(
  "../assets/images/{about-gym-story-new,zenfit-gym-environment,prog-cta-bg,prog-strength,prog-mobility,prog-journey-recover,prog-journey-progress,prog-journey-fuel,prog-mind,well-mindful}.{webp,jpg}",
  { eager: true, import: "default" }
);
const img = (name) => assetMap[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];

const CHAPTERS = [
  {
    id: "spark",
    year: "2024",
    num: "01",
    tab: "The Spark",
    title: "Reimagining what a gym should feel like.",
    text: "ZenFit began with one question: why do most fitness clubs feel loud, intimidating, and disconnected from real wellbeing? We designed a calmer, smarter space built around longevity.",
    metric: "1 Vision",
    metricSub: "Strength meets stillness",
    image: () => img("about-gym-story-new.webp"),
    alt: "Calm architectural ZenFit gym interior",
  },
  {
    id: "fusion",
    year: "2025",
    num: "02",
    tab: "Holistic Fusion",
    title: "Uniting performance, mobility & recovery.",
    text: "We brought certified strength coaches, yoga & breathwork guides, and practical nutritionists under one roof — ending the divide between training hard and recovering well.",
    metric: "4 Pillars",
    metricSub: "Integrated under one roof",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Warm cedar recovery lounge with linen towels and eucalyptus",
  },
  {
    id: "today",
    year: "2026",
    num: "03",
    tab: "Today",
    title: "A thriving sanctuary for everyday athletes.",
    text: "Over 600 members train, restore, and build lifelong habits inside a sunlit emerald-and-oak studio designed to lower noise and elevate focus from the moment you walk in.",
    metric: "600+",
    metricSub: "Active ZenFit community",
    image: () => img("prog-strength.jpg"),
    alt: "Focused strength session in ZenFit's dark emerald studio",
  },
  {
    id: "future",
    year: "NEXT",
    num: "04",
    tab: "The Future",
    title: "Personalized coaching powered by human care.",
    text: "Next, we're expanding recovery science, guided breathwork lounges, and smarter progress tracking — keeping real human coaching at the very center of everything.",
    metric: "Always On",
    metricSub: "Evolving with you",
    image: () => img("prog-journey-progress.jpg"),
    alt: "Athlete overlooking misty green valleys at sunrise",
  },
];

const QUOTES = [
  { text: "Walking into ZenFit feels like exhaling after a long day. I'm stronger and calmer than ever.", by: "Ananya S.", role: "Member · 14 months" },
  { text: "Zero ego, incredible coaching, and a space that actually makes you want to show up at 7 AM.", by: "Rohan V.", role: "Member · 9 months" },
  { text: "Pairing heavy lifting with cedar recovery and breathwork completely fixed my sleep.", by: "Meera N.", role: "Member · 11 months" },
];

const SPACES = [
  { label: "STRENGTH FLOOR", title: "Dark Emerald Power Zone", img: () => img("prog-cta-bg.jpg") },
  { label: "MAIN STUDIO", title: "Light-Filled Training Hall", img: () => img("zenfit-gym-environment.webp") },
  { label: "RECOVERY LOUNGE", title: "Cedar Sauna & Stillness", img: () => img("prog-journey-recover.jpg") },
  { label: "MOBILITY DECK", title: "Sunlit Yoga & Flow Room", img: () => img("prog-mobility.jpg") },
];

const COMPARISON = [
  { topic: "Training Approach", old: "Random workouts & chase-exhaustion routines", zen: "Structured progression balanced with active recovery" },
  { topic: "Environment", old: "Harsh lights, cramped racks & blaring noise", zen: "Calm botanical design, natural daylight & clear space" },
  { topic: "Guidance", old: "Left alone to guess form & plans", zen: "Certified coaches tailoring sessions to your body" },
  { topic: "Success Metric", old: "Short-term scale drops & burnout", zen: "Strength, sleep, mobility, mood & lifelong consistency" },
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
    check: <path d="m5 12 4.5 4.5L19 7" />,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    sparkles: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />,
    heart: <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />,
    compass: <><circle cx="12" cy="12" r="9" /><polygon points="16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9 16.2 7.8" /></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
  };
  return <svg {...props}>{paths[name] || paths.check}</svg>;
}

/* Magnetic Hover Button (Framer signature feel) */
function MagneticButton({ className, href, children, reduced }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 320, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 320, damping: 20, mass: 0.4 });

  const onMove = (e) => {
    if (reduced || !ref.current || window.matchMedia("(hover: none)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.22);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.22);
  };
  const onLeave = () => { x.set(0); y.set(0); };

  return (
    <motion.a
      ref={ref}
      href={href}
      className={className}
      style={reduced ? undefined : { x: sx, y: sy }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      whileTap={reduced ? undefined : { scale: 0.95 }}
    >
      {children}
    </motion.a>
  );
}

/* Count-Up Metric */
function Counter({ value, suffix = "", reduced }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const [display, setDisplay] = useState(reduced ? value : 0);

  useEffect(() => {
    if (!inView || reduced) return;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / 1300);
      setDisplay(Math.round(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }, [inView, value, reduced]);

  return <span ref={ref}>{display}{suffix}</span>;
}

/* Live Faridabad Studio Clock Card */
function LiveClockCard() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const istString = now.toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
  const hourIST = Number(
    new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", hour: "numeric", hour12: false }).format(now)
  );
  const dayIST = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", weekday: "short" }).format(now);
  const isOpen = dayIST !== "Sun" && hourIST >= 6 && hourIST < 21;

  return (
    <div className="zfa-bento-tile zfa-tile-clock">
      <div className="zfa-clock-top">
        <span className={`zfa-open-badge ${isOpen ? "is-open" : ""}`}>
          <i /> {isOpen ? "STUDIO OPEN" : "OPENS 6:00 AM"}
        </span>
        <Icon name="clock" size={16} />
      </div>
      <div className="zfa-clock-time">{istString}</div>
      <small>Faridabad, India &middot; IST ({dayIST})</small>
    </div>
  );
}

/* Scroll-Scrubbed Word-by-Word Manifesto */
function ManifestoWord({ word, progress, range, reduced }) {
  const opacity = useTransform(progress, range, [0.15, 1]);
  const isAccent = /^(sharpen|strengthen|love|rhythm)$/.test(word.replace(/[^a-z]/gi, "").toLowerCase());
  return (
    <motion.span style={reduced ? undefined : { opacity }} className={isAccent ? "zfa-manifesto-accent" : ""}>
      {word}{" "}
    </motion.span>
  );
}

function ManifestoSection({ reduced }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 82%", "end 45%"] });
  const words =
    "Fitness shouldn't drain your life. It should sharpen your mind, strengthen your body, and build a rhythm you love returning to — every single day.".split(" ");

  return (
    <section className="zfa-manifesto" ref={ref} aria-label="ZenFit manifesto">
      <div className="zfa-wrap">
        <span className="zfa-eyebrow is-dark"><i /> OUR MANIFESTO</span>
        <p className="zfa-manifesto-text">
          {words.map((word, i) => {
            const start = i / words.length;
            return (
              <ManifestoWord
                key={`${word}-${i}`}
                word={word}
                progress={scrollYProgress}
                range={[start, Math.min(1, start + 1.45 / words.length)]}
                reduced={reduced}
              />
            );
          })}
        </p>
      </div>
    </section>
  );
}

/* Dribbble-style Interactive Bento Grid */
function BentoShowcase({ reduced }) {
  const [quoteIdx, setQuoteIdx] = useState(0);
  useEffect(() => {
    const t = window.setInterval(() => setQuoteIdx((q) => (q + 1) % QUOTES.length), 4500);
    return () => window.clearInterval(t);
  }, []);

  const sparkPath = "M8 78 C38 72, 54 44, 88 48 C122 52, 138 24, 172 28 C206 32, 224 14, 260 12";

  return (
    <section className="zfa-bento-showcase" aria-labelledby="zfaBentoTitle">
      <div className="zfa-wrap">
        <div className="zfa-bento-head">
          <span className="zfa-eyebrow is-dark"><i /> INSIDE THE NUMBERS</span>
          <h2 id="zfaBentoTitle">Designed around <em>measurable</em> calm.</h2>
        </div>

        <div className="zfa-bento-matrix">
          {/* 1. Large Stat Spotlight */}
          <motion.div
            className="zfa-bento-tile zfa-tile-hero"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, ease: EASE }}
            whileHover={reduced ? undefined : { y: -5 }}
          >
            <img src={img("prog-strength.jpg")} alt="ZenFit strength training" loading="lazy" />
            <div className="zfa-tile-shade" aria-hidden="true" />
            <div className="zfa-tile-content">
              <span className="zfa-tile-tag">ACTIVE COMMUNITY</span>
              <strong><Counter value={600} suffix="+" reduced={reduced} /></strong>
              <p>Everyday athletes training smarter inside our calm, light-filled sanctuary.</p>
            </div>
          </motion.div>

          {/* 2. Consistency Sparkline Graph */}
          <motion.div
            className="zfa-bento-tile zfa-tile-graph"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.06, ease: EASE }}
          >
            <div className="zfa-graph-head">
              <div>
                <small>MEMBER CONSISTENCY</small>
                <strong><Counter value={94} suffix="%" reduced={reduced} /></strong>
              </div>
              <span className="zfa-graph-pill">+28% YoY</span>
            </div>
            <svg viewBox="0 0 268 92" className="zfa-spark" aria-hidden="true">
              <defs>
                <linearGradient id="zfaSparkFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#baff35" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#baff35" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${sparkPath} L260 92 L8 92 Z`} fill="url(#zfaSparkFill)" />
              <motion.path
                d={sparkPath}
                fill="none"
                stroke="#baff35"
                strokeWidth="3.2"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true, amount: 0.4 }}
                transition={{ duration: reduced ? 0 : 1.35, ease: EASE }}
              />
              <motion.circle
                cx="260"
                cy="12"
                r="5"
                fill="#baff35"
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: 1.2, duration: 0.3 }}
              />
            </svg>
            <span className="zfa-graph-foot">Weekly attendance growth after 12 weeks</span>
          </motion.div>

          {/* 3. Live Studio Clock */}
          <LiveClockCard />

          {/* 4. Lime Highlight Satisfaction Card */}
          <motion.div
            className="zfa-bento-tile zfa-tile-lime"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.12, ease: EASE }}
            whileHover={reduced ? undefined : { y: -5 }}
          >
            <span className="zfa-tile-eyebrow">MEMBER RATING</span>
            <strong>4.9<small>/5</small></strong>
            <p>Across coaching, recovery spaces, and long-term habit support.</p>
          </motion.div>

          {/* 5. Animated Quote Switcher Card */}
          <div className="zfa-bento-tile zfa-tile-quote">
            <span className="zfa-quote-mark" aria-hidden="true">&ldquo;</span>
            <AnimatePresence mode="wait">
              <motion.div
                key={quoteIdx}
                initial={reduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -12 }}
                transition={{ duration: reduced ? 0 : 0.32, ease: EASE }}
              >
                <p>{QUOTES[quoteIdx].text}</p>
                <div className="zfa-quote-meta">
                  <strong>{QUOTES[quoteIdx].by}</strong>
                  <span>{QUOTES[quoteIdx].role}</span>
                </div>
              </motion.div>
            </AnimatePresence>
            <div className="zfa-quote-dots">
              {QUOTES.map((q, i) => (
                <button
                  key={q.by}
                  type="button"
                  className={i === quoteIdx ? "is-on" : ""}
                  aria-label={`Read quote ${i + 1}`}
                  onClick={() => setQuoteIdx(i)}
                />
              ))}
            </div>
          </div>

          {/* 6. Recovery Photo Feature Tile */}
          <motion.div
            className="zfa-bento-tile zfa-tile-photo"
            initial={reduced ? false : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55, delay: 0.16, ease: EASE }}
          >
            <img src={img("prog-journey-recover.jpg")} alt="Cedar recovery sanctuary" loading="lazy" />
            <div className="zfa-tile-shade" aria-hidden="true" />
            <div className="zfa-tile-caption">
              <small>4 INTEGRATED PILLARS</small>
              <strong>Train · Fuel · Recover · Grow</strong>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

/* Sticky Split Scroll Chapters (Awwwards / Apple style) */
function StickyStory({ reduced }) {
  const [active, setActive] = useState(0);

  return (
    <section className="zfa-sticky-story" id="zfa-story" aria-labelledby="zfaStoryTitle">
      <div className="zfa-wrap zfa-sticky-grid">
        <div className="zfa-sticky-left">
          <span className="zfa-eyebrow"><i /> OUR EVOLUTION</span>
          <h2 id="zfaStoryTitle">Where we&rsquo;ve been.<br />Where we&rsquo;re <em>headed.</em></h2>
          <p>Scroll through the chapters shaping ZenFit into a modern sanctuary for longevity, strength, and calm focus.</p>

          <div className="zfa-chapter-index">
            {CHAPTERS.map((c, i) => (
              <button
                key={c.id}
                type="button"
                className={i === active ? "is-active" : ""}
                onClick={() => {
                  setActive(i);
                  document.getElementById(`zfa-chap-${c.id}`)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
                }}
              >
                <small>{c.year}</small>
                <strong>{c.tab}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="zfa-sticky-right">
          {CHAPTERS.map((c, i) => (
            <motion.article
              id={`zfa-chap-${c.id}`}
              key={c.id}
              className="zfa-chapter-card"
              onViewportEnter={() => setActive(i)}
              viewport={{ amount: 0.5 }}
              initial={reduced ? false : { opacity: 0, y: 32 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              transition={{ duration: 0.65, ease: EASE }}
            >
              <div className="zfa-chap-media">
                <img src={c.image()} alt={c.alt} loading="lazy" />
                <div className="zfa-chap-shade" aria-hidden="true" />
                <div className="zfa-chap-metric">
                  <strong>{c.metric}</strong>
                  <span>{c.metricSub}</span>
                </div>
              </div>
              <div className="zfa-chap-body">
                <span>CHAPTER {c.num} &middot; {c.year}</span>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Main About Page */
function AboutApp() {
  const reduced = useReducedMotion();
  const [activeSpace, setActiveSpace] = useState(0);
  const [mode, setMode] = useState("zen");

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const floatLeftY = useTransform(scrollYProgress, [0, 1], [0, -48]);
  const floatRightY = useTransform(scrollYProgress, [0, 1], [0, -72]);
  const frameScale = useTransform(scrollYProgress, [0, 0.7], [0.94, 1]);
  const frameRotateX = useTransform(scrollYProgress, [0, 0.6], [7, 0]);

  return (
    <div className="zfa-page">
      {/* 1. Framer-Grade Kinetic Hero with Floating Parallax Frames */}
      <section className="zfa-hero" ref={heroRef} aria-labelledby="zfaHeroTitle">
        <div className="zfa-horizon-grid" aria-hidden="true" />
        <div className="zfa-orb zfa-orb-1" aria-hidden="true" />
        <div className="zfa-orb zfa-orb-2" aria-hidden="true" />

        <div className="zfa-wrap">
          <div className="zfa-hero-center">
            <motion.div
              className="zfa-status-pill"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="zfa-live-dot" /> EST. 2024 &middot; FARIDABAD &middot; SCIENCE + STILLNESS
            </motion.div>

            <motion.h1
              id="zfaHeroTitle"
              initial={reduced ? false : { opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.06, ease: EASE }}
            >
              Built for the Future of<br />
              <em>Human Energy.</em>
            </motion.h1>

            <motion.p
              className="zfa-hero-lead"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
            >
              ZenFit unites progressive strength, guided recovery, breathwork, and human coaching inside one calm, future-ready sanctuary.
            </motion.p>

            <motion.div
              className="zfa-hero-actions"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
            >
              <MagneticButton className="zfa-btn zfa-btn-lime" href="#zfa-story" reduced={reduced}>
                Explore Our Story <Icon name="arrow" size={17} />
              </MagneticButton>
              <MagneticButton className="zfa-btn zfa-btn-glass" href="free-trial.html" reduced={reduced}>
                Book Free Visit <Icon name="arrowUpRight" size={16} />
              </MagneticButton>
            </motion.div>

            {/* Floating Parallax Side Frames */}
            <motion.div className="zfa-float-frame zfa-float-left" style={reduced ? undefined : { y: floatLeftY }} aria-hidden="true">
              <img src={img("well-mindful.jpg")} alt="" />
              <span>BREATH &amp; CALM</span>
            </motion.div>
            <motion.div className="zfa-float-frame zfa-float-right" style={reduced ? undefined : { y: floatRightY }} aria-hidden="true">
              <img src={img("prog-journey-fuel.jpg")} alt="" />
              <span>SMART FUEL</span>
            </motion.div>
          </div>

          <motion.div
            className="zfa-hero-stage"
            style={reduced ? undefined : { scale: frameScale, rotateX: frameRotateX, transformPerspective: 1200 }}
            initial={reduced ? false : { opacity: 0, y: 38 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.22, ease: EASE }}
          >
            <img src={img("prog-cta-bg.jpg")} alt="Sunlit architectural interior of the ZenFit dark-emerald training studio" fetchPriority="high" />
            <div className="zfa-stage-shade" aria-hidden="true" />
            <div className="zfa-scanline" aria-hidden="true" />

            <motion.div className="zfa-hud zfa-hud-tl" animate={reduced ? undefined : { y: [0, -6, 0] }} transition={{ duration: 4.6, repeat: Infinity, ease: "easeInOut" }}>
              <span className="zfa-hud-dot" />
              <div><small>METHODOLOGY</small><strong>Strength + Recovery</strong></div>
            </motion.div>

            <motion.div className="zfa-hud zfa-hud-br" animate={reduced ? undefined : { y: [0, 6, 0] }} transition={{ duration: 5.2, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}>
              <span className="zfa-hud-icon"><Icon name="sparkles" size={15} /></span>
              <div><small>COMMUNITY</small><strong>600+ Everyday Athletes</strong></div>
            </motion.div>

            <div className="zfa-stage-caption">
              <span>ZENFIT FLAGSHIP STUDIO</span>
              <small>DESIGNED FOR FOCUS &amp; LONGEVITY</small>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. Dual Opposing Kinetic Marquee */}
      <div className="zfa-marquee-wrap" aria-hidden="true">
        <div className="zfa-marquee zfa-marquee-fwd">
          {[0, 1].map((d) => (
            <div key={d} className="zfa-marquee-group">
              <span>LONGEVITY FIRST</span><i>✦</i>
              <span>SCIENCE-BACKED</span><i>✦</i>
              <span>HUMAN COACHING</span><i>✦</i>
              <span>CALM ARCHITECTURE</span><i>✦</i>
              <span>RECOVERY LED</span><i>✦</i>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Scroll-Scrubbed Word-by-Word Manifesto */}
      <ManifestoSection reduced={reduced} />

      {/* 4. Dribbble-style Interactive Bento Showcase */}
      <BentoShowcase reduced={reduced} />

      {/* 5. Sticky Split Scroll Story Chapters */}
      <StickyStory reduced={reduced} />

      {/* 6. Interactive Comparison Switcher */}
      <section className="zfa-compare" aria-labelledby="zfaCompareTitle">
        <div className="zfa-wrap">
          <div className="zfa-compare-card">
            <div className="zfa-compare-head">
              <div>
                <span className="zfa-eyebrow"><i /> THE DIFFERENCE</span>
                <h2 id="zfaCompareTitle">Old model vs. <em>The ZenFit Way.</em></h2>
              </div>
              <div className="zfa-compare-toggle" role="tablist" aria-label="Compare gym philosophies">
                <button type="button" role="tab" aria-selected={mode === "old"} className={mode === "old" ? "is-active" : ""} onClick={() => setMode("old")}>
                  {mode === "old" && <motion.span layoutId="zfaCompPill" className="zfa-comp-pill is-old" />}
                  <span>Traditional Gym</span>
                </button>
                <button type="button" role="tab" aria-selected={mode === "zen"} className={mode === "zen" ? "is-active" : ""} onClick={() => setMode("zen")}>
                  {mode === "zen" && <motion.span layoutId="zfaCompPill" className="zfa-comp-pill" />}
                  <span>The ZenFit Way</span>
                </button>
              </div>
            </div>

            <div className="zfa-compare-list">
              {COMPARISON.map((row) => (
                <div key={row.topic} className={`zfa-compare-row ${mode === "zen" ? "is-zen" : "is-old"}`}>
                  <div className="zfa-comp-topic">{row.topic}</div>
                  <div className="zfa-comp-val">
                    <span className="zfa-comp-icon"><Icon name={mode === "zen" ? "check" : "x"} size={14} /></span>
                    <AnimatePresence mode="wait">
                      <motion.span
                        key={`${row.topic}-${mode}`}
                        initial={reduced ? false : { opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reduced ? undefined : { opacity: 0, y: -8 }}
                        transition={{ duration: reduced ? 0 : 0.25, ease: EASE }}
                      >
                        {mode === "zen" ? row.zen : row.old}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 7. Hover-Expanding Architecture Gallery */}
      <section className="zfa-spaces" aria-labelledby="zfaSpacesTitle">
        <div className="zfa-wrap">
          <div className="zfa-spaces-head">
            <span className="zfa-eyebrow is-dark"><i /> INSIDE THE SANCTUARY</span>
            <h2 id="zfaSpacesTitle">Designed to <em>inspire</em> focus.</h2>
          </div>

          <div className="zfa-gallery">
            {SPACES.map((s, i) => (
              <div
                key={s.label}
                className={`zfa-gal-item ${activeSpace === i ? "is-active" : ""}`}
                onMouseEnter={() => setActiveSpace(i)}
                onClick={() => setActiveSpace(i)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") setActiveSpace(i); }}
              >
                <img src={s.img()} alt={s.title} loading="lazy" />
                <div className="zfa-gal-shade" aria-hidden="true" />
                <div className="zfa-gal-copy">
                  <small>{s.label}</small>
                  <strong>{s.title}</strong>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Radar Portal Closing CTA with Magnetic Buttons */}
      <section className="zfa-final" aria-labelledby="zfaFinalTitle">
        <div className="zfa-wrap">
          <motion.div
            className="zfa-final-card"
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            <div className="zfa-radar zfa-radar-1" aria-hidden="true" />
            <div className="zfa-radar zfa-radar-2" aria-hidden="true" />
            <div className="zfa-radar zfa-radar-3" aria-hidden="true" />
            <div className="zfa-final-copy">
              <span className="zfa-eyebrow"><i /> JOIN THE MOVEMENT</span>
              <h2 id="zfaFinalTitle">Step into your<br /><em>next era.</em></h2>
              <p>Experience the space, meet the coaches, and feel the ZenFit difference with a complimentary first visit.</p>
              <div className="zfa-final-actions">
                <MagneticButton className="zfa-btn zfa-btn-lime" href="free-trial.html" reduced={reduced}>
                  Start Free Trial <Icon name="arrowUpRight" size={17} />
                </MagneticButton>
                <MagneticButton className="zfa-btn zfa-btn-glass" href="trainers.html" reduced={reduced}>
                  Meet Our Coaches
                </MagneticButton>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

const root = document.getElementById("aboutRoot");
if (root) createRoot(root).render(<AboutApp />);
