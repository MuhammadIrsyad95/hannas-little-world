"use client";

import { GameShell } from "@/games/GameShell";
import { getGame } from "@/games/registry";

/** Looks the game up on the client, since components cannot cross the server boundary. */
export function GamePlayer({ gameId }: { gameId: string }) {
  return <GameShell key={gameId} game={getGame(gameId)!} />;
}
