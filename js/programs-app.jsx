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
import "../css/programs.css";

const assetMap = import.meta.glob("../assets/images/*", { eager: true, import: "default" });
const img = (name) => assetMap[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];

const PROGRAMS = [
  {
    id: "strength-building",
    number: "01",
    title: "Strength Building",
    category: "Strength",
    duration: "8 weeks",
    sessions: "4x / week",
    level: "All Levels",
    intensity: 4,
    coach: "Aarav Mehta",
    coachImg: img("trainer-aarav-new.webp"),
    image: img("prog-strength.jpg"),
    alt: "Athlete performing a controlled dumbbell shoulder press in a dark emerald studio",
    tagline: "Build lean muscle, real power & unshakeable confidence.",
    description:
      "A progressive resistance blueprint balancing compound lifts, controlled accessory work, and smart recovery weeks so strength compounds safely.",
    tags: ["Hypertrophy", "Progressive Load", "Barbell & DB"],
    goals: ["muscle"],
    highlights: [
      "Structured 4-day upper/lower progression blocks",
      "Technique checkpoints for squat, hinge, push & pull",
      "Deload guidance to prevent burnout & plateaus",
      "Simple protein & recovery benchmarks",
    ],
    split: [
      { day: "Mon", label: "Upper Power" },
      { day: "Tue", label: "Lower Strength" },
      { day: "Wed", label: "Active Mobility" },
      { day: "Thu", label: "Upper Hypertrophy" },
      { day: "Fri", label: "Lower Volume" },
      { day: "Sat", label: "Walk / Stretch" },
      { day: "Sun", label: "Full Rest" },
    ],
  },
  {
    id: "fat-loss",
    number: "02",
    title: "Fat Loss Program",
    category: "Fat Loss",
    duration: "6 weeks",
    sessions: "4x / week",
    level: "Beginner+",
    intensity: 3,
    coach: "Riya Sharma",
    coachImg: img("trainer-riya-new.webp"),
    image: img("prog-fatloss.jpg"),
    alt: "Athletic woman running along a sunlit misty forest trail",
    tagline: "Sustainable conditioning & energy without crash routines.",
    description:
      "Pair metabolic strength circuits, smart cardio intervals, and practical daily habit goals to feel lighter, sharper, and consistently energized.",
    tags: ["Metabolic", "Habit Coaching", "Stamina"],
    goals: ["fatloss"],
    highlights: [
      "Low-impact & high-energy scaling options",
      "Short, focused 35–45 min training blocks",
      "Weekly step & sustainable nutrition targets",
      "Muscle-preserving strength foundation",
    ],
    split: [
      { day: "Mon", label: "Full Body Burn" },
      { day: "Tue", label: "Zone-2 Cardio" },
      { day: "Wed", label: "Mobility Flow" },
      { day: "Thu", label: "Strength Circuit" },
      { day: "Fri", label: "Core & Intervals" },
      { day: "Sat", label: "Outdoor Walk" },
      { day: "Sun", label: "Full Rest" },
    ],
  },
  {
    id: "mobility-flexibility",
    number: "03",
    title: "Mobility & Flexibility",
    category: "Mobility",
    duration: "4 weeks",
    sessions: "5x / week",
    level: "All Levels",
    intensity: 2,
    coach: "Ishita Rao",
    coachImg: img("trainer-ishita-new.webp"),
    image: img("prog-mobility.jpg"),
    alt: "Woman holding a hip and thoracic mobility stretch in a sunlit studio",
    tagline: "Unlock joints, erase stiffness & move effortlessly again.",
    description:
      "Daily guided flows combining end-range strength, hip and spine decompression, and calm breathwork to upgrade posture and movement quality.",
    tags: ["Joint Health", "Posture", "Yoga Flow"],
    goals: ["mobility"],
    highlights: [
      "Desk-reset & morning wake-up mini flows",
      "Hip, thoracic spine & shoulder mobility tracks",
      "Active flexibility for real athletic carryover",
      "No prior yoga experience required",
    ],
    split: [
      { day: "Mon", label: "Spine & Posture" },
      { day: "Tue", label: "Hips & Ankles" },
      { day: "Wed", label: "Slow Yoga Flow" },
      { day: "Thu", label: "Shoulders & Core" },
      { day: "Fri", label: "Full Body Reset" },
      { day: "Sat", label: "Gentle Stretch" },
      { day: "Sun", label: "Breath & Rest" },
    ],
  },
  {
    id: "hiit-conditioning",
    number: "04",
    title: "HIIT & Conditioning",
    category: "Conditioning",
    duration: "6 weeks",
    sessions: "3x / week",
    level: "Intermediate",
    intensity: 5,
    coach: "Kabir Sen",
    coachImg: img("trainer-kabir-new.webp"),
    image: img("prog-hiit.jpg"),
    alt: "Athlete training with heavy battle ropes in a moody conditioning studio",
    tagline: "High-output intervals built for peak stamina & grit.",
    description:
      "Precision work-to-rest ratios engineered to raise aerobic capacity, sharpen athletic speed, and push endurance while keeping form razor-clean.",
    tags: ["Intervals", "Athletic", "Explosive"],
    goals: ["fatloss", "muscle"],
    highlights: [
      "Smart work-to-rest pacing by heart-rate feel",
      "30-minute time-efficient power sessions",
      "Dedicated warm-up & cooldown decompression",
      "Pairs seamlessly with strength days",
    ],
    split: [
      { day: "Mon", label: "EMOM Power" },
      { day: "Tue", label: "Easy Recovery" },
      { day: "Wed", label: "Sprint Intervals" },
      { day: "Thu", label: "Mobility & Core" },
      { day: "Fri", label: "Hybrid Conditioning" },
      { day: "Sat", label: "Active Play" },
      { day: "Sun", label: "Full Rest" },
    ],
  },
  {
    id: "mind-wellness",
    number: "05",
    title: "Mind & Wellness",
    category: "Wellness",
    duration: "4 weeks",
    sessions: "Daily · 20 min",
    level: "All Levels",
    intensity: 1,
    coach: "Ishita Rao",
    coachImg: img("trainer-ishita-new.webp"),
    image: img("prog-mind.jpg"),
    alt: "Woman meditating peacefully on a sunlit wooden terrace surrounded by greenery",
    tagline: "Calm the nervous system, deepen sleep & recharge focus.",
    description:
      "A restorative rhythm of evening down-regulation, guided breathwork, mindful walking, and gentle mobility tailored for busy modern schedules.",
    tags: ["Sleep Reset", "Breathwork", "Stress Relief"],
    goals: ["wellness"],
    highlights: [
      "10-minute morning clarity & evening wind-down",
      "Practical sleep hygiene & recovery check-ins",
      "Gentle nervous-system reset sequences",
      "Zero equipment — practice anywhere",
    ],
    split: [
      { day: "Mon", label: "Breath & Focus" },
      { day: "Tue", label: "Evening Stretch" },
      { day: "Wed", label: "Mindful Walk" },
      { day: "Thu", label: "Restorative Flow" },
      { day: "Fri", label: "Sleep Reset" },
      { day: "Sat", label: "Nature Time" },
      { day: "Sun", label: "Quiet Reflection" },
    ],
  },
  {
    id: "nutrition-lifestyle",
    number: "06",
    title: "Nutrition & Lifestyle",
    category: "Lifestyle",
    duration: "Ongoing",
    sessions: "Weekly Check-in",
    level: "All Levels",
    intensity: 2,
    coach: "Riya Sharma",
    coachImg: img("trainer-riya-new.webp"),
    image: img("prog-nutrition.jpg"),
    alt: "Overhead gourmet healthy protein bowl with avocado and roasted vegetables",
    tagline: "Real food, smart habits & effortless daily consistency.",
    description:
      "Ditch strict diet rules for practical balanced plates, smart meal rhythm, hydration cues, and simple routines that actually match Indian & global kitchens.",
    tags: ["Balanced Meals", "Hydration", "Habits"],
    goals: ["wellness", "fatloss"],
    highlights: [
      "Flexible protein, carb & fiber plate frameworks",
      "Pre- and post-workout fueling made simple",
      "Weekly sustainable habit stacking",
      "Real-life dining & travel strategies",
    ],
    split: [
      { day: "Mon", label: "Meal Prep Reset" },
      { day: "Tue", label: "Protein Target" },
      { day: "Wed", label: "Hydration Check" },
      { day: "Thu", label: "Smart Swaps" },
      { day: "Fri", label: "Mindful Dining" },
      { day: "Sat", label: "Flexible Day" },
      { day: "Sun", label: "Plan Ahead" },
    ],
  },
];

