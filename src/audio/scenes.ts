import { getWorld } from "@/config/worlds";
import { getGame } from "@/games/registry";
import type { Scene } from "./engine";

/** Which music and nature sounds belong to a screen. */
export function sceneFor(pathname: string, hour = new Date().getHours()): Scene {
  const [, section, id] = pathname.split("/");
  const night = hour >= 18 || hour < 5;

  if (section === "orangtua") return { music: null, ambience: null };
  if (section === "main") {
    // No nature sounds during play, to protect concentration.
    return { music: getWorld(getGame(id)?.worldId ?? "")?.music ?? "calm", ambience: null };
  }
  if (section === "dunia") {
    const world = getWorld(id);
    if (world) return { music: world.music, ambience: world.ambience };
  }
  return { music: "cheerful", ambience: night ? "crickets" : "birds", critters: !section };
}
