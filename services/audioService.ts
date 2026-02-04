export class AudioService {
  private context: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private isMuted: boolean = false;

  initialize() {
    // create context if it doesn't exist
    if (!this.context) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.context = new AudioContextClass();
        this.masterGain = this.context.createGain();
        this.masterGain.connect(this.context.destination);
        this.masterGain.gain.value = 0.2; // Default volume
      } catch (e) {
        console.error("Audio API not supported", e);
        return;
      }
    }

    // Always try to resume if suspended (common in browsers until user gesture)
    if (this.context.state === 'suspended') {
      this.context.resume().catch(e => console.error("Could not resume audio context", e));
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    if (this.masterGain && this.context) {
      // Ramp gain to avoid clicking/popping sounds
      const currentTime = this.context.currentTime;
      this.masterGain.gain.cancelScheduledValues(currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, currentTime);
      this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0 : 0.2, currentTime + 0.1);
    }
    return this.isMuted;
  }

  getMuted() {
    return this.isMuted;
  }

  playJump() {
    if (!this.context || this.isMuted) return;
    if (this.context.state === 'suspended') this.context.resume(); // Safety check
    
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    // Jump sound: rising square/sine wave mix
    osc.type = 'square';
    osc.frequency.setValueAtTime(150, this.context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.context.currentTime + 0.1);
    
    gain.gain.setValueAtTime(0.2, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.1);
    
    osc.start();
    osc.stop(this.context.currentTime + 0.1);
  }

  playScore() {
    if (!this.context || this.isMuted) return;
    
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    // Score sound: high ping (Coin effect)
    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, this.context.currentTime); // A5
    osc.frequency.exponentialRampToValueAtTime(1200, this.context.currentTime + 0.1); 
    
    gain.gain.setValueAtTime(0.2, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.15);
    
    osc.start();
    osc.stop(this.context.currentTime + 0.15);
  }

  playGameOver() {
    if (!this.context || this.isMuted) return;
    
    const osc = this.context.createOscillator();
    const gain = this.context.createGain();
    
    osc.connect(gain);
    gain.connect(this.masterGain!);
    
    // Crash sound: saw wave dropping pitch
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, this.context.currentTime);
    osc.frequency.exponentialRampToValueAtTime(40, this.context.currentTime + 0.4);
    
    gain.gain.setValueAtTime(0.3, this.context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.context.currentTime + 0.4);
    
    osc.start();
    osc.stop(this.context.currentTime + 0.4);
  }
}

export const audioService = new AudioService();