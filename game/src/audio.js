// Sound, synthesized with WebAudio: no audio files, no network, nothing to load.
// A soft click when Milo sets off, a chime when something opens, and a warm chord
// when the lamp is lit. Everything is guarded: a browser with no audio just stays quiet.

export function createAudio() {
  let context = null;

  function ensure() {
    if (context === null) {
      try {
        const AudioContext = window.AudioContext ?? window.webkitAudioContext;
        if (!AudioContext) return null;
        context = new AudioContext();
      } catch {
        return null;
      }
    }
    if (context.state === 'suspended') context.resume().catch(() => {});
    return context;
  }

  function tone(freq, start, length, type, gainValue) {
    const ctx = ensure();
    if (ctx === null) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, ctx.currentTime + start);
      gain.gain.linearRampToValueAtTime(gainValue, ctx.currentTime + start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + start + length);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + start);
      osc.stop(ctx.currentTime + start + length + 0.05);
    } catch {
      // Sound is garnish: a failure here never stops the game.
    }
  }

  return {
    /** A soft wooden click as Milo sets off walking. */
    click() {
      tone(520, 0, 0.12, 'triangle', 0.08);
    },
    /** A bright chime when a lock turns or the telescope finds the ship. */
    chime() {
      tone(880, 0, 0.25, 'sine', 0.1);
      tone(1318, 0.08, 0.3, 'sine', 0.08);
    },
    /** A warm rising chord when the lamp is lit. */
    fanfare() {
      tone(523, 0, 0.5, 'sine', 0.1);
      tone(659, 0.1, 0.5, 'sine', 0.1);
      tone(784, 0.2, 0.7, 'sine', 0.12);
      tone(1046, 0.3, 0.9, 'sine', 0.1);
    },
  };
}
