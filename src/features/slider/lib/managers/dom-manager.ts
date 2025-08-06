import { ACTIVE_CLASS, SLIDE_ACTIVE_CLASS, TRANSLATING_CLASS } from "../types";
import { SliderCore } from "../slider-core";

export class DomManager {
  constructor(private slider: SliderCore) {}

  resetDomState(): void {
    this.slider.container.classList.remove(ACTIVE_CLASS, TRANSLATING_CLASS);
    this.slider.container.style.overflow = '';
    this.slider.wrapper.style.display = '';
    this.slider.wrapper.style.transition = '';
    this.slider.wrapper.style.transform = '';
    
    this.slider.slides.forEach(slide => {
      slide.style.flexShrink = '';
      slide.classList.remove(SLIDE_ACTIVE_CLASS);
    });
  }

  prepareDomForSlider(): void {
    this.slider.container.classList.add(ACTIVE_CLASS);
    this.slider.container.style.overflow = 'hidden';
    this.slider.wrapper.style.display = 'flex';
    this.slider.wrapper.style.transition = `transform ${this.slider.options.speed}ms ease-out`;
    
    this.slider.slides.forEach(slide => {
      slide.style.flexShrink = '0';
      slide.classList.remove(SLIDE_ACTIVE_CLASS);
    });
  }
}