const CATEGORIES = ["All", "Strength", "Fat Loss", "Mobility", "Conditioning", "Wellness", "Lifestyle"];
const LEVELS = ["All Levels", "Beginner+", "Intermediate"];

const JOURNEY_STEPS = [
  {
    n: "01",
    title: "Train",
    subtitle: "Purposeful progression",
    text: "Focused strength, conditioning & mobility sessions built around real movement patterns.",
    img: img("prog-journey-train.jpg"),
    alt: "Chalk-dusted hands gripping a matte-black kettlebell in golden light",
  },
  {
    n: "02",
    title: "Fuel",
    subtitle: "Nourish without friction",
    text: "Simple, satisfying nutrition habits that power your sessions and everyday energy.",
    img: img("prog-journey-fuel.jpg"),
    alt: "Vibrant matcha smoothie bowl and ribbed glass water carafe with lime",
  },
  {
    n: "03",
    title: "Recover",
    subtitle: "Adapt & grow stronger",
    text: "Sleep, breathwork & guided mobility turn hard effort into sustainable progress.",
    img: img("prog-journey-recover.jpg"),
    alt: "Serene cedar-wood recovery lounge with rolled linen towels and eucalyptus",
  },
  {
    n: "04",
    title: "Progress",
    subtitle: "Lasting transformation",
    text: "Track consistency, celebrate milestones & evolve your plan as your body adapts.",
    img: img("prog-journey-progress.jpg"),
    alt: "Confident athlete overlooking misty green valleys at sunrise",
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
  const map = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    arrowUpRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m16.5 16.5 4.5 4.5" /></>,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    close: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    sparkles: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    list: <><path d="M8 6h13M8 12h13M8 18h13" /><circle cx="4" cy="6" r="1" fill="currentColor" /><circle cx="4" cy="12" r="1" fill="currentColor" /><circle cx="4" cy="18" r="1" fill="currentColor" /></>,
    flame: <path d="M12 22c4-2.5 6-5.5 6-9a6 6 0 0 0-3-5.2c.2 2-.8 3.5-2.2 3.7C13 9 11.8 5.5 9.5 3 9 6 6 8.5 6 13a6 6 0 0 0 6 9Z" />,
    dumbbell: <><path d="M6.5 6.5v11M17.5 6.5v11M3 9.5v5M21 9.5v5M6.5 12h11" /></>,
    wind: <><path d="M17.7 7.7a2.5 2.5 0 1 1 1.8 4.3H2" /><path d="M9.6 4.6A2 2 0 1 1 11 8H2" /><path d="M12.6 19.4A2 2 0 1 0 14 16H2" /></>,
    leaf: <><path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" /></>,
    calendar: <><rect x="3" y="4" width="18" height="17" rx="2.5" /><path d="M8 2v4M16 2v4M3 9.5h18" /></>,
  };
  return <svg {...props}>{map[name] || map.check}</svg>;
}

