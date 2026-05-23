import { useRef } from 'react';

export function useChirp() {
  const ctxRef = useRef(null);

  function getCtx() {
    if (!ctxRef.current) ctxRef.current = new (window.AudioContext || window.webkitAudioContext)();
    return ctxRef.current;
  }

  function playNote(freq, start, duration, ctx) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.4, start + duration * 0.3);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.9, start + duration);
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.15, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
    osc.start(start);
    osc.stop(start + duration);
  }

  const patterns = {
    happy:   [[1800,0,0.12],[2200,0.13,0.10],[1900,0.24,0.14],[2400,0.39,0.10]],
    sad:     [[900,0,0.18],[800,0.20,0.22]],
    excited: [[2000,0,0.08],[2500,0.09,0.07],[2200,0.17,0.07],[2800,0.25,0.08],[2100,0.34,0.09]],
    bored:   [[1000,0,0.25],[950,0.28,0.25]],
    tired:   [[700,0,0.30],[650,0.35,0.35]],
    poke:    [[2100,0,0.09],[2600,0.10,0.09],[2100,0.20,0.12]],
    reply:   [[1600,0,0.10],[2000,0.11,0.09],[1800,0.21,0.11]],
  };

  function chirp(type = 'reply') {
    try {
      const ctx = getCtx();
      const now = ctx.currentTime;
      const pat = patterns[type] || patterns.reply;
      pat.forEach(([f, t, d]) => playNote(f, now + t, d, ctx));
    } catch (e) {}
  }

  return chirp;
}
