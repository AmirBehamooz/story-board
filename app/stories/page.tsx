import StoriesList from "./StoriesList";
import { getStories } from "@/lib/data";

// Pre-built page, refreshed in the background at most once an hour.
export const revalidate = 3600;

export default async function StoriesPage() {
  const stories = await getStories();

  return (
    <main className="px-4 sm:px-8 py-6 flex flex-col gap-12">
      <h1 className="font-bold text-3xl md:text-5xl lg:text-6xl text-white">Stories</h1>
      <StoriesList stories={stories} />
    </main>
  );
}
