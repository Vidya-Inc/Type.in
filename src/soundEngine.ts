class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;

    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try {
        this.ctx = new AudioCtx();
      } catch {
        return null;
      }
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }

    return this.ctx;
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = Math.floor(ctx.sampleRate * 0.16);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  /**
   * Letter strike: high-passed noise click with ±8% pitch variation + light hammer transient.
   */
  public playKey(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    // ±8% variation -> [0.92, 1.08]
    const variation = 0.92 + Math.random() * 0.16;

    // High-passed mechanical click
    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);
    noise.playbackRate.value = variation;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2100 * variation, now);
    hp.Q.setValueAtTime(1.2, now);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200 * variation, now);
    bp.Q.setValueAtTime(0.9, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.28, now + 0.002);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);

    noise.connect(hp);
    hp.connect(bp);
    bp.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.042);

    // Tactile platen impact thump
    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(185 * variation, now);
    osc.frequency.exponentialRampToValueAtTime(68 * variation, now + 0.018);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.11, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.02);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  /**
   * Spacebar: soft low mechanical thud.
   */
  public playSpace(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, now);
    osc.frequency.exponentialRampToValueAtTime(46, now + 0.048);

    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.001, now);
    oscGain.gain.linearRampToValueAtTime(0.2, now + 0.003);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(480, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.07, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.032);

    noise.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.038);
  }

  /**
   * Return / Enter: carriage slide + ~2400Hz decaying bell.
   */
  public playReturn(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Carriage slide noise sweep
    const slide = ctx.createBufferSource();
    slide.buffer = this.getNoiseBuffer(ctx);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(850, now);
    bp.frequency.exponentialRampToValueAtTime(1450, now + 0.13);
    bp.Q.setValueAtTime(2.4, now);

    const slideGain = ctx.createGain();
    slideGain.gain.setValueAtTime(0.001, now);
    slideGain.gain.linearRampToValueAtTime(0.11, now + 0.025);
    slideGain.gain.exponentialRampToValueAtTime(0.001, now + 0.145);

    slide.connect(bp);
    bp.connect(slideGain);
    slideGain.connect(ctx.destination);
    slide.start(now);
    slide.stop(now + 0.155);

    // ~2400Hz decaying typewriter bell
    const bellTime = now + 0.035;
    const bellMain = ctx.createOscillator();
    bellMain.type = 'sine';
    bellMain.frequency.setValueAtTime(2400, bellTime);

    const bellOvertone = ctx.createOscillator();
    bellOvertone.type = 'sine';
    bellOvertone.frequency.setValueAtTime(4820, bellTime);

    const mainGain = ctx.createGain();
    mainGain.gain.setValueAtTime(0.001, bellTime);
    mainGain.gain.linearRampToValueAtTime(0.14, bellTime + 0.003);
    mainGain.gain.exponentialRampToValueAtTime(0.0005, bellTime + 0.52);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(0.001, bellTime);
    overGain.gain.linearRampToValueAtTime(0.035, bellTime + 0.002);
    overGain.gain.exponentialRampToValueAtTime(0.0005, bellTime + 0.24);

    bellMain.connect(mainGain);
    bellOvertone.connect(overGain);
    mainGain.connect(ctx.destination);
    overGain.connect(ctx.destination);

    bellMain.start(bellTime);
    bellOvertone.start(bellTime);
    bellMain.stop(bellTime + 0.54);
    bellOvertone.stop(bellTime + 0.26);
  }

  /**
   * Desk lamp: crisp toggle-switch click.
   */
  public playLampToggle(): void {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    const noise = ctx.createBufferSource();
    noise.buffer = this.getNoiseBuffer(ctx);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2800, now);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.24, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.016);

    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.02);

    const snap = ctx.createOscillator();
    snap.type = 'square';
    snap.frequency.setValueAtTime(980, now);
    snap.frequency.exponentialRampToValueAtTime(340, now + 0.014);

    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(0.07, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.015);

    snap.connect(snapGain);
    snapGain.connect(ctx.destination);
    snap.start(now);
    snap.stop(now + 0.018);
  }
}

export const soundEngine = new SoundEngine();
