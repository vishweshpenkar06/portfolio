/** Web-Audio generated beeps — off until the user enables sound (spec §9). */

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(freqA: number, freqB: number, dur = 0.09, type: OscillatorType = "square", delay = 0) {
  const a = ac();
  if (!a) return;
  const t0 = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqA, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqB), t0 + dur);
  gain.gain.setValueAtTime(0.06, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.02);
}

export const sfx = {
  spark(enabled: boolean) {
    if (!enabled) return;
    tone(880, 880, 0.07);
    tone(1320, 1320, 0.09, "square", 0.07);
  },
  jump(enabled: boolean) {
    if (!enabled) return;
    tone(300, 640, 0.14);
  },
  open(enabled: boolean) {
    if (!enabled) return;
    tone(520, 780, 0.1, "triangle");
  },
  land(enabled: boolean) {
    if (!enabled) return;
    tone(180, 90, 0.08, "triangle");
  },
};
