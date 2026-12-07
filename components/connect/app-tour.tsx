"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./app-tour.module.css";
import homeStyles from "./lobby-screen.module.css";

const steps = [
  {
    target: '[data-tour="category"]',
    title: "Choose a category",
    description: "Find homework help in Education, internships and scholarships in Opportunities, or sports and clubs in Activities. Anyone can browse for free.",
  },
  {
    target: '[data-tour="search"]',
    title: "Search for a program",
    description: "Try a search like tutoring or music. Open a result to see where it takes place, what it costs, and who can join.",
  },
  {
    target: '[data-tour="bookmark"]',
    title: "Save a program",
    description: "Use the bookmark button on a featured program to keep it handy.",
  },
  {
    target: "#saved-heading",
    title: "Find your saved programs",
    description: "Open Saved in the navigation to jump to this list. Programs you bookmarked on Home stay here in the same browser tab.",
  },
  {
    target: '[data-tour="planner"]',
    title: "Plan your week",
    description: "Open My week and choose the hours you’re free. You can remember a guest schedule on this device.",
  },
  {
    target: '[data-tour="profile"]',
    title: "Set up your Smart Profile",
    description: "Sign in and add your age, grade, and ZIP code to get eligibility matches. A profile is optional for browsing.",
  },
  {
    target: '[data-tour="groups"]',
    title: "Find a study group",
    description: "With a Smart Profile, you can find a group for your grade or start one for moderator review.",
  },
];

type Outline = { top: number; left: number; width: number; height: number };
type Fade = { animation: Animation; destination: number; covering: boolean };

export function AppTour() {
  const [activeSteps, setActiveSteps] = useState(steps);
  const [index, setIndex] = useState(0);
  const [outline, setOutline] = useState<Outline | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const curtain = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const originalScroll = useRef(0);
  const fade = useRef<Fade | null>(null);
  const [open, setOpen] = useState(false);
  const [fading, setFading] = useState(false);
  const step = activeSteps[index];
  const last = index === activeSteps.length - 1;

  const cancelFade = useCallback(() => {
    const current = fade.current;
    fade.current = null;
    current?.animation.cancel();
  }, []);

  const start = useCallback(() => {
    if (!dialog.current || dialog.current.open) return;
    const available = steps.filter(({ target }) => document.querySelector(target));
    if (!available.length) return;
    originalScroll.current = window.scrollY;
    setActiveSteps(available);
    setIndex(0);
    dialog.current.showModal();
    setOpen(true);
  }, []);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("tour") !== "1") return;
    url.searchParams.delete("tour");
    window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    start();
  }, [start]);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    function followPreference() {
      if (!preference.matches) return;
      const destination = fade.current?.destination;
      cancelFade();
      card.current?.getAnimations().forEach(animation => animation.cancel());
      if (destination !== undefined) setIndex(destination);
      setFading(false);
    }
    preference.addEventListener("change", followPreference);
    return () => {
      preference.removeEventListener("change", followPreference);
      cancelFade();
    };
  }, [cancelFade]);

  useLayoutEffect(() => {
    if (!open || !step) return;
    const target = document.querySelector(step.target);
    const panel = card.current;
    if (!target || !panel) return;
    const header = document.querySelector("[data-tour-header]");
    let frame = 0;

    const drawOutline = () => {
      const rect = target.getBoundingClientRect();
      const edge = 5;
      const left = Math.max(2, rect.left - edge);
      const top = Math.max(2, rect.top - edge);
      const right = Math.min(window.innerWidth - 2, rect.right + edge);
      const bottom = Math.min(window.innerHeight - 2, rect.bottom + edge);
      setOutline(right > left && bottom > top ? { top, left, width: right - left, height: bottom - top } : null);
    };

    const showTarget = () => {
      const rect = target.getBoundingClientRect();
      const ceiling = Math.max(12, (header?.getBoundingClientRect().bottom ?? 0) + 10);
      const floor = panel.offsetTop - 14;
      if (rect.top < ceiling || rect.bottom > floor) {
        const center = Math.max(ceiling, (ceiling + floor - rect.height) / 2);
        window.scrollBy({ top: rect.top - center, behavior: "instant" });
      }
      drawOutline();
    };

    function scheduleDraw() {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(drawOutline);
    }

    heading.current?.focus({ preventScroll: true });
    showTarget();
    const covered = fade.current;
    const layer = curtain.current;
    if (covered?.covering && covered.destination === index && layer) {
      const animation = layer.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: 280,
        easing: "ease-out",
      });
      const reveal = { animation, destination: index, covering: false };
      fade.current = reveal;
      covered.animation.cancel();
      panel.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "translateY(0)" }], {
        duration: 280,
        easing: "cubic-bezier(.2,.75,.3,1)",
      });
      animation.finished.then(() => {
        if (fade.current !== reveal) return;
        cancelFade();
        setFading(false);
      }).catch(() => {});
    }
    window.addEventListener("scroll", scheduleDraw, { passive: true });
    window.addEventListener("resize", showTarget);
    const observer = new ResizeObserver(showTarget);
    observer.observe(target);
    observer.observe(panel);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", scheduleDraw);
      window.removeEventListener("resize", showTarget);
      window.cancelAnimationFrame(frame);
    };
  }, [cancelFade, index, open, step]);

  function goTo(destination: number) {
    if (fade.current) return;
    const layer = curtain.current;
    if (!layer?.animate || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setIndex(destination);
      return;
    }
    const animation = layer.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 150,
      easing: "ease-in",
      fill: "forwards",
    });
    const cover = { animation, destination, covering: true };
    fade.current = cover;
    setFading(true);
    animation.finished.then(() => {
      if (fade.current === cover && dialog.current?.open) setIndex(destination);
    }).catch(() => {});
  }

  function finish() {
    cancelFade();
    setFading(false);
    setOpen(false);
    setOutline(null);
    window.scrollTo({ top: originalScroll.current, behavior: "instant" });
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <>
      <button ref={trigger} type="button" className={homeStyles.tourLink} onClick={start}>
        Take the app tour <ArrowRight size={16} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className={styles.dialog} data-app-tour aria-labelledby="tour-heading" aria-describedby="tour-description" onClose={finish}>
        {outline && <div className={styles.outline} style={outline} aria-hidden="true" />}
        <div ref={curtain} className={styles.curtain} data-tour-curtain aria-hidden="true" />
        <div ref={card} className={styles.card}>
          <div className={styles.top}>
            <p>Step {index + 1} of {activeSteps.length}</p>
            <button className={styles.exit} onClick={() => dialog.current?.close()} type="button">Exit tour</button>
          </div>
          <h2 id="tour-heading" ref={heading} tabIndex={-1}>{step.title}</h2>
          <p id="tour-description" className={styles.description}>{step.description}</p>
          <div className={styles.actions}>
            {index > 0 && <button type="button" className={styles.back} disabled={fading} onClick={() => goTo(index - 1)}><ArrowLeft size={17} aria-hidden="true" /> Back</button>}
            <button type="button" className={styles.next} disabled={fading} onClick={() => last ? dialog.current?.close() : goTo(index + 1)}>
              {last ? "Done" : "Next"} {!last && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
