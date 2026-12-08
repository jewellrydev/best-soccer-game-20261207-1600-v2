// Synthesized sound: no audio files. A referee's whistle, a kick thump, a
// rising crowd swell when the ball crosses the line, and a low murmur that
// follows possession — all oscillators and filtered noise from WebAudio.
export class SoundBank {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.master = null;
  }

  ensure() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  tone(freq, dur, type, vol, slideTo) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type || 'sine';
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    osc.connect(gain); gain.connect(this.master);
    osc.start(t0); osc.stop(t0 + dur);
  }

  noise(dur, vol, freq) {
    if (!this.ctx || this.muted) return;
    const t0 = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource();
    src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass'; filter.frequency.value = freq || 800; filter.Q.value = 0.8;
    const gain = this.ctx.createGain();
    gain.gain.value = vol;
    src.connect(filter); filter.connect(gain); gain.connect(this.master);
    src.start(t0);
  }

  whistle(long) {
    this.tone(2350, long ? 0.65 : 0.18, 'square', 0.05);
    this.tone(2620, long ? 0.65 : 0.18, 'square', 0.03);
  }

  kick() { this.noise(0.08, 0.25, 240); }

  pass() { this.noise(0.05, 0.12, 420); }

  goalCheer() {
    this.noise(1.6, 0.5, 900);
    this.tone(392, 0.5, 'triangle', 0.08);
    setTimeout(() => this.tone(523, 0.6, 'triangle', 0.08), 110);
    setTimeout(() => this.tone(659, 0.9, 'triangle', 0.09), 230);
  }

  groan() { this.tone(196, 0.5, 'sawtooth', 0.05, 130); }

  saveSwell() { this.noise(0.7, 0.3, 1200); this.tone(330, 0.3, 'triangle', 0.05, 392); }

  postClang() { this.tone(1180, 0.4, 'square', 0.06, 900); }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }
}
