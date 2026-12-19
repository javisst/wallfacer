export type SoundCue = 'blocked' | 'turn' | 'win';

type ToneSettings = {
  frequency: number;
  endFrequency: number;
  duration: number;
  type: OscillatorType;
};

const TONES: Record<SoundCue, ToneSettings> = {
  blocked: { frequency: 110, endFrequency: 55, duration: 0.16, type: 'square' },
  turn: { frequency: 440, endFrequency: 660, duration: 0.08, type: 'sine' },
  win: { frequency: 440, endFrequency: 880, duration: 0.25, type: 'triangle' },
};

let audioContext: AudioContext | null = null;

export function playSound(cue: SoundCue): void {
  try {
    const AudioContextConstructor = window.AudioContext;
    if (!AudioContextConstructor) return;
    audioContext ??= new AudioContextConstructor();
    if (audioContext.state === 'suspended') void audioContext.resume();

    const settings = TONES[cue];
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = settings.type;
    oscillator.frequency.setValueAtTime(settings.frequency, now);
    oscillator.frequency.exponentialRampToValueAtTime(settings.endFrequency, now + settings.duration);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.08, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + settings.duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + settings.duration);
    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  } catch {
    // Sound is optional; visual feedback remains available.
  }
}
