import { existsSync, readdirSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { WORLDS } from "../config/worlds";
import { ALL_FILES, ambienceFile, musicFile } from "./library";

describe("audio files", () => {
  it("has every listed file, non-empty", () => {
    for (const url of ALL_FILES) {
      const path = `public${url}`;
      expect(existsSync(path), url).toBe(true);
      expect(statSync(path).size, url).toBeGreaterThan(1000);
    }
  });

  it("has no unused files", () => {
    const onDisk = readdirSync("public/audio", { recursive: true, encoding: "utf8" })
      .filter((f) => f.endsWith(".mp3"))
      .map((f) => `/audio/${f.replaceAll("\\", "/")}`);
    expect(onDisk.sort()).toEqual([...ALL_FILES].sort());
  });

  it("gives every world existing music and ambience", () => {
    for (const w of WORLDS) {
      expect(ALL_FILES).toContain(musicFile(w.music));
      expect(ALL_FILES).toContain(ambienceFile(w.ambience));
    }
  });
});
