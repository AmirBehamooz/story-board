"use client";

import { useVotes } from "./VotesProvider";

export default function VoteButton({
  storyId,
  className = "",
}: {
  storyId: string;
  className?: string;
}) {
  const { votedIds, isVoted, isSaving, toggleVote } = useVotes();
  const loading = votedIds === null;
  const voted = isVoted(storyId);
  const saving = isSaving(storyId);

  if (loading) {
    return (
      <button
        disabled
        aria-busy="true"
        className={`p-2 px-6 border border-quaternary/40 rounded-sm text-white/50 cursor-wait inline-flex items-center justify-center gap-2 ${className}`}
      >
        <Spinner />
        Loading…
      </button>
    );
  }

  return (
    <button
      type="button"
      aria-pressed={voted}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleVote(storyId);
      }}
      className={`p-2 px-6 border border-quaternary rounded-sm inline-flex items-center justify-center gap-2 transition-colors active:scale-[0.98] ${
        voted
          ? "bg-quaternary text-primary"
          : "shadow-xl/20 shadow-quaternary hover:bg-quaternary/10"
      } ${className}`}
    >
      {saving && <Spinner />}
      {voted ? "Unvote Story" : "Vote Story"}
    </button>
  );
}

function Spinner() {
  return (
    <span
      aria-hidden
      className="inline-block w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin"
    />
  );
}
