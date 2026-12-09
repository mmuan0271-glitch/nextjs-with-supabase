"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useMainAppDemo } from "./main-app-demo";

type Bookmarks = {
  ids: string[];
  ready: boolean;
  storageAvailable: boolean;
  toggle: (id: string, title: string) => void;
  clear: () => void;
};
const BookmarkContext = createContext<Bookmarks>({
  ids: [], ready: false, storageAvailable: true, toggle: () => {}, clear: () => {},
});

export function useBookmarks() { return useContext(BookmarkContext); }

export function BookmarkProvider({ scope, children }: { scope: string; children: ReactNode }) {
  const demo = useMainAppDemo();
  const activeScope = scope === "demo:guest" && demo.signedIn ? "demo:signed-in" : scope;
  const key = `connectphl-saved-tab-v1:${activeScope}`;
  const initial = { key: "", ids: [] as string[], available: true };
  const [saved, setSaved] = useState(initial);
  const current = useRef(initial);
  const [announcement, setAnnouncement] = useState("");

  useEffect(() => {
    let ids: string[] = [];
    let available = true;
    try {
      const raw = sessionStorage.getItem(key);
      const values: unknown = raw && raw.length < 20000 ? JSON.parse(raw) : [];
      if (Array.isArray(values)) ids = [...new Set(values.filter((id): id is string => typeof id === "string" && id.length < 150))].slice(0, 100);
    } catch { available = false; }
    current.current = { key, ids, available };
    setSaved(current.current);
    setAnnouncement("");
  }, [key]);

  function toggle(id: string, title: string) {
    if (current.current.key !== key) return;
    const { ids, available } = current.current;
    const removing = ids.includes(id);
    if (!removing && ids.length >= 100) {
      setAnnouncement("You can save up to 100 programs. Remove one before saving another.");
      return;
    }
    const next = removing ? ids.filter(value => value !== id) : [...ids, id];
    let persisted = available;
    try { sessionStorage.setItem(key, JSON.stringify(next)); persisted = true; } catch { persisted = false; }
    current.current = { key, ids: next, available: persisted };
    setSaved(current.current);
    setAnnouncement(`${title} ${removing ? "removed from" : "added to"} Saved.${persisted ? "" : " Browser storage is unavailable."}`);
  }

  function clear() {
    try { sessionStorage.removeItem(key); } catch {}
    if (current.current.key !== key) return;
    current.current = { key, ids: [], available: current.current.available };
    setSaved(current.current);
  }

  return (
    <BookmarkContext.Provider value={{ ids: saved.key === key ? saved.ids : [], ready: saved.key === key, storageAvailable: saved.available, toggle, clear }}>
      {children}
      <p role="status" className="sr-only">{announcement}</p>
    </BookmarkContext.Provider>
  );
}

export function ProgramSave({ id, title, className, tourTarget, showSavedLink = false }: {
  id: string; title: string; className?: string; tourTarget?: boolean; showSavedLink?: boolean;
}) {
  const bookmarks = useBookmarks();
  const saved = bookmarks.ids.includes(id);
  return (
    <>
      <button type="button" data-tour={tourTarget ? "bookmark" : undefined}
        className={className ?? "inline-flex min-h-11 items-center gap-2 rounded-xl border border-[#9eb1b2] bg-white px-3 text-sm font-bold text-[#073b47] aria-pressed:bg-[#dcece7]"}
        aria-label={`${saved ? "Saved" : "Save"} ${title}`} aria-pressed={saved} disabled={!bookmarks.ready} onClick={() => bookmarks.toggle(id, title)}>
        <Bookmark size={18} aria-hidden="true" fill={saved ? "currentColor" : "none"} />{saved ? "Saved" : "Save"}
      </button>
      {showSavedLink && saved && <Link className="inline-flex min-h-11 items-center font-bold underline" href="/home#saved">View Saved</Link>}
    </>
  );
}