/* 3D Tilt + Pointer Spotlight Card */
function TiltCard({ item, index, viewMode, onOpen, reduced }) {
  const cardRef = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 260, damping: 24, mass: 0.4 });
  const sy = useSpring(my, { stiffness: 260, damping: 24, mass: 0.4 });
  const rotateY = useTransform(sx, [-0.5, 0.5], [-4.5, 4.5]);
  const rotateX = useTransform(sy, [-0.5, 0.5], [3.5, -3.5]);

  const onMove = (e) => {
    if (reduced || viewMode === "list" || !cardRef.current || window.matchMedia("(hover: none)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;
    mx.set(rx - 0.5);
    my.set(ry - 0.5);
    cardRef.current.style.setProperty("--px", `${e.clientX - rect.left}px`);
    cardRef.current.style.setProperty("--py", `${e.clientY - rect.top}px`);
  };

  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <motion.article
      ref={cardRef}
      layout
      className={`zfp-card ${viewMode === "list" ? "is-list" : ""}`}
      style={reduced || viewMode === "list" ? undefined : { rotateX, rotateY, transformPerspective: 1100 }}
      initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
      animate={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
      exit={reduced ? undefined : { opacity: 0, scale: 0.92, y: -12, transition: { duration: 0.22 } }}
      transition={{ duration: 0.5, delay: reduced ? 0 : Math.min(index, 5) * 0.055, ease: EASE }}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      onClick={() => onOpen(item)}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onOpen(item); } }}
      tabIndex={0}
      role="button"
      aria-label={`Preview ${item.title} program`}
    >
      <div className="zfp-card-spot" aria-hidden="true" />
      <div className="zfp-card-media">
        <img src={item.image} alt={item.alt} loading="lazy" decoding="async" />
        <div className="zfp-card-scrim" aria-hidden="true" />
        <div className="zfp-card-top">
          <span className="zfp-card-num">{item.number}</span>
          <span className="zfp-card-cat">{item.category}</span>
        </div>
        <div className="zfp-card-intensity" aria-label={`Intensity ${item.intensity} of 5`}>
          <small>INTENSITY</small>
          <div>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={n <= item.intensity ? "is-on" : ""} />
            ))}
          </div>
        </div>
      </div>

      <div className="zfp-card-body">
        <div className="zfp-card-meta-row">
          <span><Icon name="clock" size={14} /> {item.duration}</span>
          <span className="zfp-dot" />
          <span>{item.sessions}</span>
          <span className="zfp-dot" />
          <span>{item.level}</span>
        </div>
        <h3>{item.title}</h3>
        <p>{item.tagline}</p>

        <div className="zfp-card-tags">
          {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
        </div>

        <div className="zfp-card-foot">
          <div className="zfp-coach">
            <img src={item.coachImg} alt={item.coach} loading="lazy" />
            <span>{item.coach}</span>
          </div>
          <span className="zfp-card-cta">
            Quick view <i><Icon name="arrowUpRight" size={15} /></i>
          </span>
        </div>
      </div>
    </motion.article>
  );
}

