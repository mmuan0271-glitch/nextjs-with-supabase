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
    description: "Use the bookmark button on a featured program. Open Saved in the navigation to find it again in this browser tab.",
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

export function AppTour() {
  const [activeSteps, setActiveSteps] = useState(steps);
  const [index, setIndex] = useState(0);
  const [outline, setOutline] = useState<Outline | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const originalScroll = useRef(0);
  const [open, setOpen] = useState(false);
  const step = activeSteps[index];
  const last = index === activeSteps.length - 1;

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
      const floor = panel.getBoundingClientRect().top - 14;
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
  }, [open, step]);

  function finish() {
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
        <div ref={card} className={styles.card}>
          <div className={styles.top}>
            <p>Step {index + 1} of {activeSteps.length}</p>
            <button className={styles.exit} onClick={() => dialog.current?.close()} type="button">Exit tour</button>
          </div>
          <h2 id="tour-heading" ref={heading} tabIndex={-1}>{step.title}</h2>
          <p id="tour-description" className={styles.description}>{step.description}</p>
          <div className={styles.actions}>
            {index > 0 && <button type="button" className={styles.back} onClick={() => setIndex(index - 1)}><ArrowLeft size={17} aria-hidden="true" /> Back</button>}
            <button type="button" className={styles.next} onClick={() => last ? dialog.current?.close() : setIndex(index + 1)}>
              {last ? "Done" : "Next"} {!last && <ArrowRight size={17} aria-hidden="true" />}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
