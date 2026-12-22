// Web Audio API synthesizer for authentic Ocarina of Time melodies & Solo Leveling SFX
export type BgmMode = 'intro' | 'battle' | 'adventure'

class SoundEngine {
  private ctx: AudioContext | null = null
  private masterGain: GainNode | null = null
  private bgmTimer: number | null = null
  private bgmStep = 0
  private bgmPlaying = false
  private bgmMode: BgmMode = 'intro'
  private suspenseStep = 0
  public muted = false

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null
    if (!this.ctx && typeof window !== 'undefined') {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
        this.masterGain = this.ctx.createGain()
        this.masterGain.gain.value = 1
        this.masterGain.connect(this.ctx.destination)
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  private getOut(): AudioNode | null {
    const ctx = this.ensureCtx()
    if (!ctx || !this.masterGain) return null
    return this.masterGain
  }

  public unlock() {
    if (this.muted) return
    this.ensureCtx()
    this.startBgm()
  }

  public setMuted(mute: boolean) {
    this.muted = mute
    if (mute) {
      this.stopBgm()
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(0, this.ctx.currentTime)
      }
      if (this.ctx && this.ctx.state === 'running') {
        this.ctx.suspend().catch(() => {})
      }
    } else {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {})
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setValueAtTime(1, this.ctx.currentTime)
      }
      this.startBgm()
    }
  }

  public setBgmMode(mode: BgmMode) {
    if (this.bgmMode === mode) return
    this.bgmMode = mode
    this.bgmStep = 0
    if (this.bgmPlaying) {
      this.stopBgm()
      this.startBgm()
    }
  }

  // Authentic Ocarina of Time BGM loops:
  // 1. 'intro': Song of Time (solemn, majestic Temple of Time vibe)
  // 2. 'battle': OoT Boss Battle (urgent D-minor staccato + driving bass)
  // 3. 'adventure': Zelda's Lullaby (graceful ocarina + harp)
  public startBgm() {
    if (this.muted || this.bgmPlaying) return
    const ctx = this.ensureCtx()
    if (!ctx) return
    this.bgmPlaying = true

    // Song of Time: A4 - D4 - F4 - A4 - D4 - F4 - A4 - C5 - B4 - G4 - F4 - G4 - A4 - D4 - C4 - E4 - D4
    const introMelody = [
      440.0, 0, 293.66, 293.66, 349.23, 0, 440.0, 0,
      293.66, 293.66, 349.23, 0, 440.0, 523.25, 493.88, 392.0,
      349.23, 392.0, 440.0, 0, 293.66, 261.63, 329.63, 293.66,
    ]
    const introBass = [
      146.83, 0, 146.83, 0, 174.61, 0, 146.83, 0,
      146.83, 0, 174.61, 0, 130.81, 0, 196.0, 0,
      174.61, 0, 146.83, 0, 130.81, 0, 146.83, 0,
    ]

    // Authentic 3/4 Waltz Zelda's Lullaby (Ocarina of Time):
    // B4 (hold) - D5 | A4 (hold) - G4 A4 | B4 (hold) - D5 | A4 (hold) ...
    // B4 (hold) - D5 | A5 (hold) - G5 | D5 (hold) - C5 B4 | A4 (hold)
    // (In G major / C major: E5 - G5 - D5 - C5 D5 - E5 - G5 - D5 ... E5 - G5 - D6 - C6 - G5 - F5 E5 - D5)
    // Using 8th-note grid (260ms/step, 6 steps = 1 bar of 3/4):
    const adventureMelody = [
      659.25, 0, 0, 0, 783.99, 0,             // E5 (2 beats) - G5 (1 beat)
      587.33, 0, 0, 0, 523.25, 587.33,        // D5 (2 beats) - C5 D5 (1 beat)
      659.25, 0, 0, 0, 783.99, 0,             // E5 (2 beats) - G5 (1 beat)
      587.33, 0, 0, 0, 0, 0,                  // D5 (3 beats)
      659.25, 0, 0, 0, 783.99, 0,             // E5 (2 beats) - G5 (1 beat)
      1174.66, 0, 0, 0, 1046.50, 0,           // D6 (2 beats) - C6 (1 beat)
      783.99, 0, 0, 0, 698.46, 659.25,        // G5 (2 beats) - F5 E5 (1 beat)
      587.33, 0, 0, 0, 0, 0,                  // D5 (3 beats)
    ]
    const adventureBass = [
      196.0, 0, 246.94, 0, 293.66, 0,         // G3 - B3 - D4
      174.61, 0, 220.0, 0, 261.63, 0,         // F3 - A3 - C4
      196.0, 0, 246.94, 0, 293.66, 0,         // G3 - B3 - D4
      174.61, 0, 220.0, 0, 261.63, 0,         // F3 - A3 - C4
      130.81, 0, 164.81, 0, 196.0, 0,         // C3 - E3 - G3
      174.61, 0, 220.0, 0, 261.63, 0,         // F3 - A3 - C4
      196.0, 0, 246.94, 0, 293.66, 0,         // G3 - B3 - D4
      146.83, 0, 196.0, 0, 246.94, 0,         // D3 - G3 - B3
    ]

    // OoT Boss Battle Theme motif (D minor / chromatic tension)
    const battleMelody = [
      293.66, 0, 349.23, 0, 293.66, 349.23, 415.30, 392.0,
      349.23, 0, 329.63, 0, 293.66, 329.63, 349.23, 329.63,
      293.66, 440.0, 466.16, 440.0, 392.0, 349.23, 329.63, 277.18,
      293.66, 0, 587.33, 0, 554.37, 523.25, 493.88, 466.16,
    ]
    const battleBass = [
      73.42, 146.83, 73.42, 146.83, 73.42, 146.83, 82.41, 164.81,
      77.78, 155.56, 77.78, 155.56, 73.42, 146.83, 73.42, 146.83,
      73.42, 146.83, 87.31, 174.61, 82.41, 164.81, 69.30, 138.59,
      73.42, 146.83, 73.42, 146.83, 69.30, 138.59, 65.41, 130.81,
    ]

    const tick = () => {
      if (!this.bgmPlaying || this.muted) return
      const c = this.ensureCtx()
      if (!c) return

      const isBattle = this.bgmMode === 'battle'
      const isIntro = this.bgmMode === 'intro'
      const melody = isBattle ? battleMelody : isIntro ? introMelody : adventureMelody
      const bass = isBattle ? battleBass : isIntro ? introBass : adventureBass

      const idx = this.bgmStep % melody.length
      this.bgmStep++
      const now = c.currentTime

      const mFreq = melody[idx]
      if (mFreq > 0) {
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.type = isBattle ? 'sawtooth' : 'sine'
        osc.frequency.setValueAtTime(mFreq, now)

        if (isBattle) {
          const filter = c.createBiquadFilter()
          filter.type = 'lowpass'
          filter.frequency.setValueAtTime(1600, now)
          gain.gain.setValueAtTime(0.001, now)
          gain.gain.linearRampToValueAtTime(0.042, now + 0.015)
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14)
          osc.connect(filter)
          filter.connect(gain)
        } else {
          const dur = isIntro ? 0.48 : 0.78
          gain.gain.setValueAtTime(0.001, now)
          gain.gain.linearRampToValueAtTime(0.052, now + 0.06)
          gain.gain.exponentialRampToValueAtTime(0.001, now + dur)
          osc.connect(gain)
        }

        gain.connect(this.masterGain!)
        osc.start(now)
        osc.stop(now + (isBattle ? 0.16 : isIntro ? 0.5 : 0.8))
      }

      const bFreq = bass[idx]
      if (bFreq > 0) {
        const osc = c.createOscillator()
        const gain = c.createGain()
        osc.type = 'triangle'
        osc.frequency.setValueAtTime(bFreq, now)
        gain.gain.setValueAtTime(isBattle ? 0.05 : 0.028, now)
        gain.gain.exponentialRampToValueAtTime(0.001, now + (isBattle ? 0.13 : 0.34))
        osc.connect(gain)
        gain.connect(this.masterGain!)
        osc.start(now)
        osc.stop(now + (isBattle ? 0.14 : 0.36))
      }

      const stepMs = isBattle ? 155 : isIntro ? 420 : 260
      this.bgmTimer = window.setTimeout(tick, stepMs)
    }

    tick()
  }

  public stopBgm() {
    this.bgmPlaying = false
    if (this.bgmTimer !== null) {
      clearTimeout(this.bgmTimer)
      this.bgmTimer = null
    }
  }

  // Solo Leveling System Window Popup Electronic Ping
  public playSystemPopup() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const tones = [
      { f: 1174.66, t: 0, d: 0.09 },
      { f: 1760.0, t: 0.07, d: 0.24 },
    ]
    tones.forEach(({ f, t, d }) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, now + t)
      gain.gain.setValueAtTime(0.001, now + t)
      gain.gain.linearRampToValueAtTime(0.18, now + t + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + d)
      osc.connect(gain)
      gain.connect(this.getOut() || ctx.destination)
      osc.start(now + t)
      osc.stop(now + t + d + 0.02)
    })
  }

  public playSystemAlert(layer = 1) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    const baseFreq = Math.min(1300, 740 + (layer % 25) * 18)
    osc.type = 'sine'
    osc.frequency.setValueAtTime(baseFreq, now)
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.4, now + 0.08)
    gain.gain.setValueAtTime(0.15, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.21)
  }

  // Metallic Hylian Shield Block Clang
  public playShieldBlock() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    ;[880, 1318.5, 2093].forEach((f, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(f, now)
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.22)
      gain.gain.setValueAtTime(0.16 / (idx + 1), now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24)
      osc.connect(gain)
      gain.connect(this.getOut() || ctx.destination)
      osc.start(now)
      osc.stop(now + 0.25)
    })
  }

  public playSlash() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(620, now)
    osc.frequency.exponentialRampToValueAtTime(115, now + 0.11)
    gain.gain.setValueAtTime(0.16, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.13)
  }

  public playHitPlayer() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'square'
    osc.frequency.setValueAtTime(185, now)
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.18)
    gain.gain.setValueAtTime(0.14, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.21)
  }

  public playLevelUp() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const notes = [523.25, 659.25, 783.99, 1046.5]
    notes.forEach((freq, idx) => {
      const now = ctx.currentTime + idx * 0.11
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(freq, now)
      gain.gain.setValueAtTime(0.2, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + (idx === notes.length - 1 ? 0.55 : 0.15))
      osc.connect(gain)
      gain.connect(this.getOut() || ctx.destination)
      osc.start(now)
      osc.stop(now + 0.6)
    })
  }

  public playChestSuspenseStep(progress: number) {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const semitoneBase = Math.floor(progress * 12)
    const pattern = [0, 4, 7, 12]
    const semi = semitoneBase + pattern[this.suspenseStep % 4]
    this.suspenseStep++

    const freq = 261.63 * Math.pow(2, semi / 12)
    const osc = ctx.createOscillator()
    const filter = ctx.createBiquadFilter()
    const gain = ctx.createGain()

    osc.type = 'sawtooth'
    osc.frequency.setValueAtTime(freq, now)
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(1100 + progress * 1400, now)
    gain.gain.setValueAtTime(0.05 + progress * 0.08, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11)

    osc.connect(filter)
    filter.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.12)
  }

  public playChestOpen() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const steps = [
      { f: 440.0, d: 0.16, t: 0.0 },
      { f: 466.16, d: 0.16, t: 0.17 },
      { f: 493.88, d: 0.16, t: 0.34 },
      { f: 523.25, d: 1.25, t: 0.51 },
    ]

    steps.forEach(({ f, d, t }) => {
      const start = ctx.currentTime + t
      const filter = ctx.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(2600, start)

      const masterGain = ctx.createGain()
      masterGain.gain.setValueAtTime(0.001, start)
      masterGain.gain.linearRampToValueAtTime(0.24, start + 0.025)
      masterGain.gain.setValueAtTime(0.22, start + d * 0.7)
      masterGain.gain.exponentialRampToValueAtTime(0.001, start + d)

      filter.connect(masterGain)
      masterGain.connect(ctx.destination)

      const voices = [
        { type: 'sawtooth' as OscillatorType, freq: f, detune: -6 },
        { type: 'sawtooth' as OscillatorType, freq: f, detune: 6 },
        { type: 'triangle' as OscillatorType, freq: f * 0.5, detune: 0 },
      ]

      voices.forEach((v) => {
        const osc = ctx.createOscillator()
        osc.type = v.type
        osc.frequency.setValueAtTime(v.freq, start)
        osc.detune.setValueAtTime(v.detune, start)
        osc.connect(filter)
        osc.start(start)
        osc.stop(start + d + 0.03)
      })
    })
  }

  public playPop() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(620, now)
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.09)
    gain.gain.setValueAtTime(0.16, now)
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1)
    osc.connect(gain)
    gain.connect(this.getOut() || ctx.destination)
    osc.start(now)
    osc.stop(now + 0.11)
  }

  // Funny Zelda Cucco cluck!
  public playCuccoCluck() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const now = ctx.currentTime
    ;[0, 0.08].forEach((offset) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'triangle'
      osc.frequency.setValueAtTime(480, now + offset)
      osc.frequency.exponentialRampToValueAtTime(760, now + offset + 0.04)
      osc.frequency.exponentialRampToValueAtTime(360, now + offset + 0.07)
      gain.gain.setValueAtTime(0.16, now + offset)
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.075)
      osc.connect(gain)
      gain.connect(this.getOut() || ctx.destination)
      osc.start(now + offset)
      osc.stop(now + offset + 0.08)
    })
  }

  public playChime() {
    const ctx = this.ensureCtx()
    if (!ctx) return
    const notes = [587.33, 880, 1174.66]
    notes.forEach((f, i) => {
      const now = ctx.currentTime + i * 0.09
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(f, now)
      gain.gain.setValueAtTime(0.15, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35)
      osc.connect(gain)
      gain.connect(this.getOut() || ctx.destination)
      osc.start(now)
      osc.stop(now + 0.36)
    })
  }
}

export const sound = new SoundEngine()
