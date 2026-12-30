/**
 * Plays the recorded files in public/audio through Web Audio, and speaks
 * instructions with the device voice (Web Speech).
 */
import { ambienceFile, animalFile, ANIMALS, KIKO, musicFile, SFX, type AmbienceName, type AnimalName, type KikoSound, type MusicName, type SfxName } from "./library";

export type Scene = {
  music: MusicName | null;
  ambience: AmbienceName | null;
  /** Occasional distant animal calls */
  critters?: boolean;
};

export type Volumes = { music: number; voice: number; sfx: number; ambience: number };

type Bus = "music" | "ambience" | "sfx";

let ctx: AudioContext | null = null;
let buses: Record<Bus, GainNode>;
let volumes: Volumes = { music: 0.35, voice: 1, sfx: 0.7, ambience: 0.6 };
let scene: Scene = { music: null, ambience: null };
let ducked = false;

// ---------- loading ----------

const buffers = new Map<string, Promise<AudioBuffer | null>>();
const ready = new Map<string, AudioBuffer>();
/** Long files are large once decoded, so only the most recent ones are kept. */
const recentBeds: string[] = [];
const MAX_BEDS = 3;

function load(url: string): Promise<AudioBuffer | null> {
  if (!ctx) return Promise.resolve(null);
  let pending = buffers.get(url);
  if (!pending) {
    const audio = ctx;
    pending = fetch(url)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.arrayBuffer();
      })
      .then((data) => audio.decodeAudioData(data))
      .then((buffer) => {
        ready.set(url, buffer);
        return buffer;
      })
      .catch((err) => {
        console.warn(`Audio could not be loaded: ${url}`, err);
        buffers.delete(url); // try again next time
        return null;
      });
    buffers.set(url, pending);
  }
  return pending;
}

function rememberBed(url: string) {
  const i = recentBeds.indexOf(url);
  if (i >= 0) recentBeds.splice(i, 1);
  recentBeds.push(url);
  while (recentBeds.length > MAX_BEDS) {
    const old = recentBeds.shift()!;
    buffers.delete(old);
    ready.delete(old);
  }
}

// ---------- setup ----------

/** Must be called from a user gesture (autoplay rules). */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    if (!window.AudioContext) return;
    ctx = new AudioContext();
    buses = { music: ctx.createGain(), ambience: ctx.createGain(), sfx: ctx.createGain() };
    for (const bus of Object.values(buses)) bus.connect(ctx.destination);
    applyVolumes();
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) {
        stopSpeaking();
        void ctx.suspend();
      } else void ctx.resume();
    });
    // Phones can interrupt audio (calls, lock screen); any later touch brings it back.
    document.addEventListener("pointerdown", () => {
      if (ctx && ctx.state !== "running" && !document.hidden) void ctx.resume();
    });
    for (const url of [...Object.values(SFX).flatMap((s) => s.files), ...Object.values(KIKO).flat()]) void load(url);
    applyScene();
  }
  if (ctx.state !== "running") void ctx.resume();
}

function applyVolumes() {
  if (!ctx) return;
  const t = ctx.currentTime;
  buses.music.gain.setTargetAtTime(volumes.music * (ducked ? 0.3 : 0.9), t, 0.15);
  buses.ambience.gain.setTargetAtTime(volumes.ambience * (ducked ? 0.4 : 1), t, 0.15);
  buses.sfx.gain.setTargetAtTime(volumes.sfx, t, 0.02);
}

export function setVolumes(v: Volumes) {
  volumes = { music: v.music, voice: v.voice, sfx: v.sfx, ambience: v.ambience };
  applyVolumes();
}

// ---------- one-shot sounds ----------

type Playing = { source: AudioBufferSourceNode; gain: GainNode };
const groups = new Map<string, Playing>();
const lastPlayed = new Map<string, number>();
const lastFile = new Map<string, string>();

/** A different variation than last time. */
function vary(key: string, list: readonly string[]) {
  const options = list.length > 1 ? list.filter((f) => f !== lastFile.get(key)) : list;
  const file = options[Math.floor(Math.random() * options.length)];
  lastFile.set(key, file);
  return file;
}

function fadeOut(p: Playing, seconds: number) {
  if (!ctx) return;
  const t = ctx.currentTime;
  p.gain.gain.cancelScheduledValues(t);
  p.gain.gain.setValueAtTime(p.gain.gain.value, t);
  p.gain.gain.linearRampToValueAtTime(0, t + seconds);
  p.source.stop(t + seconds + 0.02);
}

function shoot(url: string, opts: { group?: string; rate?: number; volume?: number; bus?: Bus } = {}) {
  const asked = performance.now();
  const start = (buffer: AudioBuffer | null) => {
    // A sound that arrives late would no longer match what is on screen.
    if (!ctx || !buffer || ctx.state === "closed" || performance.now() - asked > 1500) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = opts.rate ?? 1;
    gain.gain.value = opts.volume ?? 1;
    source.connect(gain).connect(buses[opts.bus ?? "sfx"]);
    if (opts.group) {
      const old = groups.get(opts.group);
      if (old) fadeOut(old, 0.08);
      const me = { source, gain };
      groups.set(opts.group, me);
      source.onended = () => groups.get(opts.group!) === me && groups.delete(opts.group!);
    }
    source.start();
  };
  const buffer = ready.get(url);
  if (buffer) start(buffer);
  else void load(url).then(start);
}