/* Quick-View Program Drawer / Modal */
function ProgramModal({ program, onClose, reduced }) {
  useEffect(() => {
    if (!program) return;
    const onKey = (e) => { if (e.key === "Escape") onClose(); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [program, onClose]);

  return createPortal(
    <AnimatePresence>
      {program && (
        <motion.div
          className="zfp-modal-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reduced ? 0 : 0.25 }}
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zfpModalTitle"
        >
          <motion.div
            className="zfp-modal"
            initial={reduced ? { opacity: 1 } : { opacity: 0, y: 40, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.97 }}
            transition={{ duration: reduced ? 0 : 0.42, ease: EASE }}
            onClick={(e) => e.stopPropagation()}
          >
            <button type="button" className="zfp-modal-close" onClick={onClose} aria-label="Close program preview">
              <Icon name="close" size={18} />
            </button>

            <div className="zfp-modal-media">
              <img src={program.image} alt={program.alt} />
              <div className="zfp-modal-media-shade" aria-hidden="true" />
              <div className="zfp-modal-badges">
                <span>{program.category}</span>
                <span>{program.level}</span>
                <span>{program.duration}</span>
              </div>
              <div className="zfp-modal-title-wrap">
                <small>PROGRAM {program.number}</small>
                <h2 id="zfpModalTitle">{program.title}</h2>
              </div>
            </div>

            <div className="zfp-modal-content">
              <p className="zfp-modal-desc">{program.description}</p>

              <div className="zfp-modal-block">
                <h4><Icon name="calendar" size={15} /> Sample Weekly Rhythm</h4>
                <div className="zfp-split-grid">
                  {program.split.map((s) => (
                    <div key={s.day} className={/rest/i.test(s.label) ? "is-rest" : ""}>
                      <b>{s.day}</b>
                      <span>{s.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="zfp-modal-block">
                <h4><Icon name="sparkles" size={15} /> What&rsquo;s Included</h4>
                <ul className="zfp-modal-list">
                  {program.highlights.map((h) => (
                    <li key={h}><span><Icon name="check" size={13} /></span>{h}</li>
                  ))}
                </ul>
              </div>

              <div className="zfp-modal-footer">
                <div className="zfp-modal-coach">
                  <img src={program.coachImg} alt={program.coach} />
                  <div>
                    <small>Lead Coach</small>
                    <strong>{program.coach}</strong>
                  </div>
                </div>
                <div className="zfp-modal-actions">
                  <a className="zfp-btn zfp-btn-ghost" href={`program-detail.html?slug=${program.id}`}>Full Details</a>
                  <a className="zfp-btn zfp-btn-lime" href={`free-trial.html?program=${encodeURIComponent(program.title)}`}>
                    Start Free Trial <Icon name="arrowUpRight" size={16} />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}

/* Interactive 3-Step Personal Plan Quiz */
function PersonalPlanQuiz({ onOpenProgram, reduced }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ goal: "", level: "", time: "" });

  const steps = [
    {
      key: "goal",
      q: "What is your main focus right now?",
      options: [
        { value: "muscle", title: "Build Strength & Muscle", sub: "Feel stronger & more capable", icon: "dumbbell" },
        { value: "fatloss", title: "Burn Fat & Get Lean", sub: "Boost stamina & daily energy", icon: "flame" },
        { value: "mobility", title: "Move Better & Loosen Up", sub: "Posture, flexibility & joint health", icon: "wind" },
        { value: "wellness", title: "Balance, Sleep & Calm", sub: "Sustainable lifestyle & recovery", icon: "leaf" },
      ],
    },
    {
      key: "level",
      q: "Where are you on your fitness journey?",
      options: [
        { value: "beginner", title: "Just Getting Started", sub: "New or returning after a break", icon: "sparkles" },
        { value: "consistent", title: "Moderately Active", sub: "Training 1–3 days a week", icon: "clock" },
        { value: "advanced", title: "Experienced Athlete", sub: "Ready to push intensity higher", icon: "flame" },
      ],
    },
    {
      key: "time",
      q: "How many days a week fit your schedule?",
      options: [
        { value: "2-3", title: "2–3 Focused Days", sub: "Short, high-impact sessions", icon: "calendar" },
        { value: "4-5", title: "4–5 Steady Days", sub: "Full structured weekly rhythm", icon: "dumbbell" },
        { value: "daily", title: "Daily Light Rituals", sub: "15–30 min habits every day", icon: "leaf" },
      ],
    },
  ];

  const recommendation = useMemo(() => {
    if (!answers.goal) return PROGRAMS[0];
    if (answers.goal === "fatloss" && answers.level === "advanced") return PROGRAMS[3]; // HIIT
    if (answers.goal === "wellness" && answers.time === "2-3") return PROGRAMS[5]; // Nutrition & Lifestyle
    return PROGRAMS.find((p) => p.goals.includes(answers.goal)) || PROGRAMS[0];
  }, [answers]);

  const selectOption = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setStep((s) => s + 1);
  };

  const reset = () => {
    setAnswers({ goal: "", level: "", time: "" });
    setStep(0);
  };

  const progress = Math.min(100, (step / steps.length) * 100);

  return (
    <section className="zfp-quiz-section" id="zfp-plan-builder" aria-labelledby="zfpQuizTitle">
      <div className="zfp-wrap">
        <div className="zfp-quiz-card">
          <div className="zfp-quiz-glow zfp-quiz-glow-a" aria-hidden="true" />
          <div className="zfp-quiz-glow zfp-quiz-glow-b" aria-hidden="true" />

          <div className="zfp-quiz-left">
            <span className="zfp-eyebrow"><i /> INTERACTIVE PLAN FINDER</span>
            <h2 id="zfpQuizTitle">Find your <em>perfect</em><br />program in 20 seconds.</h2>
            <p>Answer three quick questions and get an instant, coach-curated ZenFit recommendation tailored to your goals and week.</p>

            <div className="zfp-quiz-progress-wrap">
              <div className="zfp-quiz-progress-meta">
                <span>{step < 3 ? `STEP 0${step + 1} / 03` : "MATCH READY"}</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="zfp-quiz-progress-track">
                <motion.div
                  className="zfp-quiz-progress-fill"
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: reduced ? 0 : 0.45, ease: EASE }}
                />
              </div>
            </div>

            {step > 0 && (
              <button type="button" className="zfp-quiz-back" onClick={() => (step === 3 ? reset() : setStep(step - 1))}>
                {step === 3 ? "↺ Start over" : "← Previous step"}
              </button>
            )}
          </div>

          <div className="zfp-quiz-right">
            <AnimatePresence mode="wait">
              {step < 3 ? (
                <motion.div
                  key={`step-${step}`}
                  className="zfp-quiz-step"
                  initial={reduced ? false : { opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={reduced ? undefined : { opacity: 0, x: -24 }}
                  transition={{ duration: reduced ? 0 : 0.34, ease: EASE }}
                >
                  <h3>{steps[step].q}</h3>
                  <div className="zfp-quiz-options">
                    {steps[step].options.map((opt) => (
                      <motion.button
                        key={opt.value}
                        type="button"
                        className={`zfp-quiz-option ${answers[steps[step].key] === opt.value ? "is-picked" : ""}`}
                        onClick={() => selectOption(steps[step].key, opt.value)}
                        whileHover={reduced ? undefined : { y: -3, scale: 1.01 }}
                        whileTap={reduced ? undefined : { scale: 0.98 }}
                      >
                        <span className="zfp-quiz-opt-icon"><Icon name={opt.icon} size={18} /></span>
                        <span className="zfp-quiz-opt-copy">
                          <strong>{opt.title}</strong>
                          <small>{opt.sub}</small>
                        </span>
                        <span className="zfp-quiz-opt-arrow"><Icon name="arrow" size={16} /></span>
                      </motion.button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="result"
                  className="zfp-quiz-result"
                  initial={reduced ? false : { opacity: 0, scale: 0.94, y: 16 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: reduced ? 0 : 0.45, ease: EASE }}
                >
                  <div className="zfp-result-media">
                    <img src={recommendation.image} alt={recommendation.alt} />
                    <span className="zfp-result-badge"><Icon name="sparkles" size={13} /> 98% MATCH</span>
                  </div>
                  <div className="zfp-result-body">
                    <small>{recommendation.category} · {recommendation.duration} · {recommendation.sessions}</small>
                    <h3>{recommendation.title}</h3>
                    <p>{recommendation.tagline}</p>
                    <div className="zfp-result-actions">
                      <a className="zfp-btn zfp-btn-lime" href={`free-trial.html?program=${encodeURIComponent(recommendation.title)}`}>
                        Start Free Trial <Icon name="arrowUpRight" size={16} />
                      </a>
                      <button type="button" className="zfp-btn zfp-btn-glass" onClick={() => onOpenProgram(recommendation)}>
                        Preview Split
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Scroll-Driven Journey Timeline */
function JourneySection({ reduced }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 75%", "end 60%"],
  });
  const lineScale = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });

  return (
    <section className="zfp-journey" ref={ref} aria-labelledby="zfpJourneyTitle">
      <div className="zfp-wrap">
        <div className="zfp-journey-head">
          <span className="zfp-eyebrow is-dark"><i /> THE ZENFIT METHODOLOGY</span>
          <h2 id="zfpJourneyTitle">Four pillars.<br />One <em>complete</em> rhythm.</h2>
          <p>Every program blends training, fueling, recovery, and tracking so progress sticks long after week one.</p>
        </div>

        <div className="zfp-journey-line-wrap" aria-hidden="true">
          <div className="zfp-journey-line-bg" />
          <motion.div
            className="zfp-journey-line-fill"
            style={reduced ? { scaleX: 1 } : { scaleX: lineScale }}
          />
        </div>

        <div className="zfp-journey-grid">
          {JOURNEY_STEPS.map((item, i) => (
            <motion.article
              key={item.n}
              className="zfp-journey-card"
              initial={reduced ? false : { opacity: 0, y: 28 }}
              whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.58, delay: reduced ? 0 : i * 0.08, ease: EASE }}
              whileHover={reduced ? undefined : { y: -8 }}
            >
              <div className="zfp-journey-img">
                <img src={item.img} alt={item.alt} loading="lazy" />
                <span className="zfp-journey-num">{item.n}</span>
              </div>
              <div className="zfp-journey-copy">
                <small>{item.subtitle}</small>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Main Programs Page */
function ProgramsPage() {
  const reduced = useReducedMotion();
  const [category, setCategory] = useState("All");
  const [level, setLevel] = useState("All Levels");
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("grid");
  const [activeProgram, setActiveProgram] = useState(null);

  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bentoY = useTransform(heroScroll, [0, 1], [0, -24]);

  // Read URL hash (#yoga, #strength, #balance, #fitness)
  useEffect(() => {
    const hashMap = {
      "#yoga": "Mobility",
      "#strength": "Strength",
      "#balance": "Wellness",
      "#fitness": "Conditioning",
      "#fat-loss": "Fat Loss",
      "#nutrition": "Lifestyle",
    };
    const matched = hashMap[window.location.hash.toLowerCase()];
    if (matched) {
      setCategory(matched);
      window.setTimeout(() => {
        document.getElementById("zf-directory")?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      }, 250);
    }
  }, [reduced]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PROGRAMS.filter((p) => {
      const catOk = category === "All" || p.category === category;
      const lvlOk = level === "All Levels" || p.level === level;
      const qOk = !q || `${p.title} ${p.category} ${p.tagline} ${p.tags.join(" ")} ${p.coach}`.toLowerCase().includes(q);
      return catOk && lvlOk && qOk;
    });
  }, [category, level, query]);

  const bentoItems = [
    { program: PROGRAMS[0], cls: "zfp-bento-tall", label: "MOST POPULAR" },
    { program: PROGRAMS[1], cls: "zfp-bento-sq", label: "6 WEEKS" },
    { program: PROGRAMS[2], cls: "zfp-bento-sq", label: "DAILY FLOW" },
    { program: PROGRAMS[5], cls: "zfp-bento-wide", label: "LIFESTYLE & FUEL" },
  ];

  return (
    <div className="zfp-page">
      {/* 1. Cinematic Bento Hero */}
      <section className="zfp-hero" ref={heroRef} aria-labelledby="zfpHeroTitle">
        <div className="zfp-hero-grid-bg" aria-hidden="true" />
        <div className="zfp-hero-orb zfp-hero-orb-1" aria-hidden="true" />
        <div className="zfp-hero-orb zfp-hero-orb-2" aria-hidden="true" />

        <div className="zfp-wrap zfp-hero-inner">
          <div className="zfp-hero-copy">
            <motion.div
              className="zfp-status-pill"
              initial={reduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              <span className="zfp-live-dot" /> 06 SIGNATURE PROGRAMS &middot; ALL LEVELS
            </motion.div>

            <motion.h1
              id="zfpHeroTitle"
              initial={reduced ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.72, delay: 0.08, ease: EASE }}
            >
              Programs Built<br />
              for <em>Real Strength</em><br />
              &amp; Lasting Flow.
            </motion.h1>

            <motion.p
              className="zfp-hero-lead"
              initial={reduced ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.16, ease: EASE }}
            >
              Goal-focused training, mindful mobility, and sustainable habits crafted by certified ZenFit coaches — designed to fit real life.
            </motion.p>

            <motion.div
              className="zfp-hero-actions"
              initial={reduced ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: EASE }}
            >
              <a className="zfp-btn zfp-btn-lime" href="#zf-directory">
                Explore Programs <Icon name="arrow" size={17} />
              </a>
              <a className="zfp-btn zfp-btn-glass" href="#zfp-plan-builder">
                <Icon name="sparkles" size={15} /> Find My Match
              </a>
            </motion.div>

            <motion.div
              className="zfp-hero-metrics"
              initial={reduced ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: EASE }}
            >
              <div><strong>06</strong><span>Signature Tracks</span></div>
              <i />
              <div><strong>50+</strong><span>Guided Sessions</span></div>
              <i />
              <div><strong>4.9/5</strong><span>Member Rating</span></div>
            </motion.div>
          </div>

          <motion.div className="zfp-bento" style={reduced ? undefined : { y: bentoY }} aria-label="Featured training programs">
            <motion.button
              type="button"
              className={`zfp-bento-tile ${bentoItems[0].cls}`}
              initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.72, delay: 0.1, ease: EASE }}
              whileHover={reduced ? undefined : { y: -5 }}
              onClick={() => setActiveProgram(bentoItems[0].program)}
            >
              <img src={bentoItems[0].program.image} alt={bentoItems[0].program.alt} loading="eager" />
              <span className="zfp-bento-shade" />
              <span className="zfp-bento-pill">{bentoItems[0].label}</span>
              <span className="zfp-bento-meta">
                <small>{bentoItems[0].program.category}</small>
                <strong>{bentoItems[0].program.title}</strong>
              </span>
              <span className="zfp-bento-arrow"><Icon name="arrowUpRight" size={16} /></span>
            </motion.button>

            <div className="zfp-bento-col">
              {[bentoItems[1], bentoItems[2]].map((b, i) => (
                <motion.button
                  key={b.program.id}
                  type="button"
                  className={`zfp-bento-tile ${b.cls}`}
                  initial={reduced ? false : { opacity: 0, y: 28, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.7, delay: 0.18 + i * 0.1, ease: EASE }}
                  whileHover={reduced ? undefined : { y: -5 }}
                  onClick={() => setActiveProgram(b.program)}
                >
                  <img src={b.program.image} alt={b.program.alt} loading="eager" />
                  <span className="zfp-bento-shade" />
                  <span className="zfp-bento-pill">{b.label}</span>
                  <span className="zfp-bento-meta">
                    <small>{b.program.category}</small>
                    <strong>{b.program.title}</strong>
                  </span>
                  <span className="zfp-bento-arrow"><Icon name="arrowUpRight" size={15} /></span>
                </motion.button>
              ))}
            </div>

            <motion.button
              type="button"
              className={`zfp-bento-tile ${bentoItems[3].cls}`}
              initial={reduced ? false : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.34, ease: EASE }}
              whileHover={reduced ? undefined : { y: -4 }}
              onClick={() => setActiveProgram(bentoItems[3].program)}
            >
              <img src={bentoItems[3].program.image} alt={bentoItems[3].program.alt} loading="lazy" />
              <span className="zfp-bento-shade" />
              <span className="zfp-bento-pill">{bentoItems[3].label}</span>
              <span className="zfp-bento-meta">
                <small>{bentoItems[3].program.category}</small>
                <strong>{bentoItems[3].program.title}</strong>
              </span>
              <span className="zfp-bento-arrow"><Icon name="arrowUpRight" size={15} /></span>
            </motion.button>
          </motion.div>
        </div>
      </section>

      {/* 2. Kinetic Lime Marquee */}
      <div className="zfp-marquee" aria-hidden="true">
        <div className="zfp-marquee-track">
          {[0, 1].map((dup) => (
            <div key={dup} className="zfp-marquee-group">
              <span>STRENGTH BUILDING</span><i>✦</i>
              <span>FAT LOSS</span><i>✦</i>
              <span>MOBILITY &amp; YOGA</span><i>✦</i>
              <span>HIIT CONDITIONING</span><i>✦</i>
              <span>MIND &amp; RECOVERY</span><i>✦</i>
              <span>NUTRITION HABITS</span><i>✦</i>
              <span>EXPERT COACHING</span><i>✦</i>
            </div>
          ))}
        </div>
      </div>

      {/* 3. Interactive Program Directory (layoutId Tabs + 3D Tilt Cards) */}
      <section className="zfp-directory" id="zf-directory" aria-labelledby="zfpDirTitle">
        <div className="zfp-wrap">
          <div className="zfp-dir-head">
            <div>
              <span className="zfp-eyebrow is-dark"><i /> ALL TRAINING TRACKS</span>
              <h2 id="zfpDirTitle">Choose your <em>path.</em></h2>
            </div>
            <p className="zfp-dir-sub">Filter by focus, experience level, or keyword. Click any program card to preview its weekly rhythm and highlights.</p>
          </div>

          <div className="zfp-toolbar">
            <div className="zfp-cat-tabs" role="tablist" aria-label="Filter programs by category">
              {CATEGORIES.map((cat) => {
                const active = cat === category;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zfp-cat-tab ${active ? "is-active" : ""}`}
                    onClick={() => setCategory(cat)}
                  >
                    {active && (
                      <motion.span
                        layoutId="zfpCategoryPill"
                        className="zfp-cat-pill"
                        transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      />
                    )}
                    <span className="zfp-cat-label">{cat}</span>
                  </button>
                );
              })}
            </div>

            <div className="zfp-toolbar-right">
              <label className="zfp-search">
                <Icon name="search" size={16} />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search programs or coach..."
                  aria-label="Search programs"
                />
              </label>

              <div className="zfp-view-toggle" role="group" aria-label="Toggle layout view">
                <button
                  type="button"
                  className={viewMode === "grid" ? "is-active" : ""}
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                >
                  <Icon name="grid" size={16} />
                </button>
                <button
                  type="button"
                  className={viewMode === "list" ? "is-active" : ""}
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                >
                  <Icon name="list" size={16} />
                </button>
              </div>
            </div>
          </div>

          <div className="zfp-subbar">
            <div className="zfp-level-chips" role="group" aria-label="Filter by level">
              {LEVELS.map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={lvl === level ? "is-active" : ""}
                  aria-pressed={lvl === level}
                  onClick={() => setLevel(lvl)}
                >
                  {lvl}
                </button>
              ))}
            </div>
            <span className="zfp-count">Showing <strong>{String(filtered.length).padStart(2, "0")}</strong> of {String(PROGRAMS.length).padStart(2, "0")} programs</span>
          </div>

          <motion.div className={`zfp-grid ${viewMode === "list" ? "is-list" : ""}`} layout>
            <AnimatePresence mode="popLayout">
              {filtered.map((item, idx) => (
                <TiltCard
                  key={item.id}
                  item={item}
                  index={idx}
                  viewMode={viewMode}
                  onOpen={setActiveProgram}
                  reduced={reduced}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {filtered.length === 0 && (
            <motion.div
              className="zfp-empty"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <strong>No programs match that filter.</strong>
              <p>Try clearing your search or switching back to all categories.</p>
              <button
                type="button"
                className="zfp-btn zfp-btn-dark"
                onClick={() => { setCategory("All"); setLevel("All Levels"); setQuery(""); }}
              >
                Reset filters
              </button>
            </motion.div>
          )}
        </div>
      </section>

      {/* 4. Interactive 3-Step Personal Plan Builder Quiz */}
      <PersonalPlanQuiz onOpenProgram={setActiveProgram} reduced={reduced} />

      {/* 5. Scroll-Driven Methodology Journey */}
      <JourneySection reduced={reduced} />

      {/* 6. Editorial Closing CTA */}
      <section className="zfp-final" aria-labelledby="zfpFinalTitle">
        <div className="zfp-wrap">
          <motion.div
            className="zfp-final-card"
            initial={reduced ? false : { opacity: 0, y: 30, scale: 0.98 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0, scale: 1 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            <img className="zfp-final-bg" src={img("prog-cta-bg.jpg")} alt="" aria-hidden="true" loading="lazy" />
            <div className="zfp-final-shade" aria-hidden="true" />
            <div className="zfp-final-copy">
              <span className="zfp-eyebrow"><i /> READY WHEN YOU ARE</span>
              <h2 id="zfpFinalTitle">Start your strongest<br />chapter <em>today.</em></h2>
              <p>Book a complimentary trial session, meet a coach, and experience ZenFit before you commit.</p>
              <div className="zfp-final-actions">
                <a className="zfp-btn zfp-btn-lime" href="free-trial.html">Book Free Trial <Icon name="arrowUpRight" size={17} /></a>
                <a className="zfp-btn zfp-btn-glass" href="membership.html">Compare Memberships</a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Quick-View Program Modal */}
      <ProgramModal program={activeProgram} onClose={() => setActiveProgram(null)} reduced={reduced} />
    </div>
  );
}

const mount = document.getElementById("programs-root");
if (mount) createRoot(mount).render(<ProgramsPage />);
