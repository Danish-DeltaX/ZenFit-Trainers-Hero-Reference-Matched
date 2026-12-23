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
  "../assets/images/{zenfit-gym-environment,prog-hiit,prog-nutrition,prog-journey-recover,well-mindful,prog-journey-progress,prog-strength,prog-mobility,prog-journey-fuel,trainer-aarav-new,trainer-riya-new,trainer-kabir-new,trainer-ishita-new}.{jpg,webp}",
  { eager: true, import: "default" }
);
const img = (name) => assetMap[`../assets/images/${name}`] || `assets/images/${name}`;

const EASE = [0.22, 1, 0.36, 1];
const SAVED_KEY = "zenfit_journal_saved_v1";
const LIKED_KEY = "zenfit_journal_liked_v1";

const AUTHORS = {
  aarav: { name: "Aarav Mehta", role: "Head of Strength", avatar: () => img("trainer-aarav-new.webp") },
  riya: { name: "Riya Sharma", role: "Mobility & Breath", avatar: () => img("trainer-riya-new.webp") },
  kabir: { name: "Kabir Ansari", role: "Conditioning Lead", avatar: () => img("trainer-kabir-new.webp") },
  meera: { name: "Meera Kapoor", role: "Nutrition & Habits", avatar: () => img("trainer-ishita-new.webp") },
};

const STORIES = [
  {
    id: "routine",
    featured: true,
    coverSlide: true,
    mood: "consistent",
    category: "Training",
    title: "Build a fitness routine you can actually keep",
    excerpt: "Small, repeatable choices make a stronger foundation than an all-or-nothing plan.",
    date: "12 Dec 2026",
    readTime: "6 min read",
    readMins: 6,
    baseLikes: 142,
    authorId: "aarav",
    image: () => img("zenfit-gym-environment.webp"),
    alt: "Strength equipment in a sunlit emerald training space",
    takeaways: [
      "Start with 2–3 realistic sessions you can repeat on your busiest week.",
      "Anchor training to strength, cardio movement, and deliberate rest.",
      "A missed day is just a pause — return on your next scheduled slot.",
    ],
    sections: [
      ["Start with a realistic week", "Choose a number of sessions that fits your current schedule. Two or three consistent workouts are more useful than an ambitious plan you cannot repeat."],
      ["Keep the basics in your plan", "Build around strength, cardiovascular movement and time to recover. You can add variety once the routine feels familiar."],
      ["Make consistency easier", "Set a regular time, prepare what you need in advance and adjust when life gets busy. Missing a day does not mean you have to abandon the week."],
    ],
  },
  {
    id: "recovery",
    coverSlide: true,
    mood: "sleep",
    category: "Wellness",
    title: "Recovery is part of the work",
    excerpt: "Why rest, mobility and sleep belong right inside your weekly training plan.",
    date: "08 Dec 2026",
    readTime: "6 min read",
    readMins: 6,
    baseLikes: 118,
    authorId: "riya",
    image: () => img("prog-journey-recover.jpg"),
    alt: "Warm cedar recovery lounge with eucalyptus and linen towels",
    takeaways: [
      "Pair high-effort days with lighter movement, walking, or mobility flow.",
      "Mobility should feel relieving and controlled — never forced into pain.",
      "A predictable evening wind-down drives better strength adaptation.",
    ],
    sections: [
      ["Plan easier days", "Alternate demanding sessions with lighter movement or rest. Recovery needs vary with training load, sleep and daily stress."],
      ["Keep mobility comfortable", "Gentle mobility work can help you move comfortably. Avoid forcing stretches or pushing through pain."],
      ["Protect your sleep routine", "A consistent wind-down and regular sleep schedule can support recovery and everyday energy."],
    ],
  },
  {
    id: "nutrition",
    coverSlide: true,
    mood: "fuel",
    category: "Nutrition",
    title: "What to eat after a workout",
    excerpt: "Simple ways to build a satisfying, balanced meal after training without overthinking it.",
    date: "04 Dec 2026",
    readTime: "4 min read",
    readMins: 4,
    baseLikes: 164,
    authorId: "meera",
    image: () => img("prog-nutrition.jpg"),
    alt: "Fresh balanced post-workout meal bowl",
    takeaways: [
      "Build around one reliable protein source you already enjoy eating.",
      "Include smart carbs to refill energy for the rest of your day.",
      "Plain water plus balanced food beats complicated recovery shakes.",
    ],
    sections: [
      ["Include protein", "Foods such as lentils, dairy, tofu, beans, fish or eggs can help you include protein in a meal. Choose what fits your preferences."],
      ["Add carbohydrates", "Rice, roti, oats, potatoes and fruit can help replenish energy after activity. The amount depends on your training and appetite."],
      ["Remember fluids", "Drink water through the day and replace fluids after a sweaty session. You do not need a complicated recovery drink for every workout."],
    ],
  },
  {
    id: "hiit",
    mood: "strength",
    category: "Training",
    title: "HIIT without the hype: making intervals work for you",
    excerpt: "A practical way to balance sharp effort, real rest, and long-term conditioning.",
    date: "29 Nov 2026",
    readTime: "5 min read",
    readMins: 5,
    baseLikes: 93,
    authorId: "kabir",
    image: () => img("prog-hiit.jpg"),
    alt: "Focused interval conditioning session in dark studio",
    takeaways: [
      "Use crisp, controlled intervals rather than chaotic max-out circuits.",
      "Treat rest periods with the same discipline as work bouts.",
      "Slot 1–2 interval days alongside strength and easy aerobic movement.",
    ],
    sections: [
      ["Start with controlled efforts", "Use short work periods that let you maintain good movement quality. You do not need to sprint at maximum effort every time."],
      ["Give recovery equal attention", "Rest between efforts so your next interval stays controlled. Longer recovery is a useful choice when you are new to interval training."],
      ["Use it as one part of training", "A balanced week can include strength work, easier movement and recovery days alongside intervals."],
    ],
  },
  {
    id: "mindfulness",
    mood: "reset",
    category: "Wellness",
    title: "A quieter way to reset after a busy day",
    excerpt: "Make a little room for slow breath, gentle movement, and stepping away from screens.",
    date: "23 Nov 2026",
    readTime: "5 min read",
    readMins: 5,
    baseLikes: 127,
    authorId: "riya",
    image: () => img("well-mindful.jpg"),
    alt: "Calm mindful breathing moment in soft natural light",
    takeaways: [
      "Just five screen-free minutes can mark the transition from work to rest.",
      "Let breath settle gently instead of forcing rigid counting rules.",
      "Pair breathing with a short walk or light shoulder and hip flow.",
    ],
    sections: [
      ["Take a short pause", "Step away from screens for a few minutes and settle into a comfortable position."],
      ["Breathe at an easy pace", "Let your breathing stay natural and unforced. The aim is to pause, not to achieve a perfect technique."],
      ["Add gentle movement", "A relaxed walk or a few comfortable mobility movements can help you shift pace after sitting for long periods."],
    ],
  },
  {
    id: "habits",
    mood: "consistent",
    category: "Lifestyle",
    title: "Healthy habits that fit into real life",
    excerpt: "Everyday movement does not need to be complicated or dramatic to truly count.",
    date: "17 Nov 2026",
    readTime: "4 min read",
    readMins: 4,
    baseLikes: 109,
    authorId: "meera",
    image: () => img("prog-journey-progress.jpg"),
    alt: "Athlete overlooking calm green hills at sunrise",
    takeaways: [
      "Attach short walks, stairs, or stretch breaks to moments you already have.",
      "Reduce friction: keep water close and prep kit the night before.",
      "Master one ordinary-day habit before layering another on top.",
    ],
    sections: [
      ["Attach movement to your day", "A walk, stairs or a short mobility break can add activity without needing a separate workout slot."],
      ["Make the next choice easier", "Keep water nearby, plan a simple meal and set out what you need for your next session."],
      ["Focus on repeatable progress", "Start with one change and give it time to become familiar before adding another."],
    ],
  },
  {
    id: "strength",
    mood: "strength",
    category: "Guides",
    title: "Strength training: start with the basics",
    excerpt: "Learn the five foundational movement patterns before chasing heavier numbers.",
    date: "10 Nov 2026",
    readTime: "7 min read",
    readMins: 7,
    baseLikes: 185,
    authorId: "aarav",
    image: () => img("prog-strength.jpg"),
    alt: "Controlled strength training inside ZenFit emerald studio",
    takeaways: [
      "Prioritize squats, hinges, pushes, pulls, and loaded carries.",
      "Pick a load that lets you own every rep cleanly from start to finish.",
      "Simple full-body consistency outperforms constant workout hopping.",
    ],
    sections: [
      ["Learn the movement patterns", "Build familiarity with movements such as squats, hinges, pushes, pulls and carries. Start with a comfortable range of motion."],
      ["Choose a manageable load", "Use a weight that lets you maintain control and technique through each repetition. Increase gradually as the movement becomes familiar."],
      ["Allow time to progress", "A simple full-body plan repeated consistently can be a strong foundation. Add complexity only when you are ready."],
    ],
  },
];

