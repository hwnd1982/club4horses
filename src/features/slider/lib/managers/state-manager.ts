import { SLIDE_ACTIVE_CLASS } from "../types";
import { SliderCore } from "../slider-core";

export class StateManager {
  constructor(private slider: SliderCore) {}

  updateActiveSlide(): void {
    this.slider.slides.forEach((slide, index) => {
      if (index === this.slider.currentIndex) {
        slide.classList.add(SLIDE_ACTIVE_CLASS);
      } else {
        slide.classList.remove(SLIDE_ACTIVE_CLASS);
      }
    });
  }

  getRealIndex(): number {
    return this.slider.loopManager.getAdjustedIndex(
      this.slider.currentIndex,
      this.slider.realSlideCount
    );
  }

  updateLazyLoad(): void {
    if (typeof window !== 'undefined' && window.store?.lazyload) {
      requestAnimationFrame(() => {
        window.store.lazyload.update();
      });
    }
  }
}
