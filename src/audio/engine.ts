/**
 * All sound is synthesised at runtime (Web Audio) or spoken by the device
 * (Web Speech), so the app ships no third-party audio assets.
 */
type MusicTheme = { root: number; tempo: number; seed: number };

let ctx: AudioContext | null = null;
let musicGain: GainNode;
let sfxGain: GainNode;
let volumes = { music: 0.35, voice: 1, sfx: 0.7 };

let theme: MusicTheme | null = null;
let timer: ReturnType<typeof setInterval> | null = null;
let nextBeatTime = 0;
let beat = 0;
let ducked = false;

const hz = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12);

/** Must be called from a user gesture (autoplay rules). */
export function unlockAudio() {
  if (typeof window === "undefined") return;
  if (!ctx) {
    const AC = window.AudioContext;
    if (!AC) return;
    ctx = new AC();
    musicGain = ctx.createGain();
    sfxGain = ctx.createGain();
    musicGain.connect(ctx.destination);
    sfxGain.connect(ctx.destination);
    applyVolumes();
    document.addEventListener("visibilitychange", () => {
      if (!ctx) return;
      if (document.hidden) {
        window.speechSynthesis?.cancel();
        void ctx.suspend();
      } else void ctx.resume();
    });
    if (theme) startScheduler();
  }
  if (ctx.state === "suspended") void ctx.resume();
}

function applyVolumes() {
  if (!ctx) return;
  musicGain.gain.setTargetAtTime(volumes.music * (ducked ? 0.25 : 0.6), ctx.currentTime, 0.15);
  sfxGain.gain.setTargetAtTime(volumes.sfx, ctx.currentTime, 0.02);
}

export function setVolumes(v: typeof volumes) {
  volumes = v;
  applyVolumes();
}

function tone(
  out: AudioNode,
  freq: number,
  at: number,
  dur: number,
  type: OscillatorType = "sine",
  peak = 0.3,
  glideTo?: number,
) {
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, at);
  if (glideTo) osc.frequency.exponentialRampToValueAtTime(glideTo, at + dur);
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(peak, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
  osc.connect(g).connect(out);
  osc.start(at);
  osc.stop(at + dur + 0.05);
}

export type Sfx = "tap" | "good" | "oops" | "win" | "pop" | "step";

export function playSfx(name: Sfx) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const n = (m: number, d: number, len = 0.18, type: OscillatorType = "sine", p = 0.35) =>
    tone(sfxGain, hz(m), t + d, len, type, p);
  switch (name) {
    case "tap":
      n(76, 0, 0.09, "triangle", 0.25);
      break;
    case "pop":
      tone(sfxGain, 300, t, 0.12, "sine", 0.35, 900);
      break;
    case "step":
      n(84, 0, 0.08, "sine", 0.12);
      break;
    case "good":
      n(72, 0);
      n(76, 0.09);
      n(79, 0.18, 0.3);
      break;
    case "oops":
      // soft and neutral: never a harsh "wrong" buzzer
      n(64, 0, 0.2, "sine", 0.18);
      n(62, 0.12, 0.25, "sine", 0.18);
      break;
    case "win":
      [72, 76, 79, 84, 79, 84].forEach((m, i) => n(m, i * 0.13, 0.35, "triangle", 0.28));
      break;
  }
}

// ---------- background music: a small generative music box per world ----------

const SCALE = [0, 2, 4, 7, 9]; // major pentatonic
const CHORDS = [0, -3, 5, 7]; // I vi IV V

function rand(n: number) {
  const x = Math.sin(n * 127.1) * 43758.5453;
  return x - Math.floor(x);
}

function scheduleBeat(t: MusicTheme, i: number, at: number) {
  const bar = Math.floor(i / 4);
  const chord = CHORDS[bar % CHORDS.length];
  if (i % 4 === 0) tone(musicGain, hz(t.root - 12 + chord), at, 1.6, "sine", 0.22);
  if (i % 2 === 0) tone(musicGain, hz(t.root + chord + 7), at, 0.6, "sine", 0.07);
  // The melody repeats every 8 bars so it feels like a tune.
  const r = rand(t.seed + (i % 32));
  if (r > 0.25) {
    const step = Math.floor(rand(t.seed * 3 + (i % 32)) * SCALE.length);
    tone(musicGain, hz(t.root + 12 + SCALE[step]), at, 0.45, "triangle", 0.11);
  }
}

function startScheduler() {
  if (!ctx || timer) return;
  nextBeatTime = ctx.currentTime + 0.1;
  beat = 0;
  timer = setInterval(() => {
    if (!ctx || !theme || ctx.state !== "running") return;
    if (nextBeatTime < ctx.currentTime) nextBeatTime = ctx.currentTime + 0.05;
    while (nextBeatTime < ctx.currentTime + 0.4) {
      if (volumes.music > 0) scheduleBeat(theme, beat, nextBeatTime);
      nextBeatTime += 60 / theme.tempo;
      beat++;
    }
  }, 120);
}

export function setMusicTheme(next: MusicTheme | null) {
  if (next?.seed === theme?.seed) return;
  theme = next;
  beat = 0;
  if (!next && timer) {
    clearInterval(timer);
    timer = null;
  } else if (next) startScheduler();
}

// ---------- voice ----------

export function hasIndonesianVoice(): boolean {
  if (typeof window === "undefined" || !window.speechSynthesis) return false;
  return window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith("id"));
}

export function speak(text: string) {
  if (typeof window === "undefined" || !window.speechSynthesis || volumes.voice <= 0 || !ctx) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "id-ID";
  const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("id"));
  if (voice) u.voice = voice;
  u.rate = 0.9;
  u.pitch = 1.3;
  u.volume = volumes.voice;
  const restore = () => {
    ducked = false;
    applyVolumes();
  };
  u.onstart = () => {
    ducked = true;
    applyVolumes();
  };
  u.onend = restore;
  u.onerror = restore;
  synth.speak(u);
}

export function stopSpeaking() {
  if (typeof window !== "undefined") window.speechSynthesis?.cancel();
}

export const PRAISE = ["Hebat, Hanna!", "Pintar sekali!", "Bagus!", "Yeay, kamu bisa!", "Wah, keren!"];
export const ENCOURAGE = ["Coba lagi, ya.", "Hampir bisa!", "Ayo, pelan-pelan."];
export const pick = <T,>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)];
