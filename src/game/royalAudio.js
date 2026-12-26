/**
 * royalAudio.js
 * Lightweight procedural Web Audio synthesizer for royal simulator feedback
 * (gate chimes, keepsake harp chords, fountain shimmer, and soft footsteps).
 */

export function createRoyalAudio() {
  let ctx = null;
  let enabled = true;

  function ensureContext() {
    if (!enabled) return null;
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playTone(freq, duration = 0.25, type = 'sine', volume = 0.06, delay = 0) {
    const audio = ensureContext();
    if (!audio) return;

    const now = audio.currentTime + delay;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(audio.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playGateChime() {
    playTone(220, 0.35, 'triangle', 0.06, 0);
    playTone(329.63, 0.45, 'triangle', 0.05, 0.08);
    playTone(440, 0.55, 'sine', 0.04, 0.16);
  }

  function playKeepsakeChord() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, idx) => {
      playTone(f, 0.65, 'sine', 0.05, idx * 0.07);
    });
  }

  function playEmoteChord() {
    playTone(440, 0.35, 'sine', 0.04, 0);
    playTone(554.37, 0.4, 'sine', 0.04, 0.06);
  }

  function playStep() {
    playTone(115 + Math.random() * 20, 0.06, 'triangle', 0.02, 0);
  }

  function setEnabled(next) {
    enabled = Boolean(next);
    return enabled;
  }

  return {
    playGateChime,
    playKeepsakeChord,
    playEmoteChord,
    playStep,
    setEnabled,
    isEnabled: () => enabled
  };
}
