"use client";

import Image from "next/image";
import Link from "next/link";
import { Story } from "../stories";
import VoteButton from "../VoteButton";
import { useVotes } from "../VotesProvider";

export default function StoriesList({
  stories,
  onlyVoted = false,
}: {
  stories: Story[];
  /** Voted Stories page: show only the stories the user has voted for. */
  onlyVoted?: boolean;
}) {
  const { votedIds, isVoted, error } = useVotes();

  if (onlyVoted && votedIds === null) {
    return <CardsSkeleton count={3} />;
  }

  const shown = onlyVoted ? stories.filter((s) => isVoted(s.id)) : stories;

  return (
    <>
      {error && (
        <p role="alert" className="rounded-sm border border-red-400/40 bg-red-500/10 px-4 py-3 text-red-200">
          {error}
        </p>
      )}

      {onlyVoted && shown.length === 0 ? (
        <div className="flex flex-col items-start gap-4">
          <p className="text-white/60 text-lg">You have not voted for any story yet.</p>
          <Link
            href="/stories"
            className="px-6 py-2 bg-quaternary text-primary font-bold rounded-full hover:bg-quaternary/90 transition-colors"
          >
            Browse stories
          </Link>
        </div>
      ) : (
        <section className="grid gap-y-16 gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((story, i) => (
            <article key={story.id} className="flex gap-4 flex-col">
              <Link href={"/stories/" + story.id} className="flex gap-4 flex-col group">
                <figure className="relative w-full aspect-[16/9]">
                  <Image
                    src={"/" + story.imageUrl}
                    alt={story.name}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    priority={i < 3}
                    className="object-contain"
                  />
                </figure>
                <h2 className="text-xl font-bold group-hover:text-quaternary transition-colors">
                  {story.name}
                </h2>
              </Link>
              <VoteButton storyId={story.id} className="w-full" />
            </article>
          ))}
        </section>
      )}
    </>
  );
}

export function CardsSkeleton({ count }: { count: number }) {
  return (
    <section className="grid gap-y-16 gap-x-10 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4 flex-col animate-pulse">
          <div className="w-full aspect-[16/9] bg-secondary rounded-sm" />
          <div className="h-6 w-3/4 bg-secondary rounded-sm" />
          <div className="h-10 w-full bg-secondary rounded-sm" />
        </div>
      ))}
    </section>
  );
}
