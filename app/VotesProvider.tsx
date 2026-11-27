"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

// One shared copy of the votes for the whole app. It lives in the root layout,
// so it survives page changes and the browser Back button: every page reads the
// same state instead of an old snapshot from the router cache.

const USER_ID = "666";
const API = `/api/users/${USER_ID}/votedStories`;

type VotesContextValue = {
  /** null until the first load finishes */
  votedIds: Set<string> | null;
  isVoted: (id: string) => boolean;
  isSaving: (id: string) => boolean;
  toggleVote: (id: string) => void;
  error: string | null;
};

const VotesContext = createContext<VotesContextValue | null>(null);

async function fetchVotedIds(): Promise<Set<string>> {
  const res = await fetch(API, { cache: "no-store" });
  if (!res.ok) throw new Error("load failed");
  const stories: { id: string }[] = await res.json();
  return new Set(stories.map((s) => String(s.id)));
}

export default function VotesProvider({ children }: { children: React.ReactNode }) {
  const [votedIds, setVotedIdsState] = useState<Set<string> | null>(null);
  // Mirror of votedIds that event handlers can read synchronously.
  const votedRef = useRef<Set<string> | null>(null);
  const setVotedIds = useCallback((next: Set<string>) => {
    votedRef.current = next;
    setVotedIdsState(next);
  }, []);
  const [saving, setSaving] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  // Latest wanted state per story, so fast double clicks end in the right state.
  const wanted = useRef(new Map<string, boolean>());
  const inFlight = useRef(new Set<string>());

  const load = useCallback(async () => {
    if (inFlight.current.size > 0) return; // don't overwrite a save in progress
    try {
      setVotedIds(await fetchVotedIds());
      setError(null);
    } catch {
      setError("Could not load your votes. Please refresh the page.");
      if (!votedRef.current) setVotedIds(new Set());
    }
  }, [setVotedIds]);

  useEffect(() => {
    load();
    // Refresh when the tab comes back into view or the page is restored from
    // the browser's back/forward cache.
    const onVisible = () => document.visibilityState === "visible" && load();
    const onPageShow = (e: PageTransitionEvent) => e.persisted && load();
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [load]);

  const save = useCallback(async (id: string) => {
    if (inFlight.current.has(id)) return; // the running save will pick up the latest wish
    inFlight.current.add(id);
    setSaving((s) => new Set(s).add(id));
    try {
      for (;;) {
        const vote = wanted.current.get(id)!;
        const res = await fetch(API, {
          method: vote ? "POST" : "DELETE",
          body: JSON.stringify({ storyId: id }),
          headers: { "Content-Type": "application/json" },
        });
        if (!res.ok) throw new Error("save failed");
        if (wanted.current.get(id) === vote) {
          wanted.current.delete(id);
          break;
        }
      }
      setError(null);
    } catch {
      // Undo the optimistic change by reloading the real state from the server.
      wanted.current.delete(id);
      setError("Your vote could not be saved. Please try again.");
      try {
        setVotedIds(await fetchVotedIds());
      } catch {}
    } finally {
      inFlight.current.delete(id);
      setSaving((s) => {
        const n = new Set(s);
        n.delete(id);
        return n;
      });
    }
  }, [setVotedIds]);

  const toggleVote = useCallback(
    (id: string) => {
      const next = new Set(votedRef.current ?? []);
      const vote = !next.has(id);
      if (vote) next.add(id);
      else next.delete(id);
      wanted.current.set(id, vote);
      setVotedIds(next);
      save(id);
    },
    [save, setVotedIds]
  );

  const value = useMemo<VotesContextValue>(
    () => ({
      votedIds,
      isVoted: (id) => !!votedIds?.has(id),
      isSaving: (id) => saving.has(id),
      toggleVote,
      error,
    }),
    [votedIds, saving, toggleVote, error]
  );

  return <VotesContext.Provider value={value}>{children}</VotesContext.Provider>;
}

export function useVotes() {
  const ctx = useContext(VotesContext);
  if (!ctx) throw new Error("useVotes must be used inside VotesProvider");
  return ctx;
}