const MOODS = [
  { id: "reset", label: "5-Min Reset" },
  { id: "strength", label: "Build Strength" },
  { id: "sleep", label: "Sleep Deeper" },
  { id: "fuel", label: "Eat Smarter" },
  { id: "consistent", label: "Stay Consistent" },
];

const RHYTHM_DATA = [
  { label: "Foundational Strength", pct: 42, detail: "2–3 sessions / wk" },
  { label: "Mobility & Breathwork", pct: 26, detail: "Daily 10–15 min" },
  { label: "Conditioning Intervals", pct: 18, detail: "1 session / wk" },
  { label: "Active Recovery & Walk", pct: 14, detail: "Off days" },
];

const WEEK_BLUEPRINT = [
  { day: "MON", plan: "Lift A", focus: true },
  { day: "TUE", plan: "Flow", focus: false },
  { day: "WED", plan: "Lift B", focus: true },
  { day: "THU", plan: "Breath", focus: false },
  { day: "FRI", plan: "HIIT", focus: true },
  { day: "SAT", plan: "Full", focus: true },
  { day: "SUN", plan: "Rest", focus: false },
];

const CATEGORIES = ["All", "Training", "Wellness", "Nutrition", "Lifestyle", "Guides", "Saved"];
const MARQUEE_ITEMS = [
  "ISSUE 04 · LONGEVITY",
  "TRAINING SCIENCE",
  "CEDAR RECOVERY",
  "PRACTICAL NUTRITION",
  "MINDFUL RESET",
  "BEGINNER GUIDES",
  "AUDIO ESSAYS",
];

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
    arrowLeft: <><path d="M19 12H5" /><path d="m11 18-6-6 6-6" /></>,
    arrowRight: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
    arrowUp: <><path d="M12 19V5" /><path d="m6 11 6-6 6 6" /></>,
    upRight: <><path d="M7 17 17 7" /><path d="M8 7h9v9" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
    x: <><path d="M18 6 6 18" /><path d="m6 6 12 12" /></>,
    bookmark: <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" />,
    bookmarkFilled: <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" fill="currentColor" />,
    grid: <><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>,
    gallery: <><rect x="3" y="3" width="5" height="18" rx="1" /><rect x="10" y="3" width="5" height="18" rx="1" /><rect x="17" y="3" width="4" height="18" rx="1" /></>,
    list: <><line x1="4" y1="6" x2="20" y2="6" /><line x1="4" y1="12" x2="20" y2="12" /><line x1="4" y1="18" x2="20" y2="18" /></>,
    share: <><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><line x1="8.6" y1="13.5" x2="15.4" y2="17.5" /><line x1="15.4" y1="6.5" x2="8.6" y2="10.5" /></>,
    check: <path d="m5 12 4.5 4.5L19 7" />,
    heart: <path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z" />,
    headphones: <><path d="M3 18v-6a9 9 0 0 1 18 0v6" /><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3zM3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" /></>,
    pause: <><rect x="6" y="4" width="4" height="16" rx="1" /><rect x="14" y="4" width="4" height="16" rx="1" /></>,
  };
  return <svg {...props}>{paths[name] || paths.arrowRight}</svg>;
}

