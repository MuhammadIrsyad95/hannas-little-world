import { notFound } from "next/navigation";
import { getWorld, WORLDS } from "@/config/worlds";
import { WorldView } from "@/components/WorldView";

export const dynamicParams = false;
export const generateStaticParams = () => WORLDS.map((w) => ({ worldId: w.id }));

export default async function Page({ params }: { params: Promise<{ worldId: string }> }) {
  const { worldId } = await params;
  if (!getWorld(worldId)) notFound();
  return <WorldView worldId={worldId} />;
}
