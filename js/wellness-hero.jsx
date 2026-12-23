import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const wellAssets = import.meta.glob("../assets/images/{well-*,prog-mind,prog-journey-*,prog-mobility,wellness-lifestyle-premium}.{jpg,webp}", { eager: true, import: "default" });
const img = (name) => wellAssets[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];

const MOODS = [
  {
    id: "focused",
    label: "Focused",
    icon: "sparkles",
    mode: "box",
    note: "Try 3 cycles of Box Focus (4·4·4·4) to quiet mental chatter and lock into deep work.",
    cta: "Launch Box Focus",
    target: "#wellness-breathe",
  },
  {
    id: "rested",
    label: "Rested",
    icon: "moon",
    mode: "calm",
    note: "Switch to 4-7-8 Sleep breathing with Soft Ocean sound to gently slow your heart rate.",
    cta: "Start 4-7-8 Calm",
    target: "#wellness-breathe",
  },
  {
    id: "energized",
    label: "Energized",
    icon: "sun",
    mode: "energy",
    note: "Use Morning Reset (4·2·4) followed by 500ml lime water to shake off sluggish energy.",
    cta: "Start Morning Reset",
    target: "#wellness-breathe",
  },
  {
    id: "grounded",
    label: "Grounded",
    icon: "leaf",
    mode: "box",
    note: "Pair slow mindful breathing with a short afternoon walk and our Daily Balance rituals.",
    cta: "Explore Daily Rituals",
    target: "#wellness-pillars",
  },
];

const SOUNDSCAPES = [
  { id: "off", label: "Silent" },
  { id: "rain", label: "Rain" },
  { id: "ocean", label: "Ocean" },
  { id: "drone", label: "Warm Tone" },
];

const BREATH_MODES = [
  {
    id: "box",
    label: "Box Focus",
    tag: "4 · 4 · 4 · 4",
    desc: "Steadies focus, eases racing thoughts, and anchors calm alertness.",
    phases: [
      { label: "Breathe In", sec: 4, scale: 1.38 },
      { label: "Hold Gently", sec: 4, scale: 1.38 },
      { label: "Exhale Slowly", sec: 4, scale: 0.92 },
      { label: "Hold Empty", sec: 4, scale: 0.92 },
    ],
  },
  {
    id: "calm",
    label: "4-7-8 Sleep",
    tag: "4 · 7 · 8",
    desc: "Slows heart rate and signals your nervous system for deep rest.",
    phases: [
      { label: "Breathe In", sec: 4, scale: 1.4 },
      { label: "Hold Quietly", sec: 7, scale: 1.4 },
      { label: "Long Exhale", sec: 8, scale: 0.9 },
    ],
  },
  {
    id: "energy",
    label: "Morning Reset",
    tag: "4 · 2 · 4",
    desc: "A crisp rhythmic breath to clear morning fog and awaken energy.",
    phases: [
      { label: "Inhale Deeply", sec: 4, scale: 1.36 },
      { label: "Pause", sec: 2, scale: 1.36 },
      { label: "Release Cleanly", sec: 4, scale: 0.94 },
    ],
  },
];

