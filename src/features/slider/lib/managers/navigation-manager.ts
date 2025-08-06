import { ElementResolver } from "../utils/element-resolver";
import { SliderCore } from "../slider-core";

export class NavigationManager {
  private nextButton: HTMLElement | null = null;
  private prevButton: HTMLElement | null = null;
  private isEnabled = false;

  constructor(
    private slider: SliderCore,
    private options: { 
      navigation?: { 
        nextEl?: string | HTMLElement; 
        prevEl?: string | HTMLElement 
      } 
    }
  ) {}

  enable(): void {
    if (this.isEnabled) return;
    this.isEnabled = true;
    this.setup();
  }

  disable(): void {
    if (!this.isEnabled) return;
    this.isEnabled = false;
    
    if (this.nextButton) {
      this.nextButton.removeEventListener('click', this.slider.slideNext);
      this.nextButton = null;
    }
    
    if (this.prevButton) {
      this.prevButton.removeEventListener('click', this.slider.slidePrev);
      this.prevButton = null;
    }
  }

  private setup(): void {
    if (!this.options.navigation) return;
    
    if (this.options.navigation.nextEl) {
      this.nextButton = ElementResolver.resolve(this.options.navigation.nextEl);
      if (this.nextButton) {
        this.nextButton.addEventListener('click', this.slider.slideNext);
      }
    }
    
    if (this.options.navigation.prevEl) {
      this.prevButton = ElementResolver.resolve(this.options.navigation.prevEl);
      if (this.prevButton) {
        this.prevButton.addEventListener('click', this.slider.slidePrev);
      }
    }
  }

  updateButtons(): void {
    if (!this.isEnabled || !this.options.navigation) return;
    
    if (this.slider.options.loop) {
      if (this.prevButton) this.prevButton.removeAttribute("disabled");
      if (this.nextButton) this.nextButton.removeAttribute("disabled");
      return;
    }

    const isStart = this.slider.currentIndex === 0;
    const isEnd = this.slider.currentIndex >= this.slider.slides.length - this.slider.slidesPerView;

    if (this.prevButton) {
      isStart 
        ? this.prevButton.setAttribute("disabled", "") 
        : this.prevButton.removeAttribute("disabled");
    }

    if (this.nextButton) {
      isEnd 
        ? this.nextButton.setAttribute("disabled", "") 
        : this.nextButton.removeAttribute("disabled");
    }
  }

  destroy(): void {
    this.disable();
  }
}