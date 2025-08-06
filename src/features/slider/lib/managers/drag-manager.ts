import { SliderCore } from "../slider-core";
import { PULL_BACK_OFFSET, TRANSLATING_CLASS } from "../types";

export class DragManager {
  private isDragging = false;
  private startPosX = 0;
  private prevTranslate = 0;
  private slideChangedDuringDrag = false;
  private isEnabled = false;

  constructor(
    private slider: SliderCore,
    private wrapper: HTMLElement,
    private options: { speed: number }
  ) {}

  enable(): void {
    if (this.isEnabled) return;
    this.isEnabled = true;
    
    this.wrapper.addEventListener('touchstart', this.handleDragStart);
    this.wrapper.addEventListener('touchmove', this.handleDragMove);
    this.wrapper.addEventListener('touchend', this.handleDragEnd);
    this.wrapper.addEventListener('mousedown', this.handleDragStart);
  }

  disable(): void {
    if (!this.isEnabled) return;
    this.isEnabled = false;
    
    this.wrapper.removeEventListener('touchstart', this.handleDragStart);
    this.wrapper.removeEventListener('touchmove', this.handleDragMove);
    this.wrapper.removeEventListener('touchend', this.handleDragEnd);
    this.wrapper.removeEventListener('mousedown', this.handleDragStart);
    
    window.removeEventListener('mousemove', this.handleDragMove);
    window.removeEventListener('mouseup', this.handleDragEnd);
    window.removeEventListener('mouseleave', this.handleDragEnd);
  }

  private bindWindowEvents(): void {
    window.addEventListener('mousemove', this.handleDragMove);
    window.addEventListener('mouseup', this.handleDragEnd);
    window.addEventListener('mouseleave', this.handleDragEnd);
  }

  private unbindWindowEvents(): void {
    window.removeEventListener('mousemove', this.handleDragMove);
    window.removeEventListener('mouseup', this.handleDragEnd);
    window.removeEventListener('mouseleave', this.handleDragEnd);
  }

  private getPositionX(event: MouseEvent | TouchEvent): number {
    if (event instanceof MouseEvent) return event.clientX;
    if (event.touches[0]) return event.touches[0].clientX;
    return 0;
  }

  private handleDragStart = (event: MouseEvent | TouchEvent): void => {
    if (event instanceof MouseEvent && event.button !== 0) return;
    if (this.slider.slidePositions.length === 0) return;
    if (this.slider.isTransitioning) return;
    
    this.isDragging = true;
    this.slideChangedDuringDrag = false;
    this.startPosX = this.getPositionX(event);
    this.wrapper.style.transition = 'none';
    this.prevTranslate = this.slider.currentTranslate;
    this.slider.stopAutoplay();
    this.slider.container.classList.add(TRANSLATING_CLASS);
    this.bindWindowEvents();
    this.slider.emit('dragStart');
    
    event.preventDefault();
  };

  private handleDragMove = (event: MouseEvent | TouchEvent): void => {
    if (!this.isDragging || this.slider.slidePositions.length === 0) return;
    
    const currentPosX = this.getPositionX(event);
    const diffX = currentPosX - this.startPosX;
    this.slider.currentTranslate = this.prevTranslate - diffX;
    
    if (!this.slider.options.loop) {
      const minTranslate = 0;
      const maxTranslate = this.slider.slidePositions[this.slider.slidePositions.length - 1];
      
      this.slider.currentTranslate = Math.max(
        minTranslate - PULL_BACK_OFFSET, 
        Math.min(
          this.slider.currentTranslate, 
          maxTranslate + PULL_BACK_OFFSET
        )
      );
    }
    
    this.wrapper.style.transform = `translateX(${-this.slider.currentTranslate}px)`;
    this.updateActiveSlideDuringDrag();
  };

  private updateActiveSlideDuringDrag(): void {
    let closestIndex = 0;
    let minDistance = Math.abs(this.slider.currentTranslate - this.slider.slidePositions[0]);
    
    for (let i = 1; i < this.slider.slidePositions.length; i++) {
      const distance = Math.abs(this.slider.currentTranslate - this.slider.slidePositions[i]);
      if (distance < minDistance) {
        minDistance = distance;
        closestIndex = i;
      }
    }
    
    if (closestIndex !== this.slider.currentIndex) {
      this.slider.currentIndex = closestIndex;
      this.slider.updateActiveSlide();
      this.slider.updatePagination();
      this.slideChangedDuringDrag = true;
    }
  }

  private handleDragEnd = (): void => {
    if (!this.isDragging || this.slider.slidePositions.length === 0) return;
    
    this.isDragging = false;
    this.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
    this.unbindWindowEvents();
    
    let targetIndex = this.slider.currentIndex;
    
    if (!this.slideChangedDuringDrag) {
      const dragDistance = this.prevTranslate - this.slider.currentTranslate;
      const minSwipeDistance = 50;
      
      if (Math.abs(dragDistance) > minSwipeDistance) {
        const direction = Math.sign(dragDistance);
        targetIndex = direction < 0 
          ? this.slider.currentIndex + 1 
          : this.slider.currentIndex - 1;
      }
    }
    
    this.slider.slideTo(targetIndex);
    this.slider.emit('dragEnd');
  };

  destroy(): void {
    this.disable();
  }
}
