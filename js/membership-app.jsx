import React, { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { createPortal } from "react-dom";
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
  "../assets/images/{membership-hero-new,prog-strength,prog-journey-recover,prog-mobility,prog-journey-fuel,prog-cta-bg,zenfit-gym-environment}.{png,jpg,webp}",
  { eager: true, import: "default" }
);
const img = (name) => assetMap[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];

const BILLING_MODES = [
  { id: "monthly", label: "Monthly", discount: 0, note: "Billed monthly · cancel anytime" },
  { id: "quarterly", label: "Quarterly", discount: 0.12, badge: "-12%", note: "Billed every 3 months" },
  { id: "annual", label: "Annual", discount: 0.2, badge: "-20%", note: "Best value · billed yearly" },
];

const PLANS = [
  {
    id: "Move",
    index: "01",
    badge: "Essential",
    passClass: "is-move",
    tagline: "Build a strong, consistent foundation.",
    monthlyPrice: 1499,
    featured: false,
    features: [
      "Full gym floor & free weights access",
      "Unlimited core group training classes",
      "Locker, shower & hydration bar",
      "ZenFit member community events",
      "Starter movement orientation session",
    ],
    cardPerks: [
      "All-day strength & cardio floor",
      "Unlimited group classes",
      "Member community access",
      "1× onboarding movement screen",
    ],
    bestFor: "Independent movers who love structured classes and calm gym floors.",
  },
  {
    id: "Balance",
    index: "02",
    badge: "Most Popular",
    passClass: "is-balance",
    tagline: "Strength paired with recovery & calm.",
    monthlyPrice: 2499,
    featured: true,
    features: [
      "Everything in Move, plus unlimited yoga & mobility",
      "Guided breathwork & cedar recovery lounge",
      "Monthly body & progress check-in",
      "2 guest passes every month",
      "Priority class booking window (48 hrs)",
    ],
    cardPerks: [
      "Full gym + yoga & mobility deck",
      "Cedar recovery & breathwork lounge",
      "Monthly 1:1 progress check-in",
      "2 monthly guest passes",
    ],
    bestFor: "Everyday athletes balancing intensity, mobility, sleep, and stress.",
  },
  {
    id: "Thrive",
    index: "03",
    badge: "Personal",
    passClass: "is-thrive",
    tagline: "Dedicated coaching & total transformation.",
    monthlyPrice: 4499,
    featured: false,
    features: [
      "Everything in Balance with VIP lounge priority",
      "4× 1:1 personal coaching sessions / month",
      "Personalized nutrition & habit roadmap",
      "4 guest passes & complimentary towel service",
      "Direct coach WhatsApp & weekly reviews",
    ],
    cardPerks: [
      "4× monthly 1:1 coaching sessions",
      "Custom nutrition & recovery roadmap",
      "4 monthly guest passes + towel care",
      "Weekly coach feedback loop",
    ],
    bestFor: "Members aiming for rapid, sustainable results with a coach beside them.",
  },
];

const MATRIX_CATEGORIES = ["All", "Training", "Wellness", "Coaching", "Perks"];

const MATRIX_ROWS = [
  { cat: "Training", name: "Gym Floor & Strength Zones", note: "6:00 AM – 10:00 PM access", Move: true, Balance: true, Thrive: true },
  { cat: "Training", name: "Group HIIT & Conditioning", note: "Small-group coached sessions", Move: true, Balance: true, Thrive: true },
  { cat: "Training", name: "Priority Class Booking", note: "Reserve spots ahead of release", Move: false, Balance: "48 hrs", Thrive: "72 hrs" },
  { cat: "Wellness", name: "Yoga & Mobility Deck", note: "Vinyasa, flow & deep stretch", Move: "2 / mo", Balance: "Unlimited", Thrive: "Unlimited" },
  { cat: "Wellness", name: "Breathwork & Recovery Lounge", note: "Guided calm + cedar lounge", Move: false, Balance: true, Thrive: true },
  { cat: "Coaching", name: "Onboarding Movement Screen", note: "Posture & baseline check", Move: true, Balance: true, Thrive: true },
  { cat: "Coaching", name: "Monthly Progress Check-In", note: "Strength, mobility & goal review", Move: false, Balance: true, Thrive: "Weekly" },
  { cat: "Coaching", name: "1:1 Personal Training", note: "Dedicated coach sessions", Move: false, Balance: false, Thrive: "4 / mo" },
  { cat: "Coaching", name: "Nutrition & Habit Guidance", note: "Practical fuel planning", Move: false, Balance: "Starter", Thrive: "Custom" },
  { cat: "Perks", name: "Guest Passes", note: "Bring a friend to train", Move: false, Balance: "2 / mo", Thrive: "4 / mo" },
  { cat: "Perks", name: "Membership Freeze Flexibility", note: "Pause for travel or rest", Move: "14 days", Balance: "30 days", Thrive: "60 days" },
  { cat: "Perks", name: "Towel & Locker Service", note: "Fresh kit on every visit", Move: "Day locker", Balance: "Day locker", Thrive: "Full Kit" },
];