/* Bento Card with 3D Cursor Spotlight */
function BentoStoryCard({ story, spanClass, author, saved, index, reduced, onOpen, onToggleSave }) {
  const ref = useRef(null);
  const mx = useMotionValue(160);
  const my = useMotionValue(120);
  const spotBg = useMotionTemplate`radial-gradient(340px circle at ${mx}px ${my}px, rgba(186,255,53,0.13), transparent 65%)`;

  const onMove = (e) => {
    if (reduced || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    mx.set(e.clientX - r.left);
    my.set(e.clientY - r.top);
  };

  return (
    <motion.article
      ref={ref}
      layout
      className={`zfj-story-card ${spanClass}`}
      initial={reduced ? undefined : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.42, delay: Math.min(index * 0.04, 0.2), ease: EASE }}
      onMouseMove={onMove}
      onClick={() => onOpen(story)}
    >
      <motion.div className="zfj-card-spot" style={{ background: spotBg }} aria-hidden="true" />
      <div className="zfj-card-media">
        <img src={story.image()} alt={story.alt} loading="lazy" />
        <span className="zfj-card-tag">{story.category}</span>
        <button
          type="button"
          className={`zfj-bookmark-btn ${saved ? "is-saved" : ""}`}
          aria-label={saved ? "Remove from saved" : "Save story"}
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(story.id);
          }}
        >
          <Icon name={saved ? "bookmarkFilled" : "bookmark"} size={14} />
        </button>
      </div>

      <div className="zfj-card-body">
        <span className="zfj-card-meta">
          {story.date} · {story.readTime}
        </span>
        <h3>{story.title}</h3>
        <p>{story.excerpt}</p>
        <div className="zfj-card-foot">
          <span>By <strong>{author.name}</strong></span>
          <span className="zfj-read-link">Read <Icon name="upRight" size={13} /></span>
        </div>
      </div>
    </motion.article>
  );
}

