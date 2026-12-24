// Procedural Web Audio API synthesizer for glass/marimba puzzle SFX and 5 selectable music tracks

import { MusicTrackId } from './types';

class GameAudio {
  private ctx: AudioContext | null = null;
  private soundEnabled = true;
  private musicEnabled = true;
  private musicTrack: MusicTrackId = 'musicbox';
  private musicVolume = 0.65;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
    if (this.musicEnabled && this.soundEnabled) {
      this.startMusic();
    }
  }

  public setSoundEnabled(enabled: boolean): void {
    this.soundEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    } else if (this.musicEnabled) {
      this.startMusic();
    }
  }

  public setMusicEnabled(enabled: boolean): void {
    this.musicEnabled = enabled;
    if (enabled && this.soundEnabled) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  public setMusicTrack(track: MusicTrackId, preview = false): void {
    if (this.musicTrack !== track) {
      this.musicTrack = track;
      this.musicStep = 0;
      if (this.musicTimer !== null) {
        this.stopMusic();
        this.startMusic();
      }
    }
    if (preview) {
      this.unlock();
      this.musicEnabled = true;
      this.playMusicBeat();
    }
  }

  public setMusicVolume(volume: number): void {
    this.musicVolume = Math.max(0, Math.min(1, volume));
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.14,
    delay = 0,
    freqEnd?: number,
    bypassSoundCheck = false
  ): void {
    if (!bypassSoundCheck && !this.soundEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(Math.max(0.0002, volume), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.03);
  }

  private playMusicNote(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    relVol = 0.04,
    delay = 0
  ): void {
    const vol = relVol * this.musicVolume;
    if (vol <= 0.0005) return;
    this.playTone(freq, duration, type, vol, delay, undefined, true);
  }

  public playSelect(): void {
    this.playTone(540, 0.11, 'sine', 0.13, 0, 760);
    this.playTone(1080, 0.07, 'triangle', 0.04, 0.01);
  }

  public playDeselect(): void {
    this.playTone(460, 0.09, 'sine', 0.08, 0, 320);
  }

  public playDrop(stackHeight: number): void {
    const base = 390 + stackHeight * 75;
    this.playTone(base, 0.12, 'triangle', 0.16, 0, base * 0.72);
    this.playTone(base * 1.9, 0.09, 'sine', 0.07, 0.015, base * 1.5);
  }

  public playInvalid(): void {
    this.playTone(165, 0.14, 'triangle', 0.16, 0, 105);
    this.playTone(125, 0.12, 'sine', 0.12, 0.06, 95);
  }

  public playUndo(): void {
    this.playTone(520, 0.1, 'sine', 0.1, 0, 350);
    this.playTone(390, 0.12, 'triangle', 0.07, 0.04, 280);
  }

  public playTubeComplete(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'sine', 0.14, i * 0.055);
      this.playTone(n * 2, 0.18, 'triangle', 0.04, i * 0.055);
    });
  }

  public playWin(): void {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1046.5, 1567.98];
    const times = [0, 0.08, 0.16, 0.25, 0.36, 0.48, 0.6];
    notes.forEach((n, i) => {
      this.playTone(n, 0.45, 'sine', 0.15, times[i]);
      this.playTone(n * 1.5, 0.25, 'triangle', 0.035, times[i] + 0.01);
    });
  }

  public playLose(): void {
    const notes = [392, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => {
      this.playTone(n, 0.28, 'triangle', 0.12, i * 0.12, n * 0.94);
    });
  }

  public playClick(): void {
    this.playTone(680, 0.045, 'sine', 0.06, 0, 520);
  }

  public playHint(): void {
    this.playTone(880, 0.2, 'sine', 0.1, 0);
    this.playTone(1318.5, 0.28, 'sine', 0.08, 0.08);
  }

  public playAddTube(): void {
    this.playTone(340, 0.18, 'sine', 0.12, 0, 680);
    this.playTone(760, 0.24, 'triangle', 0.06, 0.09);
  }

  public playCoin(): void {
    this.playTone(987.77, 0.12, 'sine', 0.11, 0);
    this.playTone(1318.51, 0.22, 'sine', 0.12, 0.07);
  }

  private getIntervalMs(): number {
    switch (this.musicTrack) {
      case 'piano':
        return 1150;
      case 'lofi':
        return 680;
      case 'bells':
        return 560;
      case 'ambient':
        return 1650;
      case 'musicbox':
      default:
        return 760;
    }
  }

  private playMusicBeat(): void {
    const step = this.musicStep;
    this.musicStep++;

    if (this.musicTrack === 'musicbox') {
      // C major / A minor twinkling celesta melody
      const melody = [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880.0, 698.46, 523.25, 659.25, 987.77, 783.99, 440.0, 523.25, 659.25, 523.25];
      const bass = [261.63, 220.0, 174.61, 196.0];
      const f = melody[step % melody.length];
      this.playMusicNote(f, 1.15, 'sine', 0.048, 0);
      this.playMusicNote(f * 2, 0.45, 'triangle', 0.014, 0.01);
      if (step % 4 === 0) {
        this.playMusicNote(bass[Math.floor(step / 4) % bass.length], 2.2, 'sine', 0.036, 0);
      }
      return;
    }

    if (this.musicTrack === 'piano') {
      // Warm calm chord progressions (Fmaj7 - G6 - Em7 - Am7)
      const chords = [
        [174.61, 220.0, 261.63, 329.63],
        [196.0, 246.94, 293.66, 329.63],
        [164.81, 196.0, 246.94, 293.66],
        [220.0, 261.63, 329.63, 392.0],
      ];
      const topNotes = [523.25, 659.25, 587.33, 493.88, 440.0, 523.25, 392.0, 440.0];
      const chord = chords[step % chords.length];
      chord.forEach((n, idx) => {
        this.playMusicNote(n, 2.0, 'triangle', 0.025, idx * 0.09);
      });
      this.playMusicNote(topNotes[step % topNotes.length], 1.6, 'sine', 0.035, 0.42);
      return;
    }

    if (this.musicTrack === 'lofi') {
      // Mellow jazzy Rhodes-like groove with soft bass
      const bassLine = [130.81, 0, 146.83, 130.81, 110.0, 0, 123.47, 110.0, 174.61, 0, 164.81, 146.83, 196.0, 0, 146.83, 130.81];
      const keys = [329.63, 392.0, 493.88, 440.0, 392.0, 329.63, 293.66, 349.23];
      const b = bassLine[step % bassLine.length];
      if (b > 0) this.playMusicNote(b, 0.55, 'sine', 0.055, 0);
      if (step % 2 === 0) {
        const k = keys[Math.floor(step / 2) % keys.length];
        this.playMusicNote(k, 0.9, 'triangle', 0.032, 0.02);
        this.playMusicNote(k * 1.25, 0.85, 'sine', 0.022, 0.05);
      }
      // Subtle soft hi-hat tick using tiny high sine burst
      if (step % 2 === 1) {
        this.playMusicNote(4200, 0.035, 'triangle', 0.008, 0);
      }
      return;
    }

    if (this.musicTrack === 'bells') {
      // Cheerful winter music-box bells (Jingle-inspired gentle sparkle)
      const motif = [659.25, 659.25, 659.25, 0, 659.25, 659.25, 659.25, 0, 659.25, 783.99, 523.25, 587.33, 659.25, 0, 0, 0,
                     698.46, 698.46, 698.46, 698.46, 698.46, 659.25, 659.25, 659.25, 783.99, 783.99, 698.46, 587.33, 523.25, 0, 0, 0];
      const n = motif[step % motif.length];
      if (n > 0) {
        this.playMusicNote(n, 0.72, 'sine', 0.044, 0);
        this.playMusicNote(n * 2, 0.35, 'sine', 0.016, 0.005);
      }
      if (step % 4 === 0) {
        this.playMusicNote(261.63, 1.4, 'triangle', 0.022, 0);
      }
      return;
    }

    // ambient: floating lush harmonic fifths
    const pads = [
      [196.0, 293.66, 392.0],
      [164.81, 246.94, 329.63],
      [146.83, 220.0, 329.63],
      [130.81, 196.0, 293.66],
    ];
    const chord = pads[step % pads.length];
    chord.forEach((n, idx) => {
      this.playMusicNote(n, 2.8, 'sine', 0.026, idx * 0.14);
    });
    this.playMusicNote(chord[2] * 2, 2.2, 'triangle', 0.012, 0.6);
  }

  public startMusic(): void {
    if (this.musicTimer !== null || !this.soundEnabled || !this.musicEnabled) return;
    if (typeof window === 'undefined') return;

    this.musicTimer = window.setInterval(() => {
      if (!this.soundEnabled || !this.musicEnabled) {
        this.stopMusic();
        return;
      }
      if (!this.ctx || this.ctx.state !== 'running') return;
      this.playMusicBeat();
    }, this.getIntervalMs());
  }

  public stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new GameAudio();

export function triggerHaptic(enabled: boolean, pattern: number | number[] = 12): void {
  if (!enabled || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // Ignore on unsupported devices
  }
}
