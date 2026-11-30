// A short two-note chime for a new order, made in the browser (no sound file to download).
// Browsers only allow sound after the first tap or click on the page, so the player is unlocked on that first tap.
let context: AudioContext | null = null;

function player() {
  if (typeof window === "undefined" || typeof window.AudioContext === "undefined") return null;
  context ??= new window.AudioContext();
  return context;
}

// Call once when the admin page opens: the first tap anywhere unlocks sound for the rest of the visit.
export function unlockChime() {
  const unlock = () => { void player()?.resume().catch(() => undefined); };
  window.addEventListener("pointerdown", unlock, { once: true });
  window.addEventListener("keydown", unlock, { once: true });
  return () => { window.removeEventListener("pointerdown", unlock); window.removeEventListener("keydown", unlock); };
}

export function chime() {
  const audio = player();
  if (!audio || audio.state !== "running") return;
  const start = audio.currentTime;
  [880, 1320].forEach((pitch, index) => {
    const tone = audio.createOscillator();
    const volume = audio.createGain();
    const at = start + index * 0.16;
    tone.type = "sine";
    tone.frequency.value = pitch;
    volume.gain.setValueAtTime(0.0001, at);
    volume.gain.exponentialRampToValueAtTime(0.25, at + 0.02);
    volume.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
    tone.connect(volume).connect(audio.destination);
    tone.start(at);
    tone.stop(at + 0.5);
  });
}
