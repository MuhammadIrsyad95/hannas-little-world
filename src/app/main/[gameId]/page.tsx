import { notFound } from "next/navigation";
import { GamePlayer } from "@/components/GamePlayer";
import { GAMES, getGame } from "@/games/registry";

export const dynamicParams = false;
export const generateStaticParams = () => GAMES.map((g) => ({ gameId: g.id }));

export default async function Page({ params }: { params: Promise<{ gameId: string }> }) {
  const { gameId } = await params;
  if (!getGame(gameId)) notFound();
  return <GamePlayer gameId={gameId} />;
}
