import { SliderCore } from "../slider-core";

export class LoopManager {
  private slidesPerView = 1;

  constructor(
    private slider: SliderCore,
    private wrapper: HTMLElement,
    private options: { loop: boolean }
  ) {}

  prepareLoopSlides(realSlideCount: number): void {
    if (!this.options.loop || realSlideCount <= 1) return;
    
    this.slidesPerView = this.slider.calculateSlidesPerView();
    const clonesNeeded = Math.max(2, this.slidesPerView);
    const slides = Array.from(this.wrapper.children);
    
    const startClones = slides.slice(-clonesNeeded).map(el => el.cloneNode(true) as HTMLElement);
    const endClones = slides.slice(0, clonesNeeded).map(el => el.cloneNode(true) as HTMLElement);
    
    startClones.forEach(clone => this.wrapper.prepend(clone));
    endClones.forEach(clone => this.wrapper.appendChild(clone));
    
    this.slider.updateLazyLoad();
  }

  cleanUpLoopSlides(realSlideCount: number): void {
    if (!this.options.loop || realSlideCount <= 1) return;
    
    const slides = Array.from(this.wrapper.children);
    const slidesToRemove = slides.filter(
      (_, index) => index < this.slidesPerView || index >= this.slidesPerView + realSlideCount
    );
    
    slidesToRemove.forEach(slide => slide.remove());
  }

  getAdjustedIndex(index: number, realSlideCount: number): number {
    if (!this.options.loop || realSlideCount <= 1) return index;
    
    const offset = this.slidesPerView;
    let realIndex = index - offset;
    
    if (realIndex < 0) {
      realIndex += realSlideCount;
    } else if (realIndex >= realSlideCount) {
      realIndex -= realSlideCount;
    }
    
    return realIndex;
  }

  handleSlideChange(realSlideCount: number): void {
    if (!this.options.loop || realSlideCount <= 1) return;
    
    const offset = this.slidesPerView;
    const realSlidesStart = offset;
    const realSlidesEnd = offset + realSlideCount - 1;
    
    if (this.slider.currentIndex < offset) {
      const jumpIndex = realSlidesEnd - (offset - this.slider.currentIndex) + 1;
      this.slider.jumpToSlide(jumpIndex);
    } else if (this.slider.currentIndex > realSlidesEnd) {
      const jumpIndex = realSlidesStart + (this.slider.currentIndex - realSlidesEnd) - 1;
      this.slider.jumpToSlide(jumpIndex);
    }
  }
}