const PILLARS = [
  {
    id: "nourish",
    num: "01",
    tab: "Nourish",
    title: "Fuel with real, vibrant simplicity.",
    subtitle: "Nutrition & Hydration",
    image: () => img("prog-journey-fuel.jpg"),
    alt: "Matcha smoothie bowl topped with berries and chia beside a ribbed glass lime water carafe",
    body: "No restrictive food rules — just balanced, colorful plates, steady hydration, and gentle meal rhythms that sustain focus and recovery through busy days.",
    stat: "80/20",
    statLabel: "Sustainable balance",
    article: "article.html?story=nutrition",
    rituals: [
      "Start the morning with 500ml water + fresh lime",
      "Include protein & greens at your main midday meal",
      "Swap one late snack for herbal tea & calm wind-down",
    ],
  },
  {
    id: "recover",
    num: "02",
    tab: "Recover",
    title: "Rest deeply so effort actually sticks.",
    subtitle: "Sleep & Restoration",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Minimalist luxury spa recovery lounge with cedar slats, rolled linen towels, and eucalyptus",
    body: "Progress happens when you recover, not just when you push. Build restorative sleep cues, deliberate deloads, and quiet screen-free evenings into your week.",
    stat: "7–9h",
    statLabel: "Quality sleep window",
    article: "article.html?story=recovery",
    rituals: [
      "Dim lights 45 minutes before sleep",
      "Take a warm shower or cedar steam after heavy training",
      "Schedule at least one full active-recovery day weekly",
    ],
  },
  {
    id: "mindful",
    num: "03",
    tab: "Mindfulness",
    title: "Create quiet space inside noisy days.",
    subtitle: "Breath & Nervous System",
    image: () => img("well-mindful.jpg"),
    alt: "Peaceful side-profile portrait enjoying sunrise warmth amid botanical greenery",
    body: "Ten intentional minutes of breathing, stillness, or slow sunlight reset lowers tension, sharpens mood, and helps you respond instead of rush.",
    stat: "10 min",
    statLabel: "Daily clarity pause",
    article: "article.html?story=mindfulness",
    rituals: [
      "Complete 3 slow cycles of Box or 4-7-8 breathing",
      "Step away from screens during meals",
      "Pause for 2 minutes of morning sunlight before scrolling",
    ],
  },
  {
    id: "balance",
    num: "04",
    tab: "Daily Balance",
    title: "Build habits you actually look forward to.",
    subtitle: "Lifestyle & Rhythm",
    image: () => img("wellness-lifestyle-premium.webp"),
    alt: "Hiker taking in calm morning mountain scenery in sunlit olive gear",
    body: "Long-term wellbeing isn't extreme discipline — it's small, joyful rituals stacked gently into ordinary mornings, workdays, and weekends.",
    stat: "4 phases",
    statLabel: "All-day harmony",
    article: "article.html?story=habits",
    rituals: [
      "Take a relaxed 15-minute walk after lunch or dinner",
      "Stand, roll shoulders & stretch every 90 minutes",
      "Keep one flexible anchor habit even on busy days",
    ],
  },
];

const EXPERIENCES = [
  {
    num: "01",
    title: "Cedar Infrared Sauna",
    duration: "20 min",
    slot: "Daily · 7 AM – 9 PM",
    tag: "RECOVERY",
    desc: "Gentle deep-penetrating warmth to soothe sore muscles, boost circulation, and quiet the mind after intense training.",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Minimalist cedar wood recovery sanctuary",
  },
  {
    num: "02",
    title: "Candlelight Yin Yoga",
    duration: "45 min",
    slot: "Tue & Thu · 7:00 PM",
    tag: "MOBILITY",
    desc: "Slow, floor-based postures held with supported breath to unlock hips, shoulders, and lower back tension.",
    image: () => img("prog-mobility.jpg"),
    alt: "Peaceful stretching and mobility pose in a warm studio",
  },
  {
    num: "03",
    title: "Guided Breath & Stillness",
    duration: "30 min",
    slot: "Mon, Wed, Fri · 7:30 AM",
    tag: "MINDFULNESS",
    desc: "Coach-led pranayama and nervous-system down-regulation sessions designed for sharper focus and calmer sleep.",
    image: () => img("well-mindful.jpg"),
    alt: "Calm sunrise breathwork portrait",
  },
  {
    num: "04",
    title: "Sunrise Nature Walks",
    duration: "40 min",
    slot: "Sat · 6:30 AM",
    tag: "COMMUNITY",
    desc: "Unhurried group morning walks combining daylight exposure, light conversation, and mindful movement outdoors.",
    image: () => img("prog-journey-progress.jpg"),
    alt: "Scenic misty green hills at sunrise",
  },
];

const RHYTHM = [
  {
    time: "06:30 AM",
    phase: "Morning",
    title: "Awaken Gently",
    icon: "sun",
    text: "Natural sunlight, warm water, and 5 minutes of spine mobility cue alertness without caffeine jitters.",
    tip: "Hydrate · Stretch · Breathe",
  },
  {
    time: "12:30 PM",
    phase: "Midday",
    title: "Nourish & Reset",
    icon: "leaf",
    text: "A balanced plate of protein, color, and slow carbs followed by a short walk keeps afternoon focus crisp.",
    tip: "Whole Food · Sunlight Walk",
  },
  {
    time: "06:00 PM",
    phase: "Evening",
    title: "Move with Purpose",
    icon: "activity",
    text: "Train hard on strength days or slow into yoga and stretching when your body asks for recovery.",
    tip: "Strength · Flow · Release",
  },
  {
    time: "09:30 PM",
    phase: "Night",
    title: "Unwind into Rest",
    icon: "moon",
    text: "Soft lighting, cool room temperature, and 4-7-8 breathing transition your mind into deep restorative sleep.",
    tip: "Screens Off · 4-7-8 Breath",
  },
];