const BENTO_PERKS = [
  {
    span: "is-7",
    pill: "6:00 AM – 10:00 PM",
    title: "Calm Strength & Conditioning Floors",
    desc: "Daylight-filled emerald studios with calibrated racks, free weights, and room to breathe.",
    image: () => img("prog-strength.jpg"),
    alt: "Modern strength training floor inside ZenFit",
  },
  {
    span: "is-5",
    pill: "CEDAR RECOVERY",
    title: "Restore Between Sessions",
    desc: "Warm recovery lounges, breathwork corners, and unhurried cool-downs built in.",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Warm cedar recovery lounge",
  },
  {
    span: "is-4",
    pill: "DAILY FLOW",
    title: "Yoga & Mobility",
    desc: "Restore range, fix desk posture, and train pain-free every week.",
    image: () => img("prog-mobility.jpg"),
    alt: "Sunlit yoga and mobility studio",
  },
  {
    span: "is-4",
    pill: "FUEL & HABITS",
    title: "Realistic Nutrition",
    desc: "Simple meal frameworks that fit busy schedules — never crash diets.",
    image: () => img("prog-journey-fuel.jpg"),
    alt: "Balanced healthy nutrition bowl",
  },
  {
    span: "is-4",
    pill: "COMMUNITY",
    title: "Zero-Ego Culture",
    desc: "Train beside supportive people and coaches who know you by name.",
    image: () => img("zenfit-gym-environment.webp"),
    alt: "Sunlit open training space at ZenFit",
  },
];

const FAQS = [
  {
    q: "Can I try ZenFit before committing to a membership?",
    a: "Yes — start with a complimentary 7-day guest trial to experience the gym floor, join a group class, and meet our coaching team with zero obligation.",
  },
  {
    q: "Can I pause or freeze my membership when traveling?",
    a: "Every plan includes built-in freeze days (14 days on Move, 30 on Balance, and 60 on Thrive) so your membership adapts to life, travel, and recovery.",
  },
  {
    q: "How easy is it to upgrade or switch tiers later?",
    a: "You can move between Move, Balance, and Thrive at any billing cycle. Your remaining balance rolls over smoothly with no switch fee.",
  },
  {
    q: "Are annual and quarterly discounts applied immediately?",
    a: "Yes. Quarterly saves 12% and Annual saves 20% off the indicative monthly rate. Confirm active seasonal offers and club terms during your trial visit.",
  },
  {
    q: "Do I need to be fit already to join?",
    a: "Not at all. Every membership begins with an approachable orientation session so our coaches can match progressions to your current comfort and goals.",
  },
];

const MARQUEE_ITEMS = [
  "UNLIMITED STUDIO ACCESS",
  "CEDAR RECOVERY LOUNGE",
  "GUIDED BREATHWORK",
  "1:1 HUMAN COACHING",
  "FLEXIBLE FREEZE",
  "GUEST PASSES",
  "PROGRESS CHECK-INS",
];

function formatINR(num) {
  return num.toLocaleString("en-IN");
}

function getPrice(monthlyPrice, modeId) {
  const mode = BILLING_MODES.find((m) => m.id === modeId) || BILLING_MODES[0];
  return Math.round(monthlyPrice * (1 - mode.discount));
}

function Icon({ name, size = 16 }) {
  const props = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };
  const paths = {
    arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    upRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    plus: <><path d="M12 5v14" /><path d="M5 12h14" /></>,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    flip: <><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M3 21v-5h5" /></>,
    shield: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />,
    sparkles: <path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8Z" />,
    clock: <><circle cx="12" cy="12" r="9" /><polyline points="12 7 12 12 15 14" /></>,
    wave: <><path d="M4 18c3-7 7-7 10 0s7 7 10 0 3-4 4-2" /><circle cx="25.5" cy="8.5" r="2.2" fill="currentColor" stroke="none" /></>,
    nfc: <><path d="M6 8.5a7 7 0 0 1 0 7" /><path d="M9.5 6a11 11 0 0 1 0 12" /><path d="M13 3.5a15 15 0 0 1 0 17" /></>,
  };
  return <svg {...props}>{paths[name] || paths.check}</svg>;
}