/* Luxury Slide-Over Reading Room Drawer with Audio Player, Font Size & Theme */
function ReadingDrawer({ story, isSaved, isLiked, onToggleSave, onToggleLike, onClose, onSelectStory }) {
  const scrollRef = useRef(null);
  const [readProgress, setReadProgress] = useState(0);
  const [copied, setCopied] = useState(false);
  const [fontScale, setFontScale] = useState(1); // 0.92 | 1 | 1.12
  const [readerTheme, setReaderTheme] = useState("paper"); // paper | sepia | night
  const [isSpeaking, setIsSpeaking] = useState(false);

  const stopSpeech = () => {
    try {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
    } catch {}
    setIsSpeaking(false);
  };

  useEffect(() => {
    if (!story) return;
    stopSpeech();
    setReadProgress(0);
    setCopied(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      stopSpeech();
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [story, onClose]);

  if (!story) return null;

  const author = AUTHORS[story.authorId] || AUTHORS.aarav;
  const currentIdx = STORIES.findIndex((s) => s.id === story.id);
  const nextStory = STORIES[(currentIdx + 1) % STORIES.length];
  const minsLeft = Math.max(0, Math.ceil((1 - readProgress) * story.readMins));

  const handleScroll = (e) => {
    const el = e.currentTarget;
    const max = el.scrollHeight - el.clientHeight;
    setReadProgress(max > 0 ? Math.min(1, el.scrollTop / max) : 1);
  };

  const handleCopy = async () => {
    const url = `${location.origin}${location.pathname.replace(/[^/]*$/, "article.html")}?story=${encodeURIComponent(story.id)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const toggleListen = () => {
    if (!("speechSynthesis" in window)) return;
    if (isSpeaking) {
      stopSpeech();
      return;
    }
    const text = [
      story.title,
      story.excerpt,
      ...story.sections.map(([h, p]) => `${h}. ${p}`),
    ].join(". ");
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utter);
  };

  const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

  return createPortal(
    <AnimatePresence>
      <motion.div
        className="zfj-drawer-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
        <motion.aside
          ref={scrollRef}
          className={`zfj-drawer theme-${readerTheme}`}
          role="dialog"
          aria-modal="true"
          aria-labelledby="zfjDrawerTitle"
          initial={{ x: "100%" }}
          animate={{ x: 0 }}
          exit={{ x: "100%" }}
          transition={{ duration: 0.42, ease: EASE }}
          onClick={(e) => e.stopPropagation()}
          onScroll={handleScroll}
        >
          <div className="zfj-drawer-progress">
            <div
              className="zfj-drawer-progress-fill"
              style={{ transform: `scaleX(${Math.max(0.03, readProgress)})` }}
            />
          </div>

          <div className="zfj-drawer-bar">
            <span className="zfj-eyebrow is-dark">
              <i></i> {minsLeft === 0 ? "Finished" : `${minsLeft} min left`}
            </span>
            <div className="zfj-drawer-actions">
              <button
                type="button"
                className={`zfj-icon-pill ${isSaved ? "is-saved" : ""}`}
                onClick={() => onToggleSave(story.id)}
              >
                <Icon name={isSaved ? "bookmarkFilled" : "bookmark"} size={13} />
                {isSaved ? "Saved" : "Save"}
              </button>
              <button type="button" className="zfj-icon-pill" onClick={handleCopy}>
                <Icon name={copied ? "check" : "share"} size={13} />
                {copied ? "Copied" : "Share"}
              </button>
              <button type="button" className="zfj-drawer-close" aria-label="Close reader" onClick={onClose}>
                <Icon name="x" size={16} />
              </button>
            </div>
          </div>

          <div className="zfj-drawer-content">
            {/* Reader Controls Bar: Audio + Theme + Font Size */}
            <div className="zfj-reader-controls">
              <div className="zfj-ctrl-group">
                {canSpeak && (
                  <button
                    type="button"
                    className={`zfj-ctrl-btn ${isSpeaking ? "is-active" : ""}`}
                    onClick={toggleListen}
                  >
                    {isSpeaking ? (
                      <>
                        <span className="zfj-eq" aria-hidden="true"><i /><i /><i /></span>
                        Pause
                      </>
                    ) : (
                      <>
                        <Icon name="headphones" size={13} /> Listen
                      </>
                    )}
                  </button>
                )}
              </div>

              <div className="zfj-ctrl-group" role="group" aria-label="Reading theme">
                {[["paper", "Paper"], ["sepia", "Sepia"], ["night", "Night"]].map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    className={`zfj-ctrl-btn ${readerTheme === id ? "is-active" : ""}`}
                    onClick={() => setReaderTheme(id)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="zfj-ctrl-group" role="group" aria-label="Text size">
                {[[0.92, "A−"], [1, "A"], [1.14, "A+"]].map(([val, label]) => (
                  <button
                    key={label}
                    type="button"
                    className={`zfj-ctrl-btn ${fontScale === val ? "is-active" : ""}`}
                    onClick={() => setFontScale(val)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <img className="zfj-drawer-cover" src={story.image()} alt={story.alt} />
            <span className="zfj-card-meta">{story.category} · {story.date} · {story.readTime}</span>
            <h2 id="zfjDrawerTitle" className="zfj-drawer-title">{story.title}</h2>
            <p className="zfj-drawer-lead">{story.excerpt}</p>

            <div className="zfj-drawer-byline">
              <img src={author.avatar()} alt={author.name} />
              <div>
                <strong>{author.name}</strong>
                <span>{author.role} · ZenFit Editorial</span>
              </div>
            </div>

            <div className="zfj-takeaway-box">
              <span>Key Takeaways</span>
              <ul>
                {story.takeaways.map((pt) => <li key={pt}>{pt}</li>)}
              </ul>
            </div>

            {story.sections.map(([heading, body]) => (
              <div key={heading} className="zfj-drawer-section">
                <h3>{heading}</h3>
                <p style={{ fontSize: `${15.5 * fontScale}px` }}>{body}</p>
              </div>
            ))}

            <div className="zfj-drawer-foot">
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <button
                  type="button"
                  className={`zfj-clap-btn ${isLiked ? "is-liked" : ""}`}
                  onClick={() => onToggleLike(story.id)}
                >
                  <Icon name="heart" size={15} />
                  <span>{story.baseLikes + (isLiked ? 1 : 0)}</span>
                </button>
                <a className="zfj-btn zfj-btn-dark" href={`article.html?story=${encodeURIComponent(story.id)}`}>
                  Full page <Icon name="upRight" size={14} />
                </a>
              </div>
              <button
                type="button"
                className="zfj-btn zfj-btn-lime"
                onClick={() => onSelectStory(nextStory)}
              >
                Next: {nextStory.category} <Icon name="arrowRight" size={14} />
              </button>
            </div>
          </div>
        </motion.aside>
      </motion.div>
    </AnimatePresence>,
    document.body
  );
}

function JournalApp() {
  const reduced = useReducedMotion();
  const coverStories = useMemo(() => STORIES.filter((s) => s.coverSlide), []);
  const [coverIdx, setCoverIdx] = useState(0);
  const [category, setCategory] = useState("All");
  const [moodFilter, setMoodFilter] = useState(null);
  const [authorFilter, setAuthorFilter] = useState(null);
  const [query, setQuery] = useState("");
  const [viewMode, setViewMode] = useState("bento"); // "bento" | "gallery" | "index"
  const [activeStory, setActiveStory] = useState(null);
  const [hoveredStory, setHoveredStory] = useState(null);
  const [showTop, setShowTop] = useState(false);
  const [freq, setFreq] = useState("weekly");
  const [newsEmail, setNewsEmail] = useState("");
  const [newsMsg, setNewsMsg] = useState("");

  const [savedIds, setSavedIds] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  });
  const [likedIds, setLikedIds] = useState(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(LIKED_KEY) || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch { return []; }
  });

  useEffect(() => { try { localStorage.setItem(SAVED_KEY, JSON.stringify(savedIds)); } catch {} }, [savedIds]);
  useEffect(() => { try { localStorage.setItem(LIKED_KEY, JSON.stringify(likedIds)); } catch {} }, [likedIds]);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 720);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (reduced || activeStory) return;
    const t = window.setInterval(() => setCoverIdx((prev) => (prev + 1) % coverStories.length), 6500);
    return () => window.clearInterval(t);
  }, [coverStories.length, reduced, activeStory]);

  const px = useMotionValue(-320);
  const py = useMotionValue(-320);
  const spx = useSpring(px, { stiffness: 260, damping: 24 });
  const spy = useSpring(py, { stiffness: 260, damping: 24 });

  const quoteRef = useRef(null);
  const { scrollYProgress: quoteScroll } = useScroll({
    target: quoteRef,
    offset: ["start end", "end start"],
  });
  const ghostX = useTransform(quoteScroll, [0, 1], [60, -140]);

  const currentCover = coverStories[coverIdx] || STORIES[0];
  const coverAuthor = AUTHORS[currentCover.authorId] || AUTHORS.aarav;

  const filteredStories = useMemo(() => {
    const q = query.trim().toLowerCase();
    return STORIES.filter((story) => {
      if (category === "Saved" && !savedIds.includes(story.id)) return false;
      if (category !== "All" && category !== "Saved" && story.category !== category) return false;
      if (moodFilter && story.mood !== moodFilter) return false;
      if (authorFilter && story.authorId !== authorFilter) return false;
      if (!q) return true;
      const authorName = AUTHORS[story.authorId]?.name || "";
      return `${story.title} ${story.excerpt} ${story.category} ${authorName}`.toLowerCase().includes(q);
    });
  }, [category, moodFilter, authorFilter, query, savedIds]);

  const toggleSave = (id) => setSavedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const toggleLike = (id) => setLikedIds((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const handleNewsletter = (e) => {
    e.preventDefault();
    const trimmed = newsEmail.trim();
    if (!trimmed) return;
    setNewsMsg(`Added ${trimmed} (${freq === "weekly" ? "Weekly Digest" : "Monthly Essays"}). `);
    setNewsEmail("");
  };

  const resetAll = () => {
    setCategory("All");
    setMoodFilter(null);
    setAuthorFilter(null);
    setQuery("");
  };

  return (
    <div className="zfj-page">
      {/* 1. MASTHEAD COVER HERO WITH STACKED MAGAZINE DECK */}
      <section className="zfj-hero" aria-labelledby="zfjHeroTitle">
        <div className="zfj-hero-grid-bg" aria-hidden="true" />
        <div className="zfj-hero-issue-watermark" aria-hidden="true">04</div>
        <div className="zfj-wrap">
          <div className="zfj-issue-rail">
            <span className="zfj-rail-live">
              <span className="zfj-rail-dot" aria-hidden="true" />
              <strong>Issue 04</strong> · Winter 2026
            </span>
            <span>Audio Essays · 3 Formations · Reading Room</span>
            <span>ZenFit Editorial Room</span>
          </div>

          <div className="zfj-masthead-row">
            <motion.div
              initial={reduced ? undefined : { opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, ease: EASE }}
            >
              <span className="zfj-eyebrow"><i></i> THE ZENFIT PUBLICATION</span>
              <h1 id="zfjHeroTitle" className="zfj-hero-title">
                Read slower.
                <em>Move smarter.</em>
              </h1>
              <p className="zfj-hero-lead">
                Honest notes on strength, nervous-system recovery, simple food, and sustainable habits — complete with an offline audio reader and curated moods.
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                <button type="button" className="zfj-btn zfj-btn-lime" onClick={() => setActiveStory(currentCover)}>
                  Open Reading Room <Icon name="upRight" size={15} />
                </button>
                <a className="zfj-btn zfj-btn-glass" href="#library">
                  Explore Formations
                </a>
              </div>

              <div className="zfj-hero-meta-strip">
                <div className="zfj-hero-stat">
                  <strong>{String(STORIES.length).padStart(2, "0")}</strong>
                  <span>Curated essays</span>
                </div>
                <div className="zfj-hero-stat">
                  <strong>03</strong>
                  <span>Layout formations</span>
                </div>
                <div className="zfj-hero-stat">
                  <strong>{String(savedIds.length).padStart(2, "0")}</strong>
                  <span>Saved to read</span>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="zfj-cover-stack"
              initial={reduced ? undefined : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.1, ease: EASE }}
            >
              <div className="zfj-stack-ghost zfj-stack-ghost-2" aria-hidden="true" />
              <div className="zfj-stack-ghost" aria-hidden="true" />
              <div
                className="zfj-cover-card"
                onClick={() => setActiveStory(currentCover)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveStory(currentCover);
                  }
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentCover.id}
                    className="zfj-cover-media"
                    initial={{ opacity: 0, scale: 1.06 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.55, ease: EASE }}
                  >
                    <img src={currentCover.image()} alt={currentCover.alt} />
                  </motion.div>
                </AnimatePresence>

                <div className="zfj-cover-top">
                  <span className="zfj-cover-badge">Cover Story</span>
                  <span className="zfj-cover-count">0{coverIdx + 1} / 0{coverStories.length}</span>
                </div>

                <div className="zfj-cover-body">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentCover.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.35, ease: EASE }}
                    >
                      <span className="zfj-cover-cat">{currentCover.category} · {currentCover.readTime}</span>
                      <h2 className="zfj-cover-title">{currentCover.title}</h2>
                      <p className="zfj-cover-excerpt">{currentCover.excerpt}</p>
                    </motion.div>
                  </AnimatePresence>

                  <div className="zfj-cover-foot" onClick={(e) => e.stopPropagation()}>
                    <div className="zfj-cover-dots" role="tablist" aria-label="Cover story slides">
                      {coverStories.map((s, idx) => (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`Slide ${idx + 1}: ${s.title}`}
                          className={`zfj-cover-dot ${idx === coverIdx ? "is-active" : ""}`}
                          onClick={() => setCoverIdx(idx)}
                        />
                      ))}
                    </div>
                    <div className="zfj-cover-nav">
                      <button
                        type="button"
                        className="zfj-cover-arrow"
                        aria-label="Previous cover story"
                        onClick={() => setCoverIdx((i) => (i - 1 + coverStories.length) % coverStories.length)}
                      >
                        <Icon name="arrowLeft" size={14} />
                      </button>
                      <button
                        type="button"
                        className="zfj-cover-arrow"
                        aria-label="Next cover story"
                        onClick={() => setCoverIdx((i) => (i + 1) % coverStories.length)}
                      >
                        <Icon name="arrowRight" size={14} />
                      </button>
                    </div>
                  </div>
                </div>

                <div className="zfj-cover-progress" aria-hidden="true">
                  <motion.div
                    key={coverIdx}
                    className="zfj-cover-progress-bar"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: reduced ? 0 : 6.5, ease: "linear" }}
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* 2. KINETIC MARQUEE */}
      <div className="zfj-marquee" aria-hidden="true">
        <div className="zfj-marquee-track">
          {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
            <span className="zfj-marquee-item" key={`${item}-${idx}`}>
              {item}
              <span className="zfj-marquee-dot" />
            </span>
          ))}
        </div>
      </div>

      {/* 2B. READ BY MOOD STRIP */}
      <div className="zfj-mood-band">
        <div className="zfj-wrap zfj-mood-inner">
          <span className="zfj-mood-label">Read by mood</span>
          <div className="zfj-mood-pills">
            {MOODS.map((m) => {
              const active = moodFilter === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  className={`zfj-mood-pill ${active ? "is-active" : ""}`}
                  onClick={() => {
                    setMoodFilter(active ? null : m.id);
                    setCategory("All");
                    document.getElementById("library")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <span className="zfj-mood-dot" aria-hidden="true" />
                  {m.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. LIBRARY + 3 EDITORIAL FORMATIONS */}
      <section id="library" className="zfj-library" aria-label="Journal stories">
        <div className="zfj-wrap">
          <div className="zfj-toolbar">
            <div className="zfj-cats" role="tablist" aria-label="Filter stories by topic">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                const label = cat === "Saved" ? `Saved (${savedIds.length})` : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    className={`zfj-cat-btn ${active ? "is-active" : ""}`}
                    onClick={() => {
                      setCategory(cat);
                      setMoodFilter(null);
                    }}
                  >
                    {active && (
                      <motion.span
                        layoutId="journalCatPill"
                        className="zfj-cat-pill"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="zfj-tools-right">
              <label className="zfj-search">
                <Icon name="search" size={15} />
                <input
                  type="search"
                  placeholder="Search stories or coaches..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Search journal stories"
                />
                {query && (
                  <button type="button" className="zfj-search-clear" aria-label="Clear search" onClick={() => setQuery("")}>
                    <Icon name="x" size={14} />
                  </button>
                )}
              </label>

              <div className="zfj-view-switch" role="group" aria-label="Layout formation">
                {[
                  { id: "bento", label: "Bento", icon: "grid" },
                  { id: "gallery", label: "Gallery", icon: "gallery" },
                  { id: "index", label: "Index", icon: "list" },
                ].map((v) => {
                  const active = viewMode === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      className={`zfj-view-btn ${active ? "is-active" : ""}`}
                      onClick={() => setViewMode(v.id)}
                    >
                      {active && (
                        <motion.span
                          layoutId="viewModePill"
                          className="zfj-view-pill"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <Icon name={v.icon} size={13} />
                      <span>{v.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="zfj-results-meta">
            <span>
              Showing <strong>{filteredStories.length}</strong> {filteredStories.length === 1 ? "story" : "stories"}
              {moodFilter ? ` · ${MOODS.find((m) => m.id === moodFilter)?.label}` : ""}
              {authorFilter ? ` · by ${AUTHORS[authorFilter]?.name}` : ""}
            </span>
            {(authorFilter || moodFilter || category !== "All" || query) && (
              <button
                type="button"
                style={{ border: 0, background: "transparent", color: "#1c6a43", fontWeight: 700, cursor: "pointer" }}
                onClick={resetAll}
              >
                Reset filters
              </button>
            )}
          </div>

          {filteredStories.length === 0 ? (
            <div className="zfj-empty">
              <h3 style={{ margin: "0 0 8px", fontFamily: "Manrope, sans-serif" }}>
                {category === "Saved" ? "No saved stories yet" : "No stories match that filter"}
              </h3>
              <p style={{ margin: 0, color: "#56675d", fontSize: 14.5 }}>
                {category === "Saved"
                  ? "Tap the bookmark icon on any story to build your personal reading list."
                  : "Try another keyword or reset filters to browse Issue 04."}
              </p>
            </div>
          ) : viewMode === "bento" ? (
            <motion.div layout className="zfj-bento-grid">
              <AnimatePresence mode="popLayout">
                {filteredStories.map((story, idx) => {
                  const isFirstHero = idx === 0 && filteredStories.length >= 4 && !query;
                  const spanClass = isFirstHero
                    ? "is-hero-span"
                    : (idx === 5 || idx === 6) && filteredStories.length >= 6 && !query
                    ? "is-wide-span"
                    : "";
                  return (
                    <BentoStoryCard
                      key={story.id}
                      story={story}
                      spanClass={spanClass}
                      author={AUTHORS[story.authorId] || AUTHORS.aarav}
                      saved={savedIds.includes(story.id)}
                      index={idx}
                      reduced={reduced}
                      onOpen={setActiveStory}
                      onToggleSave={toggleSave}
                    />
                  );
                })}
              </AnimatePresence>
            </motion.div>
          ) : viewMode === "gallery" ? (
            <div className="zfj-gallery-grid">
              {filteredStories.map((story, idx) => {
                const author = AUTHORS[story.authorId] || AUTHORS.aarav;
                return (
                  <motion.article
                    key={story.id}
                    className="zfj-gallery-card"
                    initial={reduced ? undefined : { opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: idx * 0.04, ease: EASE }}
                    onClick={() => setActiveStory(story)}
                  >
                    <div className="zfj-gallery-media">
                      <img src={story.image()} alt={story.alt} loading="lazy" />
                      <div className="zfj-gallery-overlay">
                        <span className="zfj-cover-cat" style={{ marginBottom: 0 }}>{story.category}</span>
                        <h3>{story.title}</h3>
                      </div>
                    </div>
                    <div className="zfj-gallery-foot">
                      <strong>{author.name}</strong>
                      <span>{story.readTime}</span>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          ) : (
            <div
              className="zfj-index-list"
              onMouseMove={(e) => {
                px.set(e.clientX + 26);
                py.set(e.clientY - 102);
              }}
              onMouseLeave={() => setHoveredStory(null)}
            >
              {filteredStories.map((story, idx) => {
                const author = AUTHORS[story.authorId] || AUTHORS.aarav;
                return (
                  <motion.div
                    key={story.id}
                    className="zfj-index-row"
                    initial={reduced ? undefined : { opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.3, delay: idx * 0.03, ease: EASE }}
                    onMouseEnter={() => setHoveredStory(story)}
                    onClick={() => setActiveStory(story)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveStory(story);
                      }
                    }}
                  >
                    <span className="zfj-idx-num">{String(idx + 1).padStart(2, "0")}</span>
                    <span className="zfj-idx-cat">{story.category}</span>
                    <h3 className="zfj-idx-title">{story.title}</h3>
                    <span className="zfj-idx-author">{author.name}</span>
                    <span className="zfj-idx-time">{story.readTime}</span>
                    <span className="zfj-idx-arrow" aria-hidden="true"><Icon name="upRight" size={14} /></span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Floating Cursor Preview for Index Formation */}
      <AnimatePresence>
        {viewMode === "index" && hoveredStory && !reduced && (
          <motion.div
            className="zfj-hover-preview"
            style={{ x: spx, y: spy }}
            initial={{ opacity: 0, scale: 0.85, rotate: -2 }}
            animate={{ opacity: 1, scale: 1, rotate: 1.5 }}
            exit={{ opacity: 0, scale: 0.85 }}
            transition={{ duration: 0.2 }}
          >
            <img src={hoveredStory.image()} alt="" />
            <div className="zfj-hover-preview-meta">
              <span>{hoveredStory.category}</span>
              <span>{hoveredStory.readTime}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4C. EDITOR'S MONOGRAPH */}
      <section className="zfj-mono" aria-labelledby="zfjMonoTitle">
        <div className="zfj-wrap zfj-mono-grid">
          <div>
            <span className="zfj-eyebrow"><i></i> EDITOR&apos;S MONOGRAPH · 04</span>
            <h2 id="zfjMonoTitle" className="zfj-mono-title">
              Inside the <em>4-day sustainable week.</em>
            </h2>
            <p className="zfj-mono-text">
              You don&apos;t need six exhausting gym days to transform your energy. Our coaching team mapped a calmer, high-return weekly balance between strength, breathwork, conditioning, and genuine rest.
            </p>
            <button
              type="button"
              className="zfj-btn zfj-btn-lime"
              onClick={() => setActiveStory(STORIES[0])}
            >
              Read the Full Blueprint <Icon name="upRight" size={15} />
            </button>
          </div>

          <div className="zfj-rhythm-card">
            <div className="zfj-rhythm-head">
              <span>Recommended Training Split</span>
              <span>Balanced Load</span>
            </div>

            <div className="zfj-rhythm-bars">
              {RHYTHM_DATA.map((row) => (
                <div key={row.label}>
                  <div className="zfj-rhythm-row-top">
                    <span>{row.label}</span>
                    <strong>{row.detail}</strong>
                  </div>
                  <div className="zfj-rhythm-track">
                    <motion.div
                      className="zfj-rhythm-fill"
                      initial={reduced ? { scaleX: row.pct / 100 } : { scaleX: 0 }}
                      whileInView={{ scaleX: row.pct / 100 }}
                      viewport={{ once: true, amount: 0.4 }}
                      transition={{ duration: 0.85, ease: EASE }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="zfj-week-strip">
              {WEEK_BLUEPRINT.map((d) => (
                <div key={d.day} className={`zfj-day-pill ${d.focus ? "is-focus" : ""}`}>
                  <span>{d.day}</span>
                  <strong>{d.plan}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. CONTRIBUTORS STRIP */}
      <section className="zfj-voices" aria-labelledby="zfjVoicesTitle">
        <div className="zfj-wrap">
          <div className="zfj-voices-head">
            <div>
              <span className="zfj-eyebrow is-dark"><i></i> CONTRIBUTORS</span>
              <h2 id="zfjVoicesTitle" className="zfj-section-title">
                Voices behind <em>the issue.</em>
              </h2>
            </div>
            <p style={{ margin: 0, color: "#56675d", fontSize: 14, maxWidth: 340 }}>
              Select a coach to filter stories written from their lane of expertise.
            </p>
          </div>

          <div className="zfj-voices-grid">
            {Object.entries(AUTHORS).map(([id, author]) => {
              const active = authorFilter === id;
              const count = STORIES.filter((s) => s.authorId === id).length;
              return (
                <button
                  key={id}
                  type="button"
                  className={`zfj-voice-card ${active ? "is-active" : ""}`}
                  onClick={() => {
                    setAuthorFilter(active ? null : id);
                    setCategory("All");
                    setMoodFilter(null);
                    document.getElementById("library")?.scrollIntoView({ behavior: "smooth" });
                  }}
                >
                  <img src={author.avatar()} alt={author.name} />
                  <div>
                    <strong>{author.name}</strong>
                    <span>{author.role}</span>
                  </div>
                  <span className="zfj-voice-badge">{String(count).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. KINETIC PULL-QUOTE */}
      <section ref={quoteRef} className="zfj-quote-band" aria-label="Editorial quote">
        <motion.div className="zfj-quote-ghost" style={reduced ? undefined : { x: ghostX }} aria-hidden="true">
          MOVE · RECOVER · REPEAT ·
        </motion.div>
        <div className="zfj-wrap zfj-pull-quote">
          <blockquote>
            “Consistency is built in quiet, repeatable weeks — never in a single heroic workout.”
          </blockquote>
          <cite>ZenFit Journal · Issue 04 Editorial Note</cite>
        </div>
      </section>

      {/* 7. NEWSLETTER BAND */}
      <section className="zfj-news-sec" aria-labelledby="zfjNewsTitle">
        <div className="zfj-wrap">
          <div className="zfj-news-card">
            <div>
              <span className="zfj-eyebrow"><i></i> THE GOOD READ</span>
              <h2 id="zfjNewsTitle">
                A little more <em>good in your inbox.</em>
              </h2>
              <p>
                Thoughtful notes on strength, sleep, simple food, and calm routines. Zero spam, unsubscribe anytime.
              </p>
            </div>

            <div className="zfj-news-form-box">
              <div className="zfj-freq-switch" role="group" aria-label="Newsletter frequency">
                <button
                  type="button"
                  className={`zfj-freq-btn ${freq === "weekly" ? "is-active" : ""}`}
                  onClick={() => setFreq("weekly")}
                >
                  Weekly Digest
                </button>
                <button
                  type="button"
                  className={`zfj-freq-btn ${freq === "monthly" ? "is-active" : ""}`}
                  onClick={() => setFreq("monthly")}
                >
                  Monthly Essays
                </button>
              </div>

              <form className="zfj-news-row" onSubmit={handleNewsletter}>
                <label className="sr-only" htmlFor="zfjNewsEmail">Email address</label>
                <input
                  id="zfjNewsEmail"
                  type="email"
                  required
                  placeholder="you@example.com"
                  value={newsEmail}
                  onChange={(e) => setNewsEmail(e.target.value)}
                />
                <button type="submit" className="zfj-btn zfj-btn-lime">
                  Subscribe <Icon name="arrowRight" size={14} />
                </button>
              </form>
              <span className="zfj-news-note" role="status" aria-live="polite">
                {newsMsg ? (
                  <>
                    {newsMsg}
                    <a href="mailto:hello@zenfit.in?subject=Subscribe%20to%20ZenFit%20Journal">Confirm via email ↗</a>
                  </>
                ) : (
                  "Published every Sunday morning · Free for all readers."
                )}
              </span>
            </div>
          </div>
        </div>
      </section>

      <AnimatePresence>
        {showTop && !activeStory && (
          <motion.button
            type="button"
            className="zfj-top-fab"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Scroll back to top"
          >
            <Icon name="arrowUp" size={14} /> Top
          </motion.button>
        )}
      </AnimatePresence>

      <ReadingDrawer
        story={activeStory}
        isSaved={activeStory ? savedIds.includes(activeStory.id) : false}
        isLiked={activeStory ? likedIds.includes(activeStory.id) : false}
        onToggleSave={toggleSave}
        onToggleLike={toggleLike}
        onClose={() => setActiveStory(null)}
        onSelectStory={(s) => setActiveStory(s)}
      />
    </div>
  );
}

const rootEl = document.getElementById("journalRoot");
if (rootEl) {
  createRoot(rootEl).render(<JournalApp />);
}
