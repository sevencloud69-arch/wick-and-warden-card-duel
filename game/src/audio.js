// audio.js — small original WebAudio sounds: card snaps, lamp chimes, the foghorn.
// No audio files, no network; everything is synthesised on the spot.

let ctx = null;
let muted = false;

export const toggleMute = () => (muted = !muted);
export const isMuted = () => muted;

function tone(freq, dur, type = 'sine', gain = 0.12, when = 0, slideTo = null) {
  if (muted) return;
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const amp = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    amp.gain.setValueAtTime(gain, t);
    amp.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(amp).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}

export const sfx = {
  play: () => { tone(520, 0.09, 'triangle', 0.14); tone(880, 0.12, 'sine', 0.1, 0.05); },
  litPlay: () => { tone(660, 0.1, 'triangle', 0.15); tone(990, 0.16, 'sine', 0.13, 0.06); tone(1320, 0.2, 'sine', 0.1, 0.13); },
  hurt: () => tone(160, 0.22, 'sawtooth', 0.1, 0, 80),
  ward: () => tone(340, 0.18, 'sine', 0.12, 0, 510),
  turn: () => tone(392, 0.14, 'sine', 0.09),
  combo: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.09)),
  win: () => [392, 523, 659, 784, 1046].forEach((f, i) => tone(f, 0.4, 'triangle', 0.13, i * 0.13)),
  loss: () => { tone(98, 1.1, 'sine', 0.16, 0, 65); tone(147, 1.1, 'sine', 0.08, 0.05, 98); },
  pick: () => tone(740, 0.12, 'triangle', 0.12),
};
