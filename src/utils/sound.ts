/**
 * Custom Procedural Web Audio Synthesizer
 * Generates happy upbeat background chiptunes and fun retro 8-bit sound effects.
 */

class SoundEngine {
  private ctx: AudioContext | null = null;
  private melodyInterval: any = null;
  private currentNote = 0;
  
  // Happy upbeat melody scales and sequences in C Major / G Major
  private scaleFreqs = [261.63, 293.66, 329.63, 349.23, 392.00, 440.00, 493.88, 523.25, 587.33, 659.25]; // C4 through E5
  
  // Upbeat, driving, high-energy happy melody indexes
  private melodySequence = [
    4, 6, 7, 4, 7, 9, 7, 6,
    5, 7, 8, 5, 8, 9, 8, 7,
    4, 4, 6, 6, 7, 7, 9, 7,
    4, 5, 6, 7, 8, 7, 6, 4
  ];

  constructor() {}

  private init() {
    if (!this.ctx) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();
      } catch (e) {
        console.error('Web Audio API not supported in this browser', e);
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  // Plays a retro jump sound effect
  playJump(enabled: boolean) {
    if (!enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(140, now);
      // Sweeping frequency upward quickly for that retro "boing/jump" feel
      osc.frequency.exponentialRampToValueAtTime(800, now + 0.16);
      
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.16);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.16);
    } catch (e) {
      // Safe fallback
    }
  }

  // Plays a retro star coin collection chime
  playCollect(enabled: boolean) {
    if (!enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sine';
      // Arpeggiated crystal clear double chime (B5 then E6)
      osc.frequency.setValueAtTime(987.77, now);
      osc.frequency.setValueAtTime(1318.51, now + 0.08);
      
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.setValueAtTime(0.1, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.25);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.25);
    } catch (e) {
      // Safe fallback
    }
  }

  // Plays a funny hit sound effect
  playHit(enabled: boolean) {
    if (!enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'sawtooth';
      // Sad rapid downward frequency swoop
      osc.frequency.setValueAtTime(320, now);
      osc.frequency.linearRampToValueAtTime(60, now + 0.3);
      
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.3);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.3);
    } catch (e) {
      // Safe fallback
    }
  }

  // Plays a sci-fi action rocket dash rumble
  playDash(enabled: boolean) {
    if (!enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.type = 'square';
      // Power charge frequency rise
      osc.frequency.setValueAtTime(150, now);
      osc.frequency.exponentialRampToValueAtTime(1200, now + 0.35);
      
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.005, now + 0.35);
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.start(now);
      osc.stop(now + 0.35);
    } catch (e) {
      // Safe fallback
    }
  }

  // Plays an awesome final upbeat fanfare victory progression
  playWin(enabled: boolean) {
    if (!enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6 (Ascending arpeggio)
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.12);
        
        gain.gain.setValueAtTime(0.12, now + idx * 0.12);
        gain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.12 + 0.35);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.12);
        osc.stop(now + idx * 0.12 + 0.35);
      });
    } catch (e) {
      // Safe fallback
    }
  }

  // Sad retro game over tune
  playGameOver(enabled: boolean) {
    if (!enabled) return;
    try {
      this.init();
      if (!this.ctx) return;
      
      const now = this.ctx.currentTime;
      const notes = [392.00, 349.23, 311.13, 261.63]; // G4, F4, Eb4, C4 (Descending sad chord)
      
      notes.forEach((freq, idx) => {
        const osc = this.ctx!.createOscillator();
        const gain = this.ctx!.createGain();
        
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, now + idx * 0.16);
        
        gain.gain.setValueAtTime(0.1, now + idx * 0.16);
        gain.gain.exponentialRampToValueAtTime(0.005, now + idx * 0.16 + 0.4);
        
        osc.connect(gain);
        gain.connect(this.ctx!.destination);
        
        osc.start(now + idx * 0.16);
        osc.stop(now + idx * 0.16 + 0.4);
      });
    } catch (e) {
      // Safe fallback
    }
  }

  // Starts the cheerful looping chiptune background score!
  startMelody(enabled: boolean) {
    if (!enabled) {
      this.stopMelody();
      return;
    }
    
    try {
      this.init();
      if (!this.ctx) return;
      
      // Stop anything currently going
      this.stopMelody();
      
      this.currentNote = 0;
      const beatSecs = 0.20; // 5 notes per second - cheerful, energetic, driving
      
      this.melodyInterval = setInterval(() => {
        try {
          if (!this.ctx || this.ctx.state === 'suspended') return;
          const now = this.ctx.currentTime;
          
          const seqIndex = this.melodySequence[this.currentNote % this.melodySequence.length];
          const leadFreq = this.scaleFreqs[seqIndex];
          
          // 1. Cheerfully bright melody lead oscillator
          const oscLead = this.ctx.createOscillator();
          const gainLead = this.ctx.createGain();
          
          oscLead.type = 'triangle';
          oscLead.frequency.setValueAtTime(leadFreq, now);
          
          gainLead.gain.setValueAtTime(0.035, now);
          gainLead.gain.exponentialRampToValueAtTime(0.002, now + beatSecs - 0.02);
          
          oscLead.connect(gainLead);
          gainLead.connect(this.ctx.destination);
          
          oscLead.start(now);
          oscLead.stop(now + beatSecs - 0.01);
          
          // 2. Play a bouncing, warm bassline on even beats
          if (this.currentNote % 2 === 0) {
            const oscBass = this.ctx.createOscillator();
            const gainBass = this.ctx.createGain();
            
            oscBass.type = 'sine';
            // Play bass tonic roots (C3, G3, F3) based on current chord cycle
            const chordIndex = Math.floor((this.currentNote / 8) % 4);
            const bassRoots = [130.81, 196.00, 174.61, 196.00]; // Root frequencies
            const bassFreq = bassRoots[chordIndex];
            
            oscBass.frequency.setValueAtTime(bassFreq, now);
            
            gainBass.gain.setValueAtTime(0.05, now);
            gainBass.gain.exponentialRampToValueAtTime(0.002, now + beatSecs * 1.6);
            
            oscBass.connect(gainBass);
            gainBass.connect(this.ctx.destination);
            
            oscBass.start(now);
            oscBass.stop(now + beatSecs * 1.6);
          }
          
          this.currentNote++;
        } catch (e) {
          // Silent safe error recovery
        }
      }, beatSecs * 1000);
    } catch (e) {
      console.warn('Could not launch procedural background music tracker', e);
    }
  }

  // Stops the music tracker immediately
  stopMelody() {
    if (this.melodyInterval) {
      clearInterval(this.melodyInterval);
      this.melodyInterval = null;
    }
  }
}

export const sound = new SoundEngine();
