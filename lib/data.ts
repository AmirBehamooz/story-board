import { connectToDB } from "./db";
import type { Story } from "@/app/stories";

// Stories change rarely, so pages that list them are pre-built and refreshed
// in the background (see `revalidate` in each page). Votes are read live by the
// client through /api/users/[id]/votedStories.

function toStory(doc: Record<string, unknown>): Story {
  return {
    id: String(doc.id),
    name: String(doc.name),
    imageUrl: String(doc.imageUrl),
    description: String(doc.description),
  };
}

export async function getStories(): Promise<Story[]> {
  const { db } = await connectToDB();
  const docs = await db
    .collection("my-stories")
    .find({}, { projection: { _id: 0 } })
    .toArray();
  return docs.map(toStory);
}

export async function getStory(id: string): Promise<Story | null> {
  const { db } = await connectToDB();
  const doc = await db
    .collection("my-stories")
    .findOne({ id }, { projection: { _id: 0 } });
  return doc ? toStory(doc) : null;
}
