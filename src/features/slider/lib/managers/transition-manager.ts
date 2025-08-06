
import { SliderCore } from "../slider-core";
import { TRANSLATING_CLASS } from "../types";

export class TransitionManager {
  constructor(
    private slider: SliderCore,
    private options: { speed: number; loop: boolean }
  ) {}

  slideTo(index: number): void {
    if (!this.slider.isEnabled || this.slider.slidePositions.length === 0) return;
    if (this.slider.isTransitioning) return;
    
    this.slider.isTransitioning = true;
    
    let newIndex = index;
    
    if (this.options.loop && this.slider.realSlideCount > 1) {
      const totalSlides = this.slider.slides.length;
      
      if (index < 0) {
        newIndex = totalSlides + index;
      } else if (index >= totalSlides) {
        newIndex = index % totalSlides;
      }
    } else {
      newIndex = Math.max(0, Math.min(index, this.slider.slides.length - 1));
    }
    
    const prevIndex = this.slider.currentIndex;
    this.slider.currentIndex = newIndex;
    this.slider.currentTranslate = this.slider.slidePositions[this.slider.currentIndex];
    this.slider.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
    this.slider.updatePosition();
    this.slider.container.classList.add(TRANSLATING_CLASS);
    
    const handleTransitionEnd = () => {
      this.slider.wrapper.removeEventListener('transitionend', handleTransitionEnd);
      this.slider.container.classList.remove(TRANSLATING_CLASS);
      this.slider.isTransitioning = false;
      
      if (this.options.loop && this.slider.realSlideCount > 1) {
        this.slider.loopManager.handleSlideChange(this.slider.realSlideCount);
      }
    };
    
    this.slider.wrapper.addEventListener('transitionend', handleTransitionEnd);
    
    const transitionTimeout = setTimeout(() => {
      this.slider.wrapper.removeEventListener('transitionend', handleTransitionEnd);
      this.slider.container.classList.remove(TRANSLATING_CLASS);
      this.slider.isTransitioning = false;
      clearTimeout(transitionTimeout);
    }, this.options.speed + 100);
    
    this.slider.updateActiveSlide();
    this.slider.updatePagination();
    
    if (prevIndex !== this.slider.currentIndex) {
      this.slider.emit('slideChange');
    }

    this.slider.navigationManager.updateButtons();
  }

  jumpToSlide(index: number): void {
    this.slider.currentIndex = index;
    this.slider.currentTranslate = this.slider.slidePositions[this.slider.currentIndex];
    this.slider.wrapper.style.transition = 'none';
    this.slider.updatePosition();
    
    setTimeout(() => {
      this.slider.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
      this.slider.updateActiveSlide();
      this.slider.updatePagination();
    }, 10);
  }
}
