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

let ambNodes: { osc: OscillatorNode[]; gain: GainNode } | null = null;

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
  /** Alternating footstep ticks by surface (P31): wood / metal / concrete. */
  step(enabled: boolean, alt: boolean, surface: "wood" | "metal" | "concrete" = "concrete") {
    if (!enabled) return;
    if (surface === "wood") tone(alt ? 150 : 120, alt ? 90 : 70, 0.06, "triangle");
    else if (surface === "metal") tone(alt ? 340 : 290, alt ? 260 : 220, 0.04, "square");
    else tone(alt ? 210 : 170, alt ? 130 : 100, 0.05, "triangle");
  },
  /** Shift ambient pad roots night→dawn as the hero pin progresses (P31). */
  setPadShift(p: number) {
    if (!ambNodes) return;
    const a = ac();
    if (!a) return;
    const f = 1 + Math.min(1, Math.max(0, p)) * 0.5;
    ambNodes.osc[0].frequency.setTargetAtTime(110 * f, a.currentTime, 0.4);
    ambNodes.osc[1].frequency.setTargetAtTime(164.81 * f, a.currentTime, 0.4);
  },
  /** CRT power-on zap for the dialog (P12). */
  crt(enabled: boolean) {
    if (!enabled) return;
    tone(120, 1400, 0.16, "square");
    tone(900, 1500, 0.1, "triangle", 0.08);
  },
  /** Quest toggle: rising two-note on complete, falling blip on undo. */
  quest(enabled: boolean, completed: boolean) {
    if (!enabled) return;
    if (completed) {
      tone(660, 660, 0.08);
      tone(990, 990, 0.12, "square", 0.08);
    } else {
      tone(520, 330, 0.12, "triangle");
    }
  },
  /** Ambient synth pad (P21): two detuned triangles + slow breathing LFO. Idempotent. */
  startAmbient(enabled: boolean) {
    if (!enabled || ambNodes) return;
    const a = ac();
    if (!a) return;
    const gain = a.createGain();
    gain.gain.value = 0;
    gain.gain.linearRampToValueAtTime(0.035, a.currentTime + 1.2);
    const o1 = a.createOscillator(); o1.type = "triangle"; o1.frequency.value = 110;
    const o2 = a.createOscillator(); o2.type = "triangle"; o2.frequency.value = 164.81;
    const lfo = a.createOscillator(); lfo.frequency.value = 0.11;
    const lfoGain = a.createGain(); lfoGain.gain.value = 0.012;
    lfo.connect(lfoGain).connect(gain.gain);
    o1.connect(gain); o2.connect(gain);
    gain.connect(a.destination);
    o1.start(); o2.start(); lfo.start();
    ambNodes = { osc: [o1, o2, lfo], gain };
  },
  stopAmbient() {
    if (!ambNodes) return;
    const { osc, gain } = ambNodes;
    ambNodes = null;
    try {
      gain.gain.linearRampToValueAtTime(0, (ac()?.currentTime ?? 0) + 0.4);
      window.setTimeout(() => osc.forEach((o) => { try { o.stop(); } catch { /* noop */ } }), 500);
    } catch { /* noop */ }
  },
  /** Power-up rise (P37): quick square-wave arpeggio up. */
  powerup(enabled: boolean) {
    if (!enabled) return;
    [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.1, "square", i * 0.06));
  },
  /** Coin/spark ding (P37): bright two-tone. */
  ding(enabled: boolean) {
    if (!enabled) return;
    tone(988, 988, 0.07, "sine");
    tone(1319, 1319, 0.16, "sine", 0.07);
  },
  /** Coin/spark ding alias with a brighter top ping (P39). */
  coin(enabled: boolean) {
    if (!enabled) return;
    tone(988, 988, 0.07, "sine");
    tone(1319, 1319, 0.18, "sine", 0.07);
    tone(2637, 2637, 0.3, "sine", 0.14);
  },
  /** Brick-break noise burst (P39). */
  brickBreak(enabled: boolean) {
    if (!enabled) return;
    const a = ac();
    if (!a) return;
    const len = Math.floor(a.sampleRate * 0.16);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    src.buffer = buf;
    const gain = a.createGain();
    gain.gain.value = 0.12;
    const filt = a.createBiquadFilter();
    filt.type = "bandpass";
    filt.frequency.value = 900;
    src.connect(filt).connect(gain).connect(a.destination);
    src.start();
  },
  /** Star pickup jingle (P39): glitter arpeggio. */
  starJingle(enabled: boolean) {
    if (!enabled) return;
    [1319, 1568, 2093, 1568, 2093, 2637].forEach((f, i) => tone(f, f, 0.12, "sine", i * 0.07));
  },
  /** Flagpole slide + original fanfare (P39): whistle down, then arpeggio + chord. */
  flagpole(enabled: boolean) {
    if (!enabled) return;
    tone(1600, 420, 0.5, "sine");
    [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.16, "square", 0.52 + i * 0.09));
    [523, 659, 784, 1046].forEach((f) => tone(f, f, 0.45, "triangle", 0.95));
  },
  /** All-quests-complete fanfare arpeggio. */
  fanfare(enabled: boolean) {
    if (!enabled) return;
    [523, 659, 784, 1046].forEach((f, i) => tone(f, f, 0.16, "square", i * 0.09));
    // final chord tail
    [523, 659, 784, 1046].forEach((f) => tone(f, f, 0.4, "triangle", 0.42));
  },
};
