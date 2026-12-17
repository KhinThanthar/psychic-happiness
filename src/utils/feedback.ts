import type { ThemeConfig } from "../types/theme";
let audio: AudioContext | undefined;
export function feedback(theme: ThemeConfig) {
  try {
    if (theme.haptic) navigator.vibrate?.(18);
    if (!theme.sound || !window.AudioContext) return;
    audio ??= new AudioContext();
    void audio.resume().catch(() => {});
    const tone = audio.createOscillator(),
      volume = audio.createGain(),
      t = audio.currentTime;
    tone.frequency.setValueAtTime(540, t);
    tone.frequency.exponentialRampToValueAtTime(170, t + 0.12);
    volume.gain.setValueAtTime(0.045, t);
    volume.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
    tone.connect(volume).connect(audio.destination);
    tone.start(t);
    tone.stop(t + 0.17);
  } catch {
    /* Optional device feedback must never block a turn. */
  }
}
