import { SliderCore } from "../slider-core";

export class PositionManager {
  constructor(private slider: SliderCore) {}

  calculateSlidePositions(): void {
    if (!this.slider.isEnabled) return;
    
    this.slider.slidePositions = [];
    let position = 0;
    
    for (const slide of this.slider.slides) {
      this.slider.slidePositions.push(position);
      position += slide.offsetWidth;
    }
    
    this.slider.currentTranslate = this.slider.slidePositions[this.slider.currentIndex];
    this.slider.updatePosition();
  }

  updatePosition(): void {
    if (!this.slider.isEnabled) return;
    this.slider.wrapper.style.transform = `translateX(${-this.slider.currentTranslate}px)`;
  }

  calculateSlidesPerView(): number {
    if (!this.slider.slides.length || !this.slider.isEnabled) return 1;
    
    const containerWidth = this.slider.container.offsetWidth;
    const firstSlide = this.slider.slides[0];
    
    if (!firstSlide) return 1;
    
    const slideWidth = firstSlide.offsetWidth;

    return Math.max(1, Math.floor(containerWidth / slideWidth));
  }
}
