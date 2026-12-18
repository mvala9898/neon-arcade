const MUTE_KEY = 'neon_arcade_muted';

let audioCtx = null;

function getContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) {
      audioCtx = new AudioCtx();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundMuted() {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setSoundMuted(muted) {
  try {
    localStorage.setItem(MUTE_KEY, String(Boolean(muted)));
  } catch {
    // Ignore storage errors
  }
}

function playTone(freq, duration, type = 'sine', volume = 0.08, delay = 0) {
  if (isSoundMuted()) return;
  const ctx = getContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);

  gain.gain.setValueAtTime(0.001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playSound(effect) {
  switch (effect) {
    case 'click':
      playTone(540, 0.06, 'triangle', 0.05);
      break;
    case 'eat':
      playTone(520, 0.07, 'square', 0.05, 0);
      playTone(780, 0.1, 'square', 0.05, 0.05);
      break;
    case 'bonus':
      playTone(660, 0.07, 'triangle', 0.07, 0);
      playTone(880, 0.07, 'triangle', 0.07, 0.06);
      playTone(1175, 0.14, 'triangle', 0.07, 0.12);
      break;
    case 'move':
      playTone(300, 0.04, 'sine', 0.04);
      break;
    case 'merge':
      playTone(440, 0.06, 'triangle', 0.06, 0);
      playTone(660, 0.09, 'triangle', 0.06, 0.04);
      break;
    case 'flip':
      playTone(460, 0.05, 'sine', 0.05);
      break;
    case 'match':
      playTone(587, 0.08, 'triangle', 0.06, 0);
      playTone(880, 0.12, 'triangle', 0.06, 0.07);
      break;
    case 'win':
      playTone(523, 0.1, 'triangle', 0.07, 0);
      playTone(659, 0.1, 'triangle', 0.07, 0.09);
      playTone(784, 0.1, 'triangle', 0.07, 0.18);
      playTone(1046, 0.24, 'triangle', 0.08, 0.27);
      break;
    case 'gameover':
      playTone(360, 0.12, 'sawtooth', 0.05, 0);
      playTone(270, 0.14, 'sawtooth', 0.05, 0.11);
      playTone(180, 0.25, 'sawtooth', 0.05, 0.24);
      break;
    default:
      break;
  }
}
