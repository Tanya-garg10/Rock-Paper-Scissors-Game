// Sound effects using Web Audio API (no external libraries)

type SoundType = 'click' | 'win' | 'loss' | 'draw' | 'complete'

export class SoundEffects {
  private audioContext: AudioContext | null = null
  private isEnabled: boolean = true

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
    }
  }

  setEnabled(enabled: boolean) {
    this.isEnabled = enabled
  }

  private playTone(frequency: number, duration: number, type: OscillatorType = 'sine') {
    if (!this.isEnabled || !this.audioContext) return

    const osc = this.audioContext.createOscillator()
    const gain = this.audioContext.createGain()

    osc.connect(gain)
    gain.connect(this.audioContext.destination)

    osc.frequency.value = frequency
    osc.type = type
    gain.gain.setValueAtTime(0.1, this.audioContext.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + duration)

    osc.start(this.audioContext.currentTime)
    osc.stop(this.audioContext.currentTime + duration)
  }

  click() {
    this.playTone(800, 0.05, 'sine')
  }

  win() {
    // Ascending tones
    this.playTone(523, 0.1, 'sine') // C5
    setTimeout(() => this.playTone(659, 0.1, 'sine'), 80) // E5
    setTimeout(() => this.playTone(784, 0.15, 'sine'), 160) // G5
  }

  loss() {
    // Descending tones
    this.playTone(400, 0.1, 'sine')
    setTimeout(() => this.playTone(300, 0.1, 'sine'), 100)
    setTimeout(() => this.playTone(200, 0.15, 'sine'), 200)
  }

  draw() {
    // Two-note chord
    this.playTone(440, 0.2, 'sine')
    setTimeout(() => this.playTone(550, 0.2, 'sine'), 50)
  }

  complete() {
    // Victory fanfare
    this.playTone(523, 0.15, 'sine')
    setTimeout(() => this.playTone(659, 0.15, 'sine'), 150)
    setTimeout(() => this.playTone(784, 0.2, 'sine'), 300)
  }

  play(type: SoundType) {
    switch (type) {
      case 'click':
        this.click()
        break
      case 'win':
        this.win()
        break
      case 'loss':
        this.loss()
        break
      case 'draw':
        this.draw()
        break
      case 'complete':
        this.complete()
        break
    }
  }
}

export const soundEffects = new SoundEffects()
