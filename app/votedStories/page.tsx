import StoriesList from "../stories/StoriesList";
import { getStories } from "@/lib/data";

// The page itself is pre-built; which stories are voted comes from the shared
// vote state in the browser, so it is always current (also after Back).
export const revalidate = 3600;

export default async function VotedStoriesPage() {
  const stories = await getStories();

  return (
    <main className="px-4 sm:px-8 py-6 flex flex-col gap-12">
      <h1 className="font-bold text-3xl md:text-5xl lg:text-6xl text-white">Voted Stories</h1>
      <StoriesList stories={stories} onlyVoted />
    </main>
  );
}
