"use client";

import { useRouter } from "next/navigation";
import VoteButton from "@/app/VoteButton";

export default function StoryActions({ storyId }: { storyId: string }) {
  const router = useRouter();

  function goBack() {
    // Opened directly (no page of this site to go back to): go to the list instead.
    if (window.history.length > 1 && document.referrer.startsWith(window.location.origin)) {
      router.back();
    } else {
      router.push("/stories");
    }
  }

  return (
    <div className="flex gap-4 flex-wrap">
      <button
        type="button"
        onClick={goBack}
        className="p-2 px-6 border border-quaternary rounded-sm shadow-xl/20 shadow-quaternary hover:bg-quaternary/10 transition-colors"
      >
        ← Back
      </button>
      <VoteButton storyId={storyId} />
    </div>
  );
}
