import { notFound } from "next/navigation";
import Image from "next/image";
import StoryActions from "./StoryActions";
import { getStories, getStory } from "@/lib/data";

// Every story page is pre-built at deploy time and refreshed hourly.
export const revalidate = 3600;

export async function generateStaticParams() {
  const stories = await getStories();
  return stories.map((s) => ({ id: s.id }));
}

export default async function StoryDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const story = await getStory(id);

  if (!story) notFound();

  return (
    <section className="px-4 sm:px-8 py-6 flex flex-col gap-12">
      <h1 className="font-bold text-3xl md:text-5xl lg:text-6xl text-white">{story.name}</h1>

      <div className="grid gap-6 md:grid-cols-2">
        <figure className="relative w-full aspect-[16/9]">
          <Image
            src={"/" + story.imageUrl}
            alt={story.name}
            fill
            priority
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-contain"
          />
        </figure>
        <p className="text-xl md:self-center">{story.description}</p>
      </div>

      <StoryActions storyId={id} />
    </section>
  );
}