const FAQS = [
  {
    q: "Do I need prior yoga or meditation experience?",
    a: "Not at all. Every ZenFit wellness session is beginner-friendly with gentle cues, props, and seated alternatives so you can move and breathe at your own pace.",
  },
  {
    q: "How do recovery sessions fit alongside strength training?",
    a: "They amplify it. Pairing 2–3 strength sessions with mobility, breathwork, and quality sleep reduces soreness and helps you build lean strength more consistently.",
  },
  {
    q: "Is the ambient soundscape real offline audio?",
    a: "Yes — Rain, Ocean, and Warm Tone are gently synthesized right inside your browser using the Web Audio API, with zero downloads or external files.",
  },
  {
    q: "What should I bring to a wellness or recovery class?",
    a: "Just comfortable clothing and a water bottle. Mats, blocks, bolsters, and fresh towels are ready for you inside the studio.",
  },
  {
    q: "Which ZenFit membership includes wellness access?",
    a: "Our Balance and Thrive memberships include unlimited wellness, mobility, and recovery sessions. You can also try your first class free anytime.",
  },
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
    play: <polygon points="7 4 20 12 7 20 7 4" fill="currentColor" stroke="none" />,
    pause: <><rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none" /></>,
    reset: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5" /></>,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    volume: <><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a9 9 0 0 1 0 14" /></>,
    droplet: <path d="M12 2.7s6 6.7 6 11a6 6 0 1 1-12 0c0-4.3 6-11 6-11Z" />,
    sparkles: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" /></>,
    leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>,
    activity: <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />,
    moon: <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />,
    wind: <><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" /><path d="M9.6 4.6A2 2 0 1 1 11 8H2" /><path d="M12.6 19.4A2 2 0 1 0 14 16H2" /></>,
    heart: <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />,
  };
  return <svg {...props}>{paths[name] || paths.check}</svg>;
}

/* Native Web Audio API Ambient Sound Engine (zero external MP3s) */
function useAmbientSound(soundId) {
  const ctxRef = useRef(null);
  const cleanupRef = useRef(null);

  useEffect(() => {
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
    if (soundId === "off") return;

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = ctxRef.current || new AudioCtx();
    ctxRef.current = ctx;
    if (ctx.state === "suspended") ctx.resume().catch(() => {});

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.0001, ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(soundId === "drone" ? 0.08 : 0.14, ctx.currentTime + 0.9);
    master.connect(ctx.destination);

    const nodes = [];
    if (soundId === "rain" || soundId === "ocean") {
      const len = ctx.sampleRate * 3;
      const buf = ctx.createBuffer(1, len, ctx.sampleRate);
      const data = buf.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < len; i++) {
        const white = Math.random() * 2 - 1;
        data[i] = (lastOut + 0.04 * white) / 1.04;
        lastOut = data[i];
        data[i] *= soundId === "ocean" ? 2.6 : 1.5;
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;

      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = soundId === "rain" ? 1200 : 420;

      if (soundId === "ocean") {
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.value = 0.13;
        lfoGain.gain.value = 260;
        lfo.connect(lfoGain).connect(filter.frequency);
        lfo.start();
        nodes.push(lfo);
      }

      src.connect(filter).connect(master);
      src.start();
      nodes.push(src);
    } else if (soundId === "drone") {
      [130.81, 196.0, 261.63].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        g.gain.value = i === 0 ? 0.5 : i === 1 ? 0.25 : 0.14;
        osc.connect(g).connect(master);
        osc.start();
        nodes.push(osc);
      });
    }

    cleanupRef.current = () => {
      try {
        master.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.2);
        window.setTimeout(() => {
          nodes.forEach((n) => { try { n.stop(); } catch {} });
          master.disconnect();
        }, 550);
      } catch {}
    };

    return () => {
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
    };
  }, [soundId]);
}