function MagneticButton({ children, className, href, onClick }) {
  const reduced = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 18 });
  const sy = useSpring(y, { stiffness: 260, damping: 18 });

  const handleMove = (e) => {
    if (reduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (rect.left + rect.width / 2)) * 0.16);
    y.set((e.clientY - (rect.top + rect.height / 2)) * 0.22);
  };
  const handleLeave = () => {
    x.set(0);
    y.set(0);
  };

  if (href) {
    return (
      <motion.a
        href={href}
        className={className}
        style={{ x: sx, y: sy }}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        whileTap={reduced ? undefined : { scale: 0.96 }}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <motion.button
      type="button"
      className={className}
      style={{ x: sx, y: sy }}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      onClick={onClick}
      whileTap={reduced ? undefined : { scale: 0.96 }}
    >
      {children}
    </motion.button>
  );
}

/* Interactive 3D Foil Membership Pass */
function MembershipPass3D({ plan, billing, flipped, onToggleFlip, onSelectPlan }) {
  const reduced = useReducedMotion();
  const ref = useRef(null);
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);

  const rotateX = useSpring(useTransform(my, [0, 1], [11, -11]), { stiffness: 180, damping: 20 });
  const rotateY = useSpring(useTransform(mx, [0, 1], [-13, 13]), { stiffness: 180, damping: 20 });
  const spotX = useTransform(mx, [0, 1], ["0%", "100%"]);
  const spotY = useTransform(my, [0, 1], ["0%", "100%"]);
  const sheen = useMotionTemplate`radial-gradient(circle at ${spotX} ${spotY}, rgba(215,255,130,0.38) 0%, rgba(186,255,53,0.08) 38%, transparent 72%)`;

  const displayPrice = getPrice(plan.monthlyPrice, billing);

  const handleMove = (e) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const handleLeave = () => {
    mx.set(0.5);
    my.set(0.5);
  };

  return (
    <div className="zfm-pass-stage">
      <div className="zfm-pass-ambient">
        <div className="zfm-pass-orbit-ring" aria-hidden="true" />
        <motion.div
          ref={ref}
          className="zfm-pass-tilt"
          style={reduced ? undefined : { rotateX, rotateY }}
          onMouseMove={handleMove}
          onMouseLeave={handleLeave}
          onClick={onToggleFlip}
          role="button"
          tabIndex={0}
          aria-label={`${plan.id} membership pass. Click to flip.`}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onToggleFlip();
            }
          }}
        >
          <motion.div
            className="zfm-pass-flip"
            animate={{ rotateY: flipped ? 180 : 0 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            {/* FRONT FACE */}
            <div className={`zfm-pass-face ${plan.passClass}`}>
              <motion.div className="zfm-pass-sheen" style={{ background: sheen }} />
              <div className="zfm-pass-stripe" aria-hidden="true" />
              <div className="zfm-pass-top">
                <span className="zfm-pass-brand">
                  <svg viewBox="0 0 32 32" width="24" height="24" fill="none" aria-hidden="true">
                    <path d="M4 18c3-7 7-7 10 0s7 7 10 0 3-4 4-2" stroke="currentColor" strokeWidth="2.9" strokeLinecap="round" />
                    <circle cx="25.5" cy="8.5" r="2.2" fill="currentColor" />
                  </svg>
                  ZenFit
                </span>
                <span className="zfm-pass-tier-pill">{plan.badge}</span>
              </div>

              <div className="zfm-pass-mid">
                <div className="zfm-pass-chip" aria-hidden="true" />
                <span className="zfm-pass-nfc" aria-hidden="true"><Icon name="nfc" size={26} /></span>
              </div>

              <div className="zfm-pass-bot">
                <div>
                  <span className="zfm-pass-label">All-Access Pass · 2026</span>
                  <AnimatePresence mode="wait">
                    <motion.p
                      key={plan.id}
                      className="zfm-pass-name"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.28, ease: EASE }}
                    >
                      {plan.id}
                    </motion.p>
                  </AnimatePresence>
                </div>
                <div className="zfm-pass-price-tag">
                  ₹{formatINR(displayPrice)}
                  <small>/ month</small>
                </div>
              </div>
            </div>

            {/* BACK FACE */}
            <div className={`zfm-pass-face zfm-pass-back ${plan.passClass}`}>
              <div className="zfm-pass-magstripe" aria-hidden="true" />
              <div className="zfm-pass-back-body">
                <span className="zfm-pass-back-title">{plan.id} Pass Includes</span>
                <ul className="zfm-pass-back-list">
                  {plan.cardPerks.map((perk) => (
                    <li key={perk}>
                      <Icon name="check" size={14} />
                      <span>{perk}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="zfm-pass-back-foot">
                <span>ZF-2026-{plan.index}08</span>
                <span>FARIDABAD CLUB</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <div className="zfm-pass-controls">
        <div className="zfm-pass-tier-switch" role="tablist" aria-label="Preview membership tier">
          {PLANS.map((p) => {
            const active = p.id === plan.id;
            return (
              <button
                key={p.id}
                type="button"
                role="tab"
                aria-selected={active}
                className={`zfm-pass-tier-btn ${active ? "is-active" : ""}`}
                onClick={() => onSelectPlan(p.id)}
              >
                {active && (
                  <motion.span
                    layoutId="passTierPill"
                    className="zfm-pass-tier-pill-bg"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                {p.id}
              </button>
            );
          })}
        </div>
        <button type="button" className="zfm-flip-btn" onClick={onToggleFlip}>
          <Icon name="flip" size={13} />
          {flipped ? "Show Front" : "Flip Pass"}
        </button>
      </div>
    </div>
  );
}

/* Plan Card with cursor spotlight + animated odometer price */
function PlanCard({ plan, billing, index, onPreview, onInspect }) {
  const reduced = useReducedMotion();
  const cardRef = useRef(null);
  const mx = useMotionValue(180);
  const my = useMotionValue(120);
  const spotBg = useMotionTemplate`radial-gradient(360px circle at ${mx}px ${my}px, ${plan.featured ? "rgba(186,255,53,0.16)" : "rgba(28,106,67,0.09)"}, transparent 68%)`;

  const price = getPrice(plan.monthlyPrice, billing);
  const annualSaving = (plan.monthlyPrice - price) * 12;
  const billingMeta = BILLING_MODES.find((b) => b.id === billing);

  const handleMove = (e) => {
    if (reduced || !cardRef.current) return;
    const r = cardRef.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  return (
    <motion.article
      ref={cardRef}
      className={`zfm-plan-card ${plan.featured ? "is-featured" : ""}`}
      initial={reduced ? undefined : { opacity: 0, y: 28 }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay: index * 0.08, ease: EASE }}
      whileHover={reduced ? undefined : { y: -6 }}
      onMouseMove={handleMove}
    >
      <motion.div className="zfm-plan-spot" style={{ background: spotBg }} aria-hidden="true" />
      <div className="zfm-plan-top">
        <span className="zfm-plan-index">{plan.index}</span>
        <span className="zfm-plan-badge">{plan.badge}</span>
      </div>
      <h3 className="zfm-plan-name">{plan.id}</h3>
      <p className="zfm-plan-desc">{plan.tagline}</p>

      <div className="zfm-price-block">
        <div className="zfm-price-row">
          <span className="zfm-price-cur">₹</span>
          <div className="zfm-price-num-wrap">
            <AnimatePresence mode="wait">
              <motion.span
                key={`${plan.id}-${billing}`}
                className="zfm-price-num"
                initial={reduced ? { opacity: 0 } : { y: 24, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={reduced ? { opacity: 0 } : { y: -24, opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE }}
              >
                {formatINR(price)}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="zfm-price-unit">/ month</span>
        </div>
        <div className="zfm-price-meta">
          <span>{billingMeta?.note}</span>
          {annualSaving > 0 && <span className="zfm-price-saving">Save ₹{formatINR(annualSaving)}/yr</span>}
        </div>
      </div>

      <ul className="zfm-plan-list">
        {plan.features.map((feat) => (
          <li key={feat}>
            <span className="zfm-check-dot"><Icon name="check" size={12} /></span>
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      <div className="zfm-plan-actions">
        <a
          className={`zfm-btn ${plan.featured ? "zfm-btn-lime" : "zfm-btn-dark"}`}
          href={`free-trial.html?plan=${encodeURIComponent(plan.id)}`}
        >
          Choose {plan.id} <Icon name="upRight" size={15} />
        </a>
        <button
          type="button"
          className="zfm-plan-inspect"
          onClick={() => {
            onPreview(plan.id);
            onInspect(plan);
          }}
        >
          View full pass breakdown <Icon name="arrow" size={13} />
        </button>
      </div>
    </motion.article>
  );
}

/* Plan Breakdown Portal Modal */
function PlanModal({ plan, billing, onClose }) {
  useEffect(() => {
    if (!plan) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [plan, onClose]);

  if (!plan) return null;

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="zfm-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.div
          className="zfm-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="zfmModalTitle"
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 18, scale: 0.96 }}
          transition={{ duration: 0.3, ease: EASE }}
          onClick={(e) => e.stopPropagation()}
        >
          <button type="button" className="zfm-modal-close" aria-label="Close modal" onClick={onClose}>
            <Icon name="x" size={16} />
          </button>
          <span className="zfm-eyebrow is-dark"><i></i> {plan.badge} TIER</span>
          <h3 id="zfmModalTitle">{plan.id} Pass</h3>
          <p className="zfm-section-sub" style={{ fontSize: 14.5 }}>{plan.bestFor}</p>

          <div className="zfm-modal-rates">
            {BILLING_MODES.map((m) => (
              <div key={m.id} className={`zfm-modal-rate ${m.id === billing ? "is-active" : ""}`}>
                <span>{m.label}</span>
                <strong>₹{formatINR(getPrice(plan.monthlyPrice, m.id))}</strong>
              </div>
            ))}
          </div>

          <ul className="zfm-modal-list">
            {plan.features.map((f) => (
              <li key={f}>
                <span className="zfm-check-dot"><Icon name="check" size={12} /></span>
                <span>{f}</span>
              </li>
            ))}
          </ul>

          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <a className="zfm-btn zfm-btn-dark" style={{ flex: 1 }} href={`free-trial.html?plan=${encodeURIComponent(plan.id)}`}>
              Start Free Trial with {plan.id} <Icon name="upRight" size={15} />
            </a>
            <button type="button" className="zfm-btn zfm-btn-outline" onClick={onClose}>
              Close
            </button>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}

function MembershipApp() {
  const reduced = useReducedMotion();
  const [billing, setBilling] = useState("annual");
  const [previewPlanId, setPreviewPlanId] = useState("Balance");
  const [passFlipped, setPassFlipped] = useState(false);
  const [inspectPlan, setInspectPlan] = useState(null);

  // Finder state
  const [sessionsPerWeek, setSessionsPerWeek] = useState(4);
  const [needs, setNeeds] = useState({
    recovery: true,
    classes: true,
    coaching: false,
    nutrition: false,
  });

  // Matrix & FAQ state
  const [matrixCat, setMatrixCat] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);

  const heroRef = useRef(null);
  const { scrollYProgress: heroScroll } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const bgY = useTransform(heroScroll, [0, 1], [0, 90]);
  const passY = useTransform(heroScroll, [0, 1], [0, -34]);

  const previewPlan = useMemo(
    () => PLANS.find((p) => p.id === previewPlanId) || PLANS[1],
    [previewPlanId]
  );

  // Smart recommendation logic
  const recommendation = useMemo(() => {
    let planId = "Move";
    let fit = 88;
    let reason = "Move keeps training simple with full floor access and unlimited group classes.";

    if (needs.coaching || needs.nutrition) {
      planId = "Thrive";
      fit = needs.coaching && needs.nutrition ? 98 : 93;
      reason = "With dedicated 1:1 coaching and custom nutrition support, Thrive gives you accountability and faster sustainable progress.";
    } else if (needs.recovery || sessionsPerWeek >= 4) {
      planId = "Balance";
      fit = needs.recovery && sessionsPerWeek >= 4 ? 97 : 92;
      reason = "Balance pairs consistent weekly sessions with cedar recovery, unlimited yoga, and monthly progress check-ins.";
    }

    const plan = PLANS.find((p) => p.id === planId) || PLANS[1];
    const monthlyRate = getPrice(plan.monthlyPrice, billing);
    const visitsPerMonth = Math.max(8, Math.round(sessionsPerWeek * 4.3));
    const costPerVisit = Math.round(monthlyRate / visitsPerMonth);

    return { plan, monthlyRate, visitsPerMonth, costPerVisit, fit, reason };
  }, [sessionsPerWeek, needs, billing]);

  const filteredMatrix = useMemo(
    () => (matrixCat === "All" ? MATRIX_ROWS : MATRIX_ROWS.filter((r) => r.cat === matrixCat)),
    [matrixCat]
  );

  const toggleNeed = (key) => setNeeds((prev) => ({ ...prev, [key]: !prev[key] }));

  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const strokeOffset = circumference - (recommendation.fit / 100) * circumference;

  return (
    <div className="zfm-page">
      {/* 1. HERO WITH 3D HOLOGRAPHIC PASS */}
      <section ref={heroRef} className="zfm-hero" aria-labelledby="zfmHeroTitle">
        <motion.div className="zfm-hero-bg" style={reduced ? undefined : { y: bgY }}>
          <img src={img("membership-hero-new.png")} alt="Calm emerald ZenFit training sanctuary" />
        </motion.div>
        <div className="zfm-hero-scrim" aria-hidden="true" />
        <div className="zfm-hero-grid-lines" aria-hidden="true" />

        <div className="zfm-wrap zfm-hero-grid">
          <motion.div
            initial={reduced ? undefined : { opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, ease: EASE }}
          >
            <div className="zfm-status-pill">
              <span className="zfm-pulse-dot" aria-hidden="true" />
              All-Access Membership · 2026
            </div>
            <h1 id="zfmHeroTitle" className="zfm-hero-title">
              One pass.<br />Every way to <em>move &amp; recover.</em>
            </h1>
            <p className="zfm-hero-lead">
              Train on calm emerald floors, reset inside our recovery lounge, and grow with certified coaches — all unlocked under a single flexible membership.
            </p>
            <div className="zfm-hero-actions">
              <MagneticButton className="zfm-btn zfm-btn-lime" href="#plans">
                Explore Plans <Icon name="arrow" size={16} />
              </MagneticButton>
              <MagneticButton className="zfm-btn zfm-btn-glass" href="#benefits">
                Compare Tiers
              </MagneticButton>
            </div>
            <div className="zfm-hero-meta">
              <span><Icon name="shield" size={15} /> No hidden lock-in</span>
              <span><Icon name="clock" size={15} /> Pause anytime</span>
              <span><Icon name="sparkles" size={15} /> 7-day guest trial</span>
            </div>
          </motion.div>

          <motion.div
            style={reduced ? undefined : { y: passY }}
            initial={reduced ? undefined : { opacity: 0, scale: 0.94, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.12, ease: EASE }}
          >
            <MembershipPass3D
              plan={previewPlan}
              billing={billing}
              flipped={passFlipped}
              onToggleFlip={() => setPassFlipped((f) => !f)}
              onSelectPlan={(id) => {
                setPreviewPlanId(id);
                setPassFlipped(false);
              }}
            />
          </motion.div>
        </div>
      </section>

      {/* 2. KINETIC LIME MARQUEE */}
      <div className="zfm-marquee" aria-hidden="true">
        <div className="zfm-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span className="zfm-marquee-item" key={`${item}-${idx}`}>
              {item}
              <span className="zfm-marquee-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* 3. PRICING ARENA */}
      <section id="plans" className="zfm-plans-sec" aria-labelledby="zfmPlansTitle">
        <div className="zfm-wrap">
          <div className="zfm-plans-head">
            <div>
              <span className="zfm-eyebrow is-dark"><i></i> MEMBERSHIP TIERS</span>
              <h2 id="zfmPlansTitle" className="zfm-section-title">
                Transparent plans, <em>built to flex.</em>
              </h2>
              <p className="zfm-section-sub">
                Switch billing cadence to preview real-time savings, or inspect any pass to see every included benefit.
              </p>
            </div>

            <div className="zfm-billing-switch" role="tablist" aria-label="Billing cycle">
              {BILLING_MODES.map((m) => {
                const active = m.id === billing;
                return (
                  <button
                    key={m.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zfm-billing-btn ${active ? "is-active" : ""}`}
                    onClick={() => setBilling(m.id)}
                  >
                    {active && (
                      <motion.span
                        layoutId="billingPill"
                        className="zfm-billing-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span>{m.label}</span>
                    {m.badge && <span className="zfm-save-chip">{m.badge}</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="zfm-plan-grid">
            {PLANS.map((plan, idx) => (
              <PlanCard
                key={plan.id}
                plan={plan}
                billing={billing}
                index={idx}
                onPreview={setPreviewPlanId}
                onInspect={setInspectPlan}
              />
            ))}
          </div>

          <p className="zfm-disclaimer">
            Indicative membership pricing. Contact ZenFit or visit during your free trial to confirm current offers and terms.
          </p>
        </div>
      </section>

      {/* 4. INTERACTIVE VALUE CALCULATOR & FIT FINDER */}
      <section className="zfm-finder-sec" aria-labelledby="zfmFinderTitle">
        <div className="zfm-wrap zfm-finder-grid">
          <div>
            <span className="zfm-eyebrow"><i></i> SMART FIT FINDER</span>
            <h2 id="zfmFinderTitle" className="zfm-section-title">
              Calculate your <em>real value.</em>
            </h2>
            <p className="zfm-section-sub">
              Dial in your weekly routine and priorities to match the ideal ZenFit pass and see your exact cost per visit.
            </p>

            <div className="zfm-control-panel">
              <div>
                <div className="zfm-slider-head">
                  <span className="zfm-slider-label">Training sessions per week</span>
                  <span className="zfm-slider-val">{sessionsPerWeek}× / wk</span>
                </div>
                <input
                  className="zfm-range"
                  type="range"
                  min="2"
                  max="7"
                  step="1"
                  value={sessionsPerWeek}
                  aria-label="Training sessions per week"
                  onChange={(e) => setSessionsPerWeek(Number(e.target.value))}
                />
                <div className="zfm-range-ticks">
                  <span>2</span><span>3</span><span>4</span><span>5</span><span>6</span><span>7</span>
                </div>
              </div>

              <div>
                <div className="zfm-goal-label">What matters most right now?</div>
                <div className="zfm-toggle-chips">
                  {[
                    ["classes", "Group Classes"],
                    ["recovery", "Recovery & Sauna"],
                    ["coaching", "1:1 Coaching"],
                    ["nutrition", "Nutrition Plan"],
                  ].map(([key, label]) => {
                    const on = needs[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        className={`zfm-chip-btn ${on ? "is-on" : ""}`}
                        onClick={() => toggleNeed(key)}
                      >
                        <span>{label}</span>
                        <span className="zfm-chip-indicator">{on && <Icon name="check" size={11} />}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <motion.div
            className="zfm-rec-card"
            initial={reduced ? undefined : { opacity: 0, y: 24 }}
            whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <div className="zfm-rec-top">
              <div>
                <span className="zfm-rec-kicker">Recommended Match</span>
                <AnimatePresence mode="wait">
                  <motion.h3
                    key={recommendation.plan.id}
                    className="zfm-rec-name"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.24, ease: EASE }}
                  >
                    {recommendation.plan.id} Pass
                  </motion.h3>
                </AnimatePresence>
              </div>

              <div className="zfm-gauge" aria-label={`Match score ${recommendation.fit} percent`}>
                <svg width="92" height="92" viewBox="0 0 92 92">
                  <circle cx="46" cy="46" r={radius} fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="7" />
                  <motion.circle
                    cx="46"
                    cy="46"
                    r={radius}
                    fill="none"
                    stroke="#baff35"
                    strokeWidth="7"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    animate={{ strokeDashoffset: strokeOffset }}
                    transition={{ duration: 0.6, ease: EASE }}
                  />
                </svg>
                <div className="zfm-gauge-text">
                  <strong>{recommendation.fit}%</strong>
                  <span>Match</span>
                </div>
              </div>
            </div>

            <div className="zfm-rec-stats">
              <div className="zfm-rec-stat is-lime">
                <span>Cost per visit ({billing})</span>
                <strong>₹{formatINR(recommendation.costPerVisit)}</strong>
              </div>
              <div className="zfm-rec-stat">
                <span>Estimated visits / mo</span>
                <strong>{recommendation.visitsPerMonth} visits</strong>
              </div>
            </div>

            <p className="zfm-rec-why">{recommendation.reason}</p>

            <a
              className="zfm-btn zfm-btn-lime"
              style={{ width: "100%" }}
              href={`free-trial.html?plan=${encodeURIComponent(recommendation.plan.id)}`}
            >
              Claim {recommendation.plan.id} Free Trial <Icon name="upRight" size={16} />
            </a>
          </motion.div>
        </div>
      </section>

      {/* 5. COMPARISON MATRIX */}
      <section id="benefits" className="zfm-matrix-sec" aria-labelledby="zfmMatrixTitle">
        <div className="zfm-wrap">
          <div className="zfm-matrix-head">
            <div>
              <span className="zfm-eyebrow is-dark"><i></i> SIDE-BY-SIDE</span>
              <h2 id="zfmMatrixTitle" className="zfm-section-title">
                Compare <em>every benefit.</em>
              </h2>
            </div>

            <div className="zfm-matrix-tabs" role="tablist" aria-label="Filter benefits category">
              {MATRIX_CATEGORIES.map((cat) => {
                const active = cat === matrixCat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zfm-matrix-tab ${active ? "is-active" : ""}`}
                    onClick={() => setMatrixCat(cat)}
                  >
                    {active && (
                      <motion.span
                        layoutId="matrixTab"
                        className="zfm-matrix-tab-bg"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="zfm-table-wrap">
            <table className="zfm-table">
              <thead>
                <tr>
                  <th>Included Feature</th>
                  <th>Move</th>
                  <th className="is-pop">Balance ★</th>
                  <th>Thrive</th>
                </tr>
              </thead>
              <tbody>
                {filteredMatrix.map((row) => (
                  <tr key={row.name}>
                    <td>
                      <span className="zfm-feat-title">{row.name}</span>
                      <span className="zfm-feat-note">{row.note}</span>
                    </td>
                    {["Move", "Balance", "Thrive"].map((tier) => {
                      const val = row[tier];
                      return (
                        <td key={tier} className={tier === "Balance" ? "is-pop" : ""}>
                          {val === true ? (
                            <span className="zfm-cell-yes" aria-label="Included">
                              <Icon name="check" size={14} />
                            </span>
                          ) : val === false ? (
                            <span className="zfm-cell-no" aria-label="Not included">—</span>
                          ) : (
                            <span className="zfm-cell-text">{val}</span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 6. BENTO PERKS GALLERY */}
      <section className="zfm-bento-sec" aria-labelledby="zfmBentoTitle">
        <div className="zfm-wrap">
          <span className="zfm-eyebrow is-dark"><i></i> INSIDE THE CLUB</span>
          <h2 id="zfmBentoTitle" className="zfm-section-title">
            What your pass <em>unlocks daily.</em>
          </h2>

          <div className="zfm-bento-grid">
            {BENTO_PERKS.map((item, idx) => (
              <motion.article
                key={item.title}
                className={`zfm-bento-card ${item.span}`}
                initial={reduced ? undefined : { opacity: 0, y: 24 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: idx * 0.06, ease: EASE }}
              >
                <img src={item.image()} alt={item.alt} loading="lazy" />
                <div className="zfm-bento-content">
                  <span className="zfm-bento-pill">{item.pill}</span>
                  <h3>{item.title}</h3>
                  <p>{item.desc}</p>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FAQ ACCORDION */}
      <section className="zfm-faq-sec" aria-labelledby="zfmFaqTitle">
        <div className="zfm-wrap zfm-faq-grid">
          <div>
            <span className="zfm-eyebrow is-dark"><i></i> GOOD TO KNOW</span>
            <h2 id="zfmFaqTitle" className="zfm-section-title">
              Questions, <em>answered.</em>
            </h2>
            <p className="zfm-section-sub">
              Everything about pausing, switching plans, trials, and getting started at ZenFit.
            </p>
          </div>

          <div className="zfm-faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`zfm-faq-item ${isOpen ? "is-open" : ""}`}>
                  <button
                    type="button"
                    className="zfm-faq-q"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="zfm-faq-plus" aria-hidden="true"><Icon name="plus" size={16} /></span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: EASE }}
                        style={{ overflow: "hidden" }}
                      >
                        <p className="zfm-faq-a">{item.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. RADAR PORTAL CLOSING CTA */}
      <section className="zfm-cta-sec" aria-labelledby="zfmCtaTitle">
        <div className="zfm-wrap">
          <div className="zfm-cta-card">
            <img src={img("prog-cta-bg.jpg")} alt="ZenFit sanctuary atmosphere" loading="lazy" />
            <span className="zfm-radar-ring r1" aria-hidden="true" />
            <span className="zfm-radar-ring r2" aria-hidden="true" />
            <span className="zfm-radar-ring r3" aria-hidden="true" />

            <span className="zfm-eyebrow"><i></i> READY WHEN YOU ARE</span>
            <h2 id="zfmCtaTitle" className="zfm-cta-title">
              Step into a <em>calmer, stronger</em> routine.
            </h2>
            <p className="zfm-cta-sub">
              Experience ZenFit with a complimentary 7-day guest pass before choosing the tier that fits your life.
            </p>
            <div className="zfm-cta-actions">
              <MagneticButton className="zfm-btn zfm-btn-lime" href="free-trial.html">
                Start 7-Day Free Trial <Icon name="arrow" size={16} />
              </MagneticButton>
              <MagneticButton className="zfm-btn zfm-btn-glass" href="contact.html">
                Talk to a Coach
              </MagneticButton>
            </div>
          </div>
        </div>
      </section>

      <PlanModal plan={inspectPlan} billing={billing} onClose={() => setInspectPlan(null)} />
    </div>
  );
}

const rootEl = document.getElementById("membershipRoot");
if (rootEl) {
  createRoot(rootEl).render(<MembershipApp />);
}
