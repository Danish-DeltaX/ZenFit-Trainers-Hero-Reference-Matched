import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform
} from "framer-motion";

const reviews = [
  {
    name: "Ananya Sharma",
    role: "Yoga & Mobility Member",
    quote: "ZenFit has completely changed my routine. I feel more energetic, focused and happy!",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&h=160&fit=crop&crop=faces",
    photo: "https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=1400&q=88",
    photoAlt: "ZenFit members practising yoga together"
  },
  {
    name: "Rohan Verma",
    role: "Strength Training Member",
    quote: "Thoughtful coaching and a steady routine made showing up the easiest part of my week.",
    avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&h=160&fit=crop&crop=faces",
    photo: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1400&q=88",
    photoAlt: "A calm group yoga session in a bright studio"
  },
  {
    name: "Meera Nair",
    role: "Wellness & Recovery Member",
    quote: "The balanced approach to strength and recovery helped me build progress that actually lasts.",
    avatar: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=160&h=160&fit=crop&crop=faces",
    photo: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1400&q=88",
    photoAlt: "A member enjoying an active training session"
  }
];

function CommunityTestimonials() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState(1);
  const reduceMotion = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const springX = useSpring(x, { stiffness: 170, damping: 22, mass: 0.45 });
  const springY = useSpring(y, { stiffness: 170, damping: 22, mass: 0.45 });
  const rotateY = useTransform(springX, [-0.5, 0.5], [-2.2, 2.2]);
  const rotateX = useTransform(springY, [-0.5, 0.5], [1.8, -1.8]);
  const review = reviews[active];

  const goTo = (next) => {
    setDirection(next > active ? 1 : -1);
    setActive((next + reviews.length) % reviews.length);
  };

  const handlePointerMove = (event) => {
    if (reduceMotion || window.matchMedia("(hover: none)").matches) return;
    const rect = event.currentTarget.getBoundingClientRect();
    x.set((event.clientX - rect.left) / rect.width - 0.5);
    y.set((event.clientY - rect.top) / rect.height - 0.5);
  };

  const resetTilt = () => { x.set(0); y.set(0); };

  const fadeUp = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 24 },
    visible: { opacity: 1, y: 0, transition: { duration: reduceMotion ? 0 : 0.72, ease: [0.22, 1, 0.36, 1] } }
  };

  return (
    <section className="zen-reviews section-wrap clean-reviews community-react" id="community" aria-labelledby="communityTitle">
      <div className="community-react-wave community-react-wave-top" aria-hidden="true" />
      <motion.div
        className="community-react-heading"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={{ visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.12 } } }}
      >
        <motion.div className="community-react-heading-copy" variants={fadeUp}>
          <span className="community-react-eyebrow"><i /> REAL PEOPLE, REAL PROGRESS</span>
          <h2 id="communityTitle">Good things happen<br />when we <em>move together.</em></h2>
        </motion.div>
        <motion.div className="community-react-controls" variants={fadeUp} aria-label="Testimonial controls">
          <motion.button type="button" aria-label="Previous testimonial" onClick={() => goTo(active - 1)} whileHover={reduceMotion ? {} : { y: -3, scale: 1.04 }} whileTap={reduceMotion ? {} : { scale: 0.94 }}>←</motion.button>
          <motion.button type="button" aria-label="Next testimonial" onClick={() => goTo(active + 1)} whileHover={reduceMotion ? {} : { y: -3, scale: 1.04 }} whileTap={reduceMotion ? {} : { scale: 0.94 }}>→</motion.button>
        </motion.div>
      </motion.div>

      <div className="community-react-grid">
        <motion.article
          className="community-react-card"
          style={reduceMotion ? {} : { rotateX, rotateY, transformPerspective: 1100 }}
          onPointerMove={handlePointerMove}
          onPointerLeave={resetTilt}
          initial={{ opacity: 0, y: reduceMotion ? 0 : 34, scale: reduceMotion ? 1 : 0.985 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
          aria-live="polite"
        >
          <div className="community-react-card-wave" aria-hidden="true" />
          <div className="community-react-stars" aria-label="5 out of 5 stars">★★★★★</div>
          <span className="community-react-quote-mark" aria-hidden="true">“</span>
          <div className="community-react-quote-wrap">
            <AnimatePresence mode="wait" initial={false} custom={direction}>
              <motion.blockquote
                key={`quote-${active}`}
                custom={direction}
                initial={{ opacity: 0, x: reduceMotion ? 0 : direction * 22, filter: reduceMotion ? "none" : "blur(4px)" }}
                animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, x: reduceMotion ? 0 : direction * -18, filter: reduceMotion ? "none" : "blur(3px)" }}
                transition={{ duration: reduceMotion ? 0 : 0.42, ease: [0.22, 1, 0.36, 1] }}
              >
                “{review.quote}”
              </motion.blockquote>
            </AnimatePresence>
          </div>
          <div className="community-react-author">
            <AnimatePresence mode="wait" initial={false}>
              <motion.img
                key={`avatar-${active}`}
                src={review.avatar}
                alt=""
                initial={{ opacity: 0, scale: 0.82 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.86 }}
                transition={{ duration: reduceMotion ? 0 : 0.3 }}
              />
            </AnimatePresence>
            <div className="community-react-author-copy">
              <strong>{review.name}</strong>
              <span>{review.role}</span>
            </div>
            <span className="community-react-member-tag">ZENFIT MEMBER</span>
          </div>
          <div className="community-react-pagination" aria-label="Choose a testimonial">
            {reviews.map((item, index) => (
              <button
                key={item.quote}
                type="button"
                className={index === active ? "is-active" : ""}
                aria-label={`Show testimonial ${index + 1}`}
                aria-current={index === active ? "true" : undefined}
                onClick={() => goTo(index)}
              >
                {index === active && !reduceMotion && (
                  <motion.span
                    layoutId="communityActiveDot"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                    style={{ display: "block", width: "100%", height: "100%", borderRadius: "999px", background: "currentColor" }}
                  />
                )}
              </button>
            ))}
          </div>
        </motion.article>

        <motion.figure
          className="community-react-photo"
          initial={{ opacity: 0, clipPath: reduceMotion ? "inset(0)" : "inset(0 0 0 12% round 28px)" }}
          whileInView={{ opacity: 1, clipPath: "inset(0 0 0 0 round 28px)" }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: reduceMotion ? 0 : 1.05, ease: [0.22, 1, 0.36, 1] }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={`photo-${active}`}
              src={review.photo}
              alt={review.photoAlt}
              initial={{ opacity: 0, scale: 1.055 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.025 }}
              transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeOut" }}
            />
          </AnimatePresence>
          <div className="community-react-photo-shade" />
          <figcaption><i /> BETTER, TOGETHER.</figcaption>
          <span className="community-react-photo-index">{String(active + 1).padStart(2, "0")} / 03</span>
        </motion.figure>
      </div>
      <div className="community-react-wave community-react-wave-bottom" aria-hidden="true" />
    </section>
  );
}

const mount = document.getElementById("community-react-root");
if (mount) createRoot(mount).render(<CommunityTestimonials />);
