/** Small synth for the page: a slow chord loop plus hover and click blips. No audio files. */
const CHORDS = [
  [174.6, 220, 261.6, 329.6],
  [164.8, 196, 246.9, 293.7],
  [146.8, 174.6, 220, 261.6],
  [196, 246.9, 293.7, 349.2],
];
const BEAT = 0.42;

let ctx: AudioContext | undefined;
let out: GainNode;
let timer = 0;
let beat = 0;
let nextAt = 0;
let on = false;

function tone(freq: number, at: number, length: number, gain: number, type: OscillatorType = "triangle") {
  const osc = ctx!.createOscillator();
  const env = ctx!.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  env.gain.setValueAtTime(0, at);
  env.gain.linearRampToValueAtTime(gain, at + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(env).connect(out);
  osc.start(at);
  osc.stop(at + length);
}

function schedule() {
  while (nextAt < ctx!.currentTime + 0.6) {
    const chord = CHORDS[Math.floor(beat / 8) % CHORDS.length];
    const step = beat % 8;
    if (step === 0) chord.forEach((f) => tone(f, nextAt, BEAT * 7, 0.05));
    if (step === 0 || step === 5) tone(chord[0] / 2, nextAt, BEAT * 2, 0.16, "sine");
    if (step % 2 || step === 4) tone(chord[(step * 3 + Math.floor(beat / 8)) % 4] * 2, nextAt, BEAT * 1.6, 0.035);
    nextAt += step % 2 ? BEAT * 0.88 : BEAT * 1.12;
    beat++;
  }
}

export const isPlaying = () => on;

export function setSound(value: boolean) {
  on = value;
  if (!ctx) {
    if (!value) return;
    ctx = new AudioContext();
    out = ctx.createGain();
    const soft = ctx.createBiquadFilter();
    soft.frequency.value = 1500;
    out.connect(soft).connect(ctx.destination);
  }
  window.clearInterval(timer);
  out.gain.setTargetAtTime(value ? 0.9 : 0, ctx.currentTime, 0.08);
  if (!value) return;
  void ctx.resume();
  nextAt = ctx.currentTime + 0.1;
  schedule();
  timer = window.setInterval(schedule, 250);
}

export function blip(kind: "hover" | "click") {
  if (on) tone(kind === "hover" ? 520 : 340, ctx!.currentTime, kind === "hover" ? 0.07 : 0.14, 0.12, "sine");
}
