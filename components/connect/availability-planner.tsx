"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, CalendarDays, Check, Clock3, RotateCcw } from "lucide-react";
import { BrandLogo } from "./entry-layout";
import { AVAILABILITY_STORAGE_KEY, DAYS, HOURS, dayRanges, formatHour, readSavedAvailability, serializeAvailability, slotId } from "@/lib/availability";
import styles from "./availability-planner.module.css";

export function AvailabilityPlanner({ homeHref = "/home", profileHref, termsHref, programsHref, homeLabel = "Back to categories", draftSlots, onDraftChange, onProfileOpen, deviceStorage = true }: {
  homeHref?: string; profileHref?: string; termsHref?: string; programsHref?: string; homeLabel?: string;
  draftSlots?: string[]; onDraftChange?: (slots: string[]) => void;
  onProfileOpen?: React.MouseEventHandler<HTMLAnchorElement>;
  deviceStorage?: boolean;
} = {}) {
  const [slots, setSlots] = useState<string[]>(() => draftSlots ? [...draftSlots] : []);
  const [hasNavigationDraft] = useState(draftSlots !== undefined);
  const [previous, setPrevious] = useState<string[] | null>(null);
  const [selectedDay, setSelectedDay] = useState<number>(1);
  const [remember, setRemember] = useState(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const dayButtons = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!deviceStorage) { setReady(true); return; }
    try {
      const raw = window.localStorage.getItem(AVAILABILITY_STORAGE_KEY);
      if (raw !== null) {
        const saved = readSavedAvailability(raw);
        if (saved) {
          if (!hasNavigationDraft) { setSlots(saved); onDraftChange?.(saved); }
          setRemember(true);
        }
        else setError("Your saved schedule couldn’t be loaded. You can choose your times again.");
      }
    } catch {
      // Optional device storage must never prevent planning in memory.
    }
    setReady(true);
    function savedPlanChanged(event: StorageEvent) {
      if (event.key !== AVAILABILITY_STORAGE_KEY && event.key !== null) return;
      // Another tab may have removed consent to device storage. Keep this
      // tab's draft, but do not silently restore an old saved copy on edits.
      setRemember(false);
      setNotice("The saved plan changed in another tab. Saving here is off; your current selections remain on this page.");
    }
    window.addEventListener("storage", savedPlanChanged);
    return () => window.removeEventListener("storage", savedPlanChanged);
  }, [deviceStorage, hasNavigationDraft, onDraftChange]);

  function update(next: string[]) {
    setPrevious(slots);
    setSlots(next);
    onDraftChange?.([...next]);
    setError(null);
    setNotice("");
    if (remember) {
      try { window.localStorage.setItem(AVAILABILITY_STORAGE_KEY, serializeAvailability(next)); }
      catch {
        setError("Your changes are visible, but couldn’t be saved on this device. Keep this page open or try saving again.");
      }
    }
  }

  function toggle(day: number, hour: number) {
    const id = slotId(day, hour);
    update(slots.includes(id) ? slots.filter(slot => slot !== id) : [...slots, id]);
  }

  function savePreference(enabled: boolean) {
    setError(null);
    setNotice("");
    try {
      if (enabled) window.localStorage.setItem(AVAILABILITY_STORAGE_KEY, serializeAvailability(slots));
      else window.localStorage.removeItem(AVAILABILITY_STORAGE_KEY);
      setRemember(enabled);
      onDraftChange?.([...slots]);
      setNotice(enabled ? "Your schedule is saved on this device." : "The saved copy was removed. You can keep planning on this page.");
    } catch {
      setError(enabled ? "This browser couldn’t save your schedule. You can still plan while this page is open." : "The saved copy couldn’t be removed. Try again or clear this site’s browser data.");
    }
  }

  function preset(days: number[], starts: number, ends: number) {
    const additions = days.flatMap(day => HOURS.filter(hour => hour >= starts && hour < ends).map(hour => slotId(day, hour)));
    update([...new Set([...slots, ...additions])]);
  }

  function slotCheckbox(day: number, name: string, hour: number, mobile: boolean) {
    const selected = slots.includes(slotId(day, hour));
    return (
      <label className={styles.slot} data-selected={selected}>
        <input
          type="checkbox"
          checked={selected}
          disabled={!ready}
          aria-label={`${name}, ${formatHour(hour)} to ${formatHour(hour + 1)}`}
          onChange={() => toggle(day, hour)}
        />
        <span className={styles.slotVisual}>
          {mobile ? <><span>{formatHour(hour)}–{formatHour(hour + 1)}</span><span className={styles.selectionMark}><Check size={15} aria-hidden="true" /></span></> : <Check size={17} aria-hidden="true" />}
        </span>
      </label>
    );
  }

  const plannedDays = DAYS.filter(day => dayRanges(slots, day.id).length > 0).length;
  const activeDay = DAYS.find(day => day.id === selectedDay)!;

  return (
    <div className={styles.page}>
      <a href="#planner-content" className={styles.skipLink}>Skip to planner</a>
      <div className={styles.frame}>
        <header className={styles.header}>
          <Link href={homeHref} className={styles.brand} aria-label="ConnectPHL home"><BrandLogo /></Link>
          <nav className={styles.headerNav} aria-label="Planner navigation">{profileHref && <Link href={profileHref} onClick={onProfileOpen} className={styles.back}>Smart Profile</Link>}<Link href={homeHref} className={styles.back}><ArrowLeft size={17} aria-hidden="true" />{homeLabel}</Link></nav>
        </header>
        <main id="planner-content" tabIndex={-1}>
          <section className={styles.intro}>
            <div>
              <p className={styles.eyebrow}><CalendarDays size={18} aria-hidden="true" /> Your availability planner</p>
              <h1>Make room for what’s next.</h1>
              <p className={styles.description}>Choose the times you’re usually free. Use your weekly plan when exploring programs and activities.</p>
              <p className={styles.timeZone}><Clock3 size={16} aria-hidden="true" />All times are Philadelphia time · Eastern Time</p>
            </div>
            <div className={styles.total} aria-live="polite" aria-atomic="true">
              <strong>{slots.length}<span> {slots.length === 1 ? "hour" : "hours"}</span></strong>
              <span>across {plannedDays} {plannedDays === 1 ? "day" : "days"} each week</span>
            </div>
          </section>

          <div className={styles.layout}>
            <section className={styles.calendar} aria-labelledby="choose-times">
              <div className={styles.sectionHeader}>
                <h2 id="choose-times">When are you free?</h2>
                <p id="planner-help">Select an hour to add it. Select it again to remove it.</p>
              </div>
              <div className={styles.presets} aria-label="Quick additions">
                <button type="button" disabled={!ready} onClick={() => preset([1, 2, 3, 4, 5], 15, 18)}>Add weekdays, 3–6pm</button>
                <button type="button" disabled={!ready} onClick={() => preset([6, 0], 12, 17)}>Add weekends, 12–5pm</button>
              </div>
              <div className={styles.desktop}>
                <table className={styles.grid} aria-describedby="planner-help">
                  <caption className={styles.srOnly}>Weekly availability from 7am to 10pm, in one-hour blocks</caption>
                  <thead><tr><th scope="col">Time</th>{DAYS.map(day => <th key={day.id} scope="col"><abbr title={day.name}>{day.short}</abbr></th>)}</tr></thead>
                  <tbody>{HOURS.map(hour => <tr key={hour}><th scope="row">{formatHour(hour)}</th>{DAYS.map(day => <td key={day.id}>{slotCheckbox(day.id, day.name, hour, false)}</td>)}</tr>)}</tbody>
                </table>
              </div>
              <div className={styles.mobile}>
                <div className={styles.dayPicker} role="tablist" aria-label="Day of the week">
                  {DAYS.map((day, index) => <button
                    key={day.id} type="button" role="tab" id={`day-tab-${day.id}`} aria-label={day.name}
                    ref={element => { dayButtons.current[index] = element; }}
                    aria-selected={selectedDay === day.id} aria-controls="day-slots" tabIndex={selectedDay === day.id ? 0 : -1}
                    onClick={() => setSelectedDay(day.id)}
                    onKeyDown={event => {
                      let next = index;
                      if (event.key === "ArrowRight") next = (index + 1) % DAYS.length;
                      else if (event.key === "ArrowLeft") next = (index - 1 + DAYS.length) % DAYS.length;
                      else if (event.key === "Home") next = 0;
                      else if (event.key === "End") next = DAYS.length - 1;
                      else return;
                      event.preventDefault(); setSelectedDay(DAYS[next].id); dayButtons.current[next]?.focus();
                    }}
                  >{day.short}</button>)}
                </div>
                <div id="day-slots" role="tabpanel" aria-labelledby={`day-tab-${selectedDay}`}>
                  <h3 className={styles.dayHeading}>{activeDay.name}</h3>
                  <div className={styles.mobileSlots}>{HOURS.map(hour => <div key={hour}>{slotCheckbox(selectedDay, activeDay.name, hour, true)}</div>)}</div>
                </div>
              </div>
              <div className={styles.tools}>
                <span className={styles.legend}><span aria-hidden="true" />Selected time</span>
                <div>
                  <button type="button" disabled={!ready || slots.length === 0} onClick={() => update([])}>Clear week</button>
                  <button type="button" disabled={!ready || previous === null} onClick={() => { if (previous) { update(previous); setPrevious(null); } }}><RotateCcw size={14} aria-hidden="true" />Undo</button>
                </div>
              </div>
            </section>

            <aside className={styles.summary} aria-labelledby="week-summary">
              <p className={styles.eyebrow}>Your week, at a glance</p>
              <h2 id="week-summary">Your free time</h2>
              {slots.length === 0 ? <p className={styles.empty}>A little time can lead to something great. Select a few hours to start your plan.</p> : <ul className={styles.daySummary}>{DAYS.map(day => {
                const ranges = dayRanges(slots, day.id);
                return ranges.length > 0 ? <li key={day.id}><strong>{day.name}</strong><span>{ranges.map(range => `${formatHour(range.start)}–${formatHour(range.end)}`).join(", ")}</span></li> : null;
              })}</ul>}
              {deviceStorage && <div className={styles.storage}>
                <label><input type="checkbox" checked={remember} disabled={!ready} onChange={event => savePreference(event.target.checked)} /><span>Remember this schedule on this device</span></label>
                <p>Optional. Anyone using this browser may see a saved plan. Uncheck this to remove the saved copy.</p>
                {termsHref && <p>Only the calendar schedule is saved on this device. <Link href={`${termsHref}#calendar-privacy`} className={styles.privacyLink}>Read about calendar privacy</Link>.</p>}
                <p className={styles.saveStatus} role="status">{notice || (remember ? "Saving on this device is on." : onDraftChange ? "This plan stays available while you use the demo. Reloading clears it." : "This plan is only kept while this page is open.")}</p>
                {error && <p className={styles.error} role="alert">{error}</p>}
              </div>}
              {programsHref && <p className={styles.empty}>{deviceStorage ? "Ready for your next step? Keep your weekly plan handy while exploring programs. Schedule matching isn’t automatic in this preview." : "Save your availability below to see schedule matches in program listings."}</p>}
              <Link href={programsHref ?? homeHref} className={styles.explore}>{programsHref ? "Explore programs" : "Explore categories"} <ArrowUpRight size={18} aria-hidden="true" /></Link>
            </aside>
          </div>
          <noscript><p className={styles.error}>Enable JavaScript to choose and save times. You can still <a href={homeHref}>browse categories</a>.</p></noscript>
        </main>
        <footer className={styles.footer}><span>Free to plan. No account needed.</span>{termsHref && <Link href={termsHref} className={styles.privacyLink}>Terms &amp; Privacy</Link>}<span>Tech Nova · ConnectPHL</span></footer>
      </div>
    </div>
  );
}