/* 1. Interactive Mood & Intention Strip */
function MoodStrip({ onPickMode, reduced }) {
  const [moodId, setMoodId] = useState("focused");
  const active = MOODS.find((m) => m.id === moodId) || MOODS[0];

  const handleGo = () => {
    if (active.mode) onPickMode(active.mode);
    document.querySelector(active.target)?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <section className="zfw-mood" aria-label="Choose how you want to feel">
      <div className="zfw-wrap">
        <div className="zfw-mood-bar">
          <div className="zfw-mood-top">
            <span className="zfw-mood-label">How do you want to feel right now?</span>
            <div className="zfw-mood-chips" role="tablist" aria-label="Mood intention">
              {MOODS.map((m) => {
                const isOn = m.id === moodId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={isOn}
                    className={`zfw-mood-chip ${isOn ? "is-active" : ""}`}
                    onClick={() => setMoodId(m.id)}
                  >
                    <Icon name={m.icon} size={14} /> {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={active.id}
              className="zfw-mood-suggestion"
              initial={reduced ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduced ? undefined : { opacity: 0, y: -8 }}
              transition={{ duration: reduced ? 0 : 0.25, ease: EASE }}
            >
              <p>{active.note}</p>
              <button type="button" className="zfw-mood-go" onClick={handleGo}>
                {active.cta} <Icon name="arrow" size={14} />
              </button>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

/* 2. Interactive Guided Breathing Studio + Ambient Soundscapes */
function BreathingStudio({ modeId, setModeId, reduced }) {
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(4);
  const [cycles, setCycles] = useState(0);
  const [soundId, setSoundId] = useState("off");

  useAmbientSound(soundId);

  const mode = BREATH_MODES.find((m) => m.id === modeId) || BREATH_MODES[0];
  const currentPhase = mode.phases[phaseIdx];

  useEffect(() => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(mode.phases[0].sec);
    setCycles(0);
  }, [modeId]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        const nextIdx = (phaseIdx + 1) % mode.phases.length;
        setPhaseIdx(nextIdx);
        if (nextIdx === 0) setCycles((c) => c + 1);
        return mode.phases[nextIdx].sec;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running, phaseIdx, mode]);

  const orbScale = running && !reduced ? currentPhase.scale : 1;
  const reset = () => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(mode.phases[0].sec);
    setCycles(0);
  };

  return (
    <section className="zfw-breathe" id="wellness-breathe" aria-labelledby="zfwBreatheTitle">
      <div className="zfw-wrap">
        <div className="zfw-breathe-card">
          <div className="zfw-breathe-glow" aria-hidden="true" />

          <div className="zfw-breathe-copy">
            <span className="zfw-eyebrow"><i /> INTERACTIVE BREATHWORK STUDIO</span>
            <h2 id="zfwBreatheTitle">Take a minute.<br /><em>Reset</em> right here.</h2>
            <p>{mode.desc}</p>

            <div className="zfw-mode-tabs" role="tablist" aria-label="Breathing technique">
              {BREATH_MODES.map((m) => {
                const active = m.id === modeId;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zfw-mode-tab ${active ? "is-active" : ""}`}
                    onClick={() => setModeId(m.id)}
                  >
                    {active && (
                      <motion.span
                        layoutId="zfwBreathPill"
                        className="zfw-mode-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="zfw-mode-label">
                      <strong>{m.label}</strong>
                      <small>{m.tag}</small>
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="zfw-breathe-controls">
              <button type="button" className="zfw-btn zfw-btn-lime" onClick={() => setRunning((r) => !r)}>
                <Icon name={running ? "pause" : "play"} size={15} />
                {running ? "Pause Session" : "Start Breathing"}
              </button>
              <button type="button" className="zfw-icon-btn" onClick={reset} aria-label="Reset breathing session">
                <Icon name="reset" size={17} />
              </button>
              <div className="zfw-cycle-badge">
                <strong>{String(cycles).padStart(2, "0")}</strong>
                <span>cycles</span>
              </div>
            </div>

            <div className="zfw-sound-row" aria-label="Ambient soundscape">
              <span className="zfw-sound-label"><Icon name="volume" size={14} /> Ambient sound</span>
              <div className="zfw-sound-pills">
                {SOUNDSCAPES.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={soundId === s.id ? "is-on" : ""}
                    aria-pressed={soundId === s.id}
                    onClick={() => setSoundId(s.id)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="zfw-orb-stage" aria-live="polite">
            <motion.div
              className="zfw-orb-ring zfw-orb-ring-outer"
              animate={{ scale: orbScale * 1.12, opacity: running ? 0.45 : 0.2 }}
              transition={{ duration: running ? currentPhase.sec : 0.8, ease: "easeInOut" }}
            />
            <motion.div
              className="zfw-orb-ring zfw-orb-ring-mid"
              animate={{ scale: orbScale * 1.04, opacity: running ? 0.65 : 0.35 }}
              transition={{ duration: running ? currentPhase.sec : 0.8, ease: "easeInOut" }}
            />
            <motion.div
              className="zfw-orb-core"
              animate={{ scale: orbScale }}
              transition={{ duration: running ? currentPhase.sec : 0.8, ease: "easeInOut" }}
            >
              <span className="zfw-orb-phase">{running ? currentPhase.label : "Ready"}</span>
              <strong className="zfw-orb-count">{running ? `${secondsLeft}s` : `${mode.tag.split(" · ")[0]}s`}</strong>
              <small>{running ? `Cycle ${cycles + 1}` : "Press start"}</small>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 3. Interactive 4-Pillar Explorer with Checkable Rituals */
function PillarsExplorer({ reduced }) {
  const [activeId, setActiveId] = useState("nourish");
  const [checked, setChecked] = useState({});

  const active = PILLARS.find((p) => p.id === activeId) || PILLARS[0];
  const totalRituals = PILLARS.reduce((sum, p) => sum + p.rituals.length, 0);
  const doneCount = Object.values(checked).filter(Boolean).length;

  const toggleRitual = (key) => {
    setChecked((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <section className="zfw-pillars" id="wellness-pillars" aria-labelledby="zfwPillarsTitle">
      <div className="zfw-wrap">
        <div className="zfw-pillars-head">
          <div>
            <span className="zfw-eyebrow is-dark"><i /> FOUR PILLARS OF WELLBEING</span>
            <h2 id="zfwPillarsTitle">Care for your <em>whole</em> self.</h2>
          </div>
          <div className="zfw-ritual-meter" aria-live="polite">
            <span className="zfw-ritual-dot" />
            <span><strong>{doneCount}</strong> / {totalRituals} daily rituals checked</span>
          </div>
        </div>

        <div className="zfw-pillar-tabs" role="tablist" aria-label="Wellness pillars">
          {PILLARS.map((p) => {
            const isActive = p.id === activeId;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`zfw-pillar-tab ${isActive ? "is-active" : ""}`}
                onClick={() => setActiveId(p.id)}
              >
                {isActive && (
                  <motion.span
                    layoutId="zfwPillarPill"
                    className="zfw-pillar-pill"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="zfw-pillar-tab-inner">
                  <small>{p.num}</small>
                  <strong>{p.tab}</strong>
                </span>
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            className="zfw-pillar-panel"
            initial={reduced ? false : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduced ? undefined : { opacity: 0, y: -16 }}
            transition={{ duration: reduced ? 0 : 0.42, ease: EASE }}
          >
            <div className="zfw-pillar-media">
              <img src={active.image()} alt={active.alt} loading="lazy" />
              <div className="zfw-pillar-media-shade" aria-hidden="true" />
              <div className="zfw-pillar-stat">
                <strong>{active.stat}</strong>
                <span>{active.statLabel}</span>
              </div>
            </div>

            <div className="zfw-pillar-body">
              <small className="zfw-pillar-sub">{active.subtitle}</small>
              <h3>{active.title}</h3>
              <p>{active.body}</p>

              <div className="zfw-ritual-list">
                <span className="zfw-ritual-heading">Try today — tap to check off:</span>
                {active.rituals.map((r, i) => {
                  const key = `${active.id}-${i}`;
                  const isDone = !!checked[key];
                  return (
                    <button
                      key={key}
                      type="button"
                      className={`zfw-ritual-item ${isDone ? "is-done" : ""}`}
                      onClick={() => toggleRitual(key)}
                      aria-pressed={isDone}
                    >
                      <span className="zfw-ritual-check">{isDone && <Icon name="check" size={13} />}</span>
                      <span>{r}</span>
                    </button>
                  );
                })}
              </div>

              <a className="zfw-pillar-link" href={active.article}>
                Read the full guide <i><Icon name="arrowUpRight" size={15} /></i>
              </a>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}

/* 4. Signature Studio Experiences & Recovery Spaces */
function StudioExperiences({ reduced }) {
  return (
    <section className="zfw-spaces" aria-labelledby="zfwSpacesTitle">
      <div className="zfw-wrap">
        <div className="zfw-spaces-head">
          <div>
            <span className="zfw-eyebrow is-dark"><i /> IN-STUDIO SANCTUARY</span>
            <h2 id="zfwSpacesTitle">Spaces made to <em>slow</em> down.</h2>
          </div>
          <p>Step out of the rush with guided sessions and calm recovery experiences available across the week.</p>
        </div>

        <div className="zfw-spaces-grid">
          {EXPERIENCES.map((exp, i) => (
            <motion.article
              key={exp.num}
              className="zfw-space-card"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: reduced ? 0 : i * 0.08, ease: EASE }}
              whileHover={reduced ? undefined : { y: -7 }}
            >
              <div className="zfw-space-media">
                <img src={exp.image()} alt={exp.alt} loading="lazy" />
                <div className="zfw-space-shade" aria-hidden="true" />
                <span className="zfw-space-tag">{exp.tag}</span>
                <span className="zfw-space-dur">{exp.duration}</span>
              </div>
              <div className="zfw-space-body">
                <small>{exp.slot}</small>
                <h3>{exp.title}</h3>
                <p>{exp.desc}</p>
                <a className="zfw-space-cta" href={`free-trial.html?program=${encodeURIComponent(exp.title)}`}>
                  Reserve a spot <span><Icon name="arrowUpRight" size={14} /></span>
                </a>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 5. Scroll-Driven Daily Rhythm Timeline */
function DailyRhythm({ reduced }) {
  const ref = useRef(null);
  const [focusIdx, setFocusIdx] = useState(0);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 55%"],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="zfw-rhythm" id="wellness-reset" ref={ref} aria-labelledby="zfwRhythmTitle">
      <div className="zfw-wrap">
        <div className="zfw-rhythm-head">
          <span className="zfw-eyebrow is-dark"><i /> SMALL HABITS · REAL CHANGE</span>
          <h2 id="zfwRhythmTitle">One day, in <em>calm</em> rhythm.</h2>
          <p>Simple anchors from sunrise to sleep make wellbeing feel effortless instead of overwhelming.</p>
        </div>

        <div className="zfw-rhythm-track" aria-hidden="true">
          <div className="zfw-rhythm-bg" />
          <motion.div
            className="zfw-rhythm-fill"
            style={reduced ? { scaleX: 1 } : { scaleX: lineScale }}
          />
        </div>

        <div className="zfw-rhythm-grid">
          {RHYTHM.map((item, i) => (
            <motion.article
              key={item.time}
              className={`zfw-rhythm-card ${focusIdx === i ? "is-selected" : ""}`}
              initial={reduced ? false : { opacity: 0, y: 24 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.55, delay: reduced ? 0 : i * 0.08, ease: EASE }}
              whileHover={reduced ? undefined : { y: -6 }}
              onClick={() => setFocusIdx(i)}
            >
              <div className="zfw-rhythm-top">
                <span className="zfw-rhythm-icon"><Icon name={item.icon} size={18} /></span>
                <b>{item.time}</b>
              </div>
              <small>{item.phase}</small>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
              <span className="zfw-rhythm-tip">{item.tip}</span>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* 6. Interactive Wellness Balance Check-In + 8-Glass Hydration Tracker */
function BalanceCheckIn({ reduced }) {
  const [sleep, setSleep] = useState(72);
  const [energy, setEnergy] = useState(65);
  const [stress, setStress] = useState(38);
  const [glasses, setGlasses] = useState(3);

  const score = useMemo(() => {
    const raw = sleep * 0.34 + energy * 0.31 + (100 - stress) * 0.25 + (glasses / 8) * 10;
    return Math.round(Math.max(10, Math.min(100, raw)));
  }, [sleep, energy, stress, glasses]);

  const verdict = useMemo(() => {
    if (score >= 78) return { title: "Thriving & Balanced", text: "Your recovery rhythm looks strong. Keep leaning into strength, movement, and consistency.", cta: "Explore Programs", href: "programs.html" };
    if (score >= 54) return { title: "Steady, Room to Recharge", text: "A 10-minute breath reset, extra water, and earlier wind-down can lift tomorrow's energy sharply.", cta: "Try Breathwork Above", href: "#wellness-breathe" };
    return { title: "Prioritize Deep Recovery", text: "Your system is asking for gentleness. Start with 4-7-8 calm breathing, hydration, and mobility.", cta: "Start Free Recovery Trial", href: "free-trial.html?program=Mobility%20%26%20Recovery" };
  }, [score]);

  const r = 68;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;

  return (
    <section className="zfw-checkin" aria-labelledby="zfwCheckinTitle">
      <div className="zfw-wrap">
        <div className="zfw-checkin-card">
          <div className="zfw-checkin-left">
            <span className="zfw-eyebrow"><i /> DAILY SELF CHECK-IN</span>
            <h2 id="zfwCheckinTitle">How are you <em>really</em><br />feeling today?</h2>
            <p>Slide each dial and tap your water glasses to estimate your daily recovery balance score.</p>

            <div className="zfw-sliders">
              <label className="zfw-slider-row">
                <span><strong>Sleep Quality</strong><b>{sleep}%</b></span>
                <input type="range" min="0" max="100" value={sleep} onChange={(e) => setSleep(Number(e.target.value))} />
              </label>
              <label className="zfw-slider-row">
                <span><strong>Daily Energy</strong><b>{energy}%</b></span>
                <input type="range" min="0" max="100" value={energy} onChange={(e) => setEnergy(Number(e.target.value))} />
              </label>
              <label className="zfw-slider-row">
                <span><strong>Stress Load</strong><b>{stress}%</b></span>
                <input type="range" min="0" max="100" value={stress} onChange={(e) => setStress(Number(e.target.value))} />
              </label>
            </div>

            <div className="zfw-hydration">
              <div className="zfw-hydro-head">
                <span><Icon name="droplet" size={14} /> Daily Hydration</span>
                <b>{glasses} / 8 glasses · {(glasses * 0.25).toFixed(2)}L</b>
              </div>
              <div className="zfw-hydro-glasses" role="group" aria-label="Track water glasses today">
                {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                  const filled = n <= glasses;
                  return (
                    <button
                      key={n}
                      type="button"
                      className={`zfw-glass ${filled ? "is-filled" : ""}`}
                      aria-label={`${n} ${n === 1 ? "glass" : "glasses"} of water`}
                      aria-pressed={filled}
                      onClick={() => setGlasses(n === glasses ? n - 1 : n)}
                    >
                      <span className="zfw-glass-water" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="zfw-checkin-right">
            <div className="zfw-gauge-wrap">
              <svg viewBox="0 0 160 160" width="180" height="180" aria-hidden="true">
                <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                <motion.circle
                  cx="80"
                  cy="80"
                  r={r}
                  fill="none"
                  stroke="#baff35"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circ}
                  animate={{ strokeDashoffset: offset }}
                  transition={{ duration: reduced ? 0 : 0.45, ease: EASE }}
                  transform="rotate(-90 80 80)"
                />
              </svg>
              <div className="zfw-gauge-center">
                <strong>{score}</strong>
                <small>BALANCE</small>
              </div>
            </div>
            <h3>{verdict.title}</h3>
            <p>{verdict.text}</p>
            <a className="zfw-btn zfw-btn-lime" href={verdict.href}>
              {verdict.cta} <Icon name="arrowUpRight" size={16} />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* 7. Interactive Wellness FAQ Accordion */
function WellnessFAQ({ reduced }) {
  const [openIdx, setOpenIdx] = useState(0);

  return (
    <section className="zfw-faq" aria-labelledby="zfwFaqTitle">
      <div className="zfw-wrap zfw-faq-inner">
        <div className="zfw-faq-left">
          <span className="zfw-eyebrow is-dark"><i /> COMMON QUESTIONS</span>
          <h2 id="zfwFaqTitle">Good to <em>know.</em></h2>
          <p>Everything you need before stepping into your first ZenFit wellness or recovery session.</p>
          <a className="zfw-faq-contact" href="contact.html">Ask our team anything <Icon name="arrowUpRight" size={15} /></a>
        </div>

        <div className="zfw-faq-list">
          {FAQS.map((item, i) => {
            const isOpen = openIdx === i;
            return (
              <div key={item.q} className={`zfw-faq-item ${isOpen ? "is-open" : ""}`}>
                <button
                  type="button"
                  className="zfw-faq-q"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? -1 : i)}
                >
                  <span>{item.q}</span>
                  <i aria-hidden="true"><Icon name="plus" size={17} /></i>
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reduced ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={reduced ? undefined : { height: 0, opacity: 0 }}
                      transition={{ duration: reduced ? 0 : 0.32, ease: EASE }}
                      style={{ overflow: "hidden" }}
                    >
                      <p className="zfw-faq-a">{item.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* Main Wellness Page */
function WellnessApp() {
  const reduced = useReducedMotion();
  const [breathMode, setBreathMode] = useState("box");
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const archY = useTransform(scrollYProgress, [0, 1], [0, -24]);

  return (
    <div className="zfw-page">
      {/* 1. Sanctuary Arched Hero */}
      <section className="zfw-hero" ref={heroRef} aria-labelledby="zfwHeroTitle">
        <div className="zfw-hero-grid-bg" aria-hidden="true" />
        <div className="zfw-hero-orb zfw-hero-orb-1" aria-hidden="true" />
        <div className="zfw-hero-orb zfw-hero-orb-2" aria-hidden="true" />

        <div className="zfw-wrap zfw-hero-inner">
          <div className="zfw-hero-copy">
            <motion.div
              className="zfw-status-pill"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="zfw-live-dot" /> MIND &middot; BODY &middot; RECOVERY
            </motion.div>

            <motion.h1
              id="zfwHeroTitle"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: EASE }}
            >
              Calm Your Mind.<br />
              Restore Your <em>Energy.</em>
            </motion.h1>

            <motion.p
              className="zfw-hero-lead"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
            >
              Find steady balance through guided breathwork, ambient soundscapes, restorative recovery, mindful nutrition, and daily rituals designed to last.
            </motion.p>

            <motion.div
              className="zfw-hero-actions"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
            >
              <a className="zfw-btn zfw-btn-lime" href="#wellness-pillars">
                Explore Pillars <Icon name="arrow" size={17} />
              </a>
              <a className="zfw-btn zfw-btn-glass" href="#wellness-breathe">
                <Icon name="wind" size={16} /> 1-Min Breath Reset
              </a>
            </motion.div>

            <motion.div
              className="zfw-hero-points"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: EASE }}
            >
              <span><Icon name="leaf" size={15} /> Mindful movement</span>
              <span><Icon name="moon" size={15} /> Deeper recovery</span>
              <span><Icon name="heart" size={15} /> Daily balance</span>
            </motion.div>
          </div>

          <motion.div
            className="zfw-hero-stage"
            style={reduced ? undefined : { y: archY }}
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.82, delay: 0.12, ease: EASE }}
          >
            <div className="zfw-arch-orbit" aria-hidden="true" />
            <div className="zfw-arch-frame">
              <img
                src={img("prog-mind.jpg")}
                alt="Serene woman meditating peacefully on a sunlit wooden terrace overlooking misty greenery"
                fetchPriority="high"
              />
              <div className="zfw-arch-shade" aria-hidden="true" />
            </div>

            <motion.div
              className="zfw-float-chip zfw-chip-top"
              animate={reduced ? undefined : { y: [0, -7, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="zfw-chip-icon"><Icon name="wind" size={15} /></span>
              <div>
                <small>BREATH RHYTHM</small>
                <strong>4 · 4 · 4 · 4 Focus</strong>
              </div>
            </motion.div>

            <motion.div
              className="zfw-float-chip zfw-chip-bottom"
              animate={reduced ? undefined : { y: [0, 7, 0] }}
              transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
            >
              <span className="zfw-chip-icon"><Icon name="volume" size={15} /></span>
              <div>
                <small>LIVE SOUNDSCAPES</small>
                <strong>Rain · Ocean · Calm</strong>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* 2. Interactive Mood & Intention Strip */}
      <MoodStrip onPickMode={setBreathMode} reduced={reduced} />

      {/* 3. Interactive Guided Breathing Studio + Ambient Audio */}
      <BreathingStudio modeId={breathMode} setModeId={setBreathMode} reduced={reduced} />

      {/* 4. Interactive 4-Pillar Explorer with Checkable Rituals */}
      <PillarsExplorer reduced={reduced} />

      {/* 5. In-Studio Sanctuary Experiences */}
      <StudioExperiences reduced={reduced} />

      {/* 6. Scroll-Driven Daily Rhythm Timeline */}
      <DailyRhythm reduced={reduced} />

      {/* 7. Interactive Wellness Balance Check-In + Hydration Tracker */}
      <BalanceCheckIn reduced={reduced} />

      {/* 8. Interactive FAQ Accordion */}
      <WellnessFAQ reduced={reduced} />

      {/* 9. Editorial Closing Sanctuary CTA */}
      <section className="zfw-final" aria-labelledby="zfwFinalTitle">
        <div className="zfw-wrap">
          <motion.div
            className="zfw-final-card"
            initial={reduced ? false : { opacity: 0, y: 28, scale: 0.98 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            <img
              className="zfw-final-bg"
              src={img("prog-journey-progress.jpg")}
              alt=""
              aria-hidden="true"
              loading="lazy"
            />
            <div className="zfw-final-shade" aria-hidden="true" />
            <div className="zfw-final-copy">
              <span className="zfw-eyebrow"><i /> THE BIGGER PICTURE</span>
              <h2 id="zfwFinalTitle">Wellbeing is a rhythm,<br />not a <em>finish line.</em></h2>
              <p>Build a calmer, stronger, and more balanced life — one mindful habit at a time with ZenFit.</p>
              <div className="zfw-final-actions">
                <a className="zfw-btn zfw-btn-lime" href="free-trial.html?program=Mind%20%26%20Wellness">
                  Start Your Journey <Icon name="arrowUpRight" size={17} />
                </a>
                <a className="zfw-btn zfw-btn-glass" href="programs.html">Explore Programs</a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}

const root = document.getElementById("wellnessHeroRoot");
if (root) createRoot(root).render(<WellnessApp />);
