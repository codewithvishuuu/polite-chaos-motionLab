export type SoundName = "tick" | "whoosh" | "pop" | "chime";

let context: AudioContext | null = null;

export function playSound(name: SoundName, enabled: boolean, combo = 1) {
  if (!enabled || typeof window === "undefined") return;
  try {
    context ??= new AudioContext();
    const audio = context;
    if (audio.state !== "running") void audio.resume().catch(() => undefined);
    const start = audio.currentTime;
    const tone = (frequency: number, duration: number, offset = 0, volume = 0.035) => {
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(frequency, start + offset);
      oscillator.frequency.exponentialRampToValueAtTime(frequency * 0.72, start + offset + duration);
      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.exponentialRampToValueAtTime(Math.min(volume, 0.08), start + offset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + duration);
      oscillator.connect(gain).connect(audio.destination);
      oscillator.start(start + offset);
      oscillator.stop(start + offset + duration + 0.02);
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect(); };
    };
    if (name === "tick") tone(330, 0.06, 0, 0.018);
    if (name === "pop") tone(300 + Math.min(combo, 4) * 75, 0.15, 0, 0.04);
    if (name === "chime") { tone(523, 0.38, 0, 0.034); tone(659, 0.45, 0.11, 0.028); }
    if (name === "whoosh") {
      const buffer = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.42), audio.sampleRate);
      const channel = buffer.getChannelData(0);
      for (let i = 0; i < channel.length; i++) channel[i] = Math.random() * 2 - 1;
      const source = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const gain = audio.createGain();
      source.buffer = buffer;
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(350, start);
      filter.frequency.exponentialRampToValueAtTime(1600, start + 0.3);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.035, start + 0.18);
      gain.gain.linearRampToValueAtTime(0.0001, start + 0.42);
      source.connect(filter).connect(gain).connect(audio.destination);
      source.start(start);
      source.stop(start + 0.42);
      source.onended = () => { source.disconnect(); filter.disconnect(); gain.disconnect(); };
    }
  } catch {
    // Browser audio can be unavailable or blocked; visuals still work.
  }
}