export function playSfx(name: SfxName) {
  if (!ctx) return;
  const def = SFX[name];
  const now = performance.now();
  if (now - (lastPlayed.get(name) ?? -Infinity) < def.gap) return;
  lastPlayed.set(name, now);
  const rate = def.jitter ? 1 + (Math.random() * 2 - 1) * def.jitter : 1;
  shoot(vary(name, def.files), { group: def.group, rate });
}

export function playKiko(kind: KikoSound) {
  if (ctx) shoot(vary(`kiko-${kind}`, KIKO[kind]), { group: "kiko" });
}

/** A real animal recording, for games about that animal. */
export function playAnimal(name: AnimalName) {
  if (ctx) shoot(animalFile(name), { group: "animal" });
}

// ---------- looping beds (music and ambience) ----------

type Channel = { url: string | null; playing: Playing | null };
const channels: Record<"music" | "ambience", Channel> = {
  music: { url: null, playing: null },
  ambience: { url: null, playing: null },
};

/** MP3 encoders pad the ends with silence; loop only the audible part. */
function audibleRange(buffer: AudioBuffer): [number, number] {
  const data = buffer.getChannelData(0);
  const limit = Math.min(data.length, Math.floor(buffer.sampleRate * 0.1));
  let start = 0;
  while (start < limit && Math.abs(data[start]) < 0.0005) start++;
  let end = data.length - 1;
  while (end > data.length - limit && Math.abs(data[end]) < 0.0005) end--;
  return [start / buffer.sampleRate, (end + 1) / buffer.sampleRate];
}

function setChannel(bus: "music" | "ambience", url: string | null) {
  const ch = channels[bus];
  if (!ctx || ch.url === url) return;
  ch.url = url;
  if (ch.playing) fadeOut(ch.playing, 1.2);
  ch.playing = null;
  if (!url) return;
  rememberBed(url);
  void load(url).then((buffer) => {
    // The child may have moved on while this was loading.
    if (!ctx || !buffer || ch.url !== url || ch.playing) return;
    const source = ctx.createBufferSource();
    const gain = ctx.createGain();
    source.buffer = buffer;
    source.loop = true;
    [source.loopStart, source.loopEnd] = audibleRange(buffer);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(1, ctx.currentTime + 2);
    source.connect(gain).connect(buses[bus]);
    source.start(0, source.loopStart);
    ch.playing = { source, gain };
  });
}

let critterTimer: ReturnType<typeof setTimeout> | undefined;

function scheduleCritter() {
  critterTimer = setTimeout(
    () => {
      if (ctx?.state === "running" && volumes.ambience > 0) shoot(vary("animal", ANIMALS), { bus: "ambience", group: "animal", volume: 0.45 });
      scheduleCritter();
    },
    18000 + Math.random() * 22000,
  );
}

function applyScene() {
  if (!ctx) return;
  setChannel("music", scene.music && musicFile(scene.music));
  setChannel("ambience", scene.ambience && ambienceFile(scene.ambience));
  if (scene.critters && critterTimer === undefined) scheduleCritter();
  if (!scene.critters) {
    clearTimeout(critterTimer);
    critterTimer = undefined;
    const animal = groups.get("animal");
    if (animal) {
      fadeOut(animal, 0.3);
      groups.delete("animal");
    }
  }
}

export function setScene(next: Scene) {
  scene = next;
  applyScene();
}

// ---------- voice ----------

export function hasIndonesianVoice(): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  return window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("id"));
}

let speechTimer: ReturnType<typeof setTimeout> | undefined;

function duck(on: boolean) {
  ducked = on;
  applyVolumes();
}

/** `delay` lets a sound effect finish its attack before the voice starts. */
export function speak(text: string, delay = 0) {
  if (typeof window === "undefined" || !window.speechSynthesis || volumes.voice <= 0 || !ctx) return;
  stopSpeaking();
  speechTimer = setTimeout(() => {
    const synth = window.speechSynthesis;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "id-ID";
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("id"));
    if (voice) u.voice = voice;
    u.rate = 0.9;
    u.pitch = 1.2;
    u.volume = volumes.voice;
    u.onstart = () => duck(true);
    u.onend = u.onerror = () => duck(false);
    synth.speak(u);
  }, delay);
}

export function stopSpeaking() {
  clearTimeout(speechTimer);
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  if (ducked) duck(false);
}

export const PRAISE = ["Hebat, Hanna!", "Pintar sekali!", "Bagus!", "Yeay, kamu bisa!", "Wah, keren!"];
export const ENCOURAGE = ["Coba lagi, ya.", "Hampir bisa!", "Ayo, pelan-pelan."];
export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
