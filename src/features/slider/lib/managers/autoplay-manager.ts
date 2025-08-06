import { SliderCore } from "../slider-core";

export class AutoplayManager {
  private autoplayTimeout: number | null = null;
  private isEnabled = false;

  constructor(
    private slider: SliderCore,
    private options: { 
      autoplay: boolean; 
      autoplayInterval: number 
    }
  ) {}

  enable(): void {
    if (!this.options.autoplay) return;
    this.isEnabled = true;
    this.start();
  }

  disable(): void {
    this.isEnabled = false;
    this.stop();
  }

  start(): void {
    if (!this.isEnabled) return;
    this.stop();
    
    this.autoplayTimeout = window.setTimeout(() => {
      this.slider.slideNext();
      this.start();
    }, this.options.autoplayInterval);
  }

  stop(): void {
    if (this.autoplayTimeout) {
      clearTimeout(this.autoplayTimeout);
      this.autoplayTimeout = null;
    }
  }

  destroy(): void {
    this.disable();
  }
}