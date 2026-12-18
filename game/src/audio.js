// Synthesised sound: no audio files, just WebAudio oscillators.
let ctx = null, muted = false;
export function toggleMute() { muted = !muted; return muted; }
function tone(freq, dur = 0.14, type = 'sine', gain = 0.12, when = 0) {
  if (muted) return;
  try {
    ctx ??= new (window.AudioContext || window.webkitAudioContext)();
    const t = ctx.currentTime + when;
    const osc = ctx.createOscillator(), g = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g).connect(ctx.destination);
    osc.start(t); osc.stop(t + dur + 0.02);
  } catch { /* sound is decoration; never break the game for it */ }
}
export const sfx = {
  play: () => { tone(392, .12, 'triangle'); tone(587, .16, 'triangle', .1, .07); },
  attack: () => { tone(160, .18, 'sawtooth', .1); tone(90, .22, 'square', .07, .04); },
  hurt: () => tone(220, .16, 'square', .09),
  power: () => { tone(523, .14, 'sine'); tone(784, .2, 'sine', .1, .09); },
  turn: () => tone(330, .1, 'triangle', .08),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .3, 'triangle', .13, i * .13)),
  lose: () => [392, 330, 262, 196].forEach((f, i) => tone(f, .34, 'sine', .12, i * .16)),
};
