/**
 * Efek suara ringan berbasis WebAudio API (tanpa file audio eksternal).
 * Menghormati pilihan bisukan (mute) dari pengguna.
 */

let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playTone(
  type: 'success' | 'record' | 'hint' | 'error' | 'badge',
  muted: boolean
): void {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  const playNote = (freq: number, start: number, duration: number, gainPeak = 0.08) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + duration);
  };

  if (type === 'record') {
    playNote(523.25, now, 0.12, 0.07);
    playNote(659.25, now + 0.08, 0.16, 0.07);
  } else if (type === 'success') {
    playNote(523.25, now, 0.12, 0.08);
    playNote(659.25, now + 0.09, 0.12, 0.08);
    playNote(783.99, now + 0.18, 0.22, 0.08);
  } else if (type === 'badge') {
    playNote(587.33, now, 0.12, 0.08);
    playNote(739.99, now + 0.1, 0.12, 0.08);
    playNote(880.0, now + 0.2, 0.28, 0.09);
  } else if (type === 'hint') {
    playNote(440, now, 0.14, 0.06);
  } else if (type === 'error') {
    playNote(280, now, 0.14, 0.06);
    playNote(240, now + 0.11, 0.18, 0.06);
  }
}
