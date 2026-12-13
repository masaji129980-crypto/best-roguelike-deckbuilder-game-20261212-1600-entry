// Tiny WebAudio synth: card snaps, hits, coins and a low sea-hum. No audio files.
let ctx = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function tone(freq, dur, type = 'sine', gain = 0.12, slide = 0) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') ctx.resume();
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), ctx.currentTime + dur);
    amp.gain.setValueAtTime(gain, ctx.currentTime);
    amp.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + dur);
  } catch { /* sound is decoration; never break the game for it */ }
}

export function sfx(name) {
  switch (name) {
    case 'card': tone(520, 0.09, 'triangle', 0.08, 260); break;
    case 'hit': tone(160, 0.16, 'sawtooth', 0.13, -90); tone(90, 0.2, 'sine', 0.16, -40); break;
    case 'block': tone(300, 0.12, 'square', 0.05, 120); break;
    case 'burn': tone(700, 0.22, 'sawtooth', 0.05, -420); break;
    case 'coin': tone(990, 0.09, 'sine', 0.1); setTimeout(() => tone(1320, 0.14, 'sine', 0.1), 70); break;
    case 'heal': tone(523, 0.2, 'sine', 0.09); setTimeout(() => tone(784, 0.26, 'sine', 0.09), 110); break;
    case 'turn': tone(392, 0.12, 'triangle', 0.09); break;
    case 'win': [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.3, 'triangle', 0.11), i * 130)); break;
    case 'lose': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.34, 'triangle', 0.11), i * 160)); break;
    case 'click': tone(660, 0.06, 'triangle', 0.06); break;
    default: break;
  }
}
