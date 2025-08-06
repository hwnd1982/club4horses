import "./styles.scss"

export { Slider } from "./lib/slider";
export type { SliderOptions, SlideEvent } from "./lib/types";

// export type SliderOptions = {
//   loop?: boolean;
//   autoplay?: boolean;
//   autoplayInterval?: number;
//   initBreakpoint?: number;
//   speed?: number;
//   navigation?: {
//     nextEl?: string | HTMLElement;
//     prevEl?: string | HTMLElement;
//   };
//   pagination?: {
//     el?: string | HTMLElement;
//     type?: 'bullets' | 'fraction';
//   };
// };

// export type SlideEvent = 'init' | 'slideChange' | 'dragStart' | 'dragEnd' | 'breakpointChange' | 'destroy' | 'paginationUpdate' | 'resize';

// export class Slider {
//   private readonly container: HTMLElement;
//   private wrapper: HTMLElement;
//   private slides: HTMLElement[];
//   private readonly options: {
//     loop: boolean;
//     autoplay: boolean;
//     autoplayInterval: number;
//     initBreakpoint?: number;
//     speed: number;
//     navigation?: {
//       nextEl?: string | HTMLElement;
//       prevEl?: string | HTMLElement;
//     };
//     pagination?: {
//       el?: string | HTMLElement;
//       type?: 'bullets' | 'fraction';
//     };
//   };
  
//   private currentIndex = 0;
//   private isDragging = false;
//   private startPosX = 0;
//   private currentTranslate = 0;
//   private prevTranslate = 0;
//   private autoplayTimeout: number | null = null;
//   public isEnabled = false;
//   private resizeObserver: ResizeObserver | null = null;
//   private slidePositions: number[] = [];
//   private nextButton: HTMLElement | null = null;
//   private prevButton: HTMLElement | null = null;
//   private paginationContainer: HTMLElement | null = null;
//   private paginationBullets: HTMLElement[] = [];
//   private slideChangedDuringDrag = false;
//   private realSlideCount = 0;
//   private slidesPerView = 1;
//   private isTransitioning = false;
//   private readonly eventListeners: Record<SlideEvent, ((slider: Slider) => void)[]> = {
//     init: [],
//     slideChange: [],
//     dragStart: [],
//     dragEnd: [],
//     breakpointChange: [],
//     destroy: [],
//     paginationUpdate: [],
//     resize: []
//   };

//   private readonly ACTIVE_CLASS = 'slider-active';
//   private readonly TRANSLATING_CLASS = 'slider-translating';
//   private readonly SLIDE_ACTIVE_CLASS = 'slider-slide-active';
//   private readonly BULLET_ACTIVE_CLASS = 'slider-pagination-bullet-active';
//   private readonly PULL_BACK_OFFSET = 75;

//   constructor(selector: string | HTMLElement, options: SliderOptions = {}) {
//     const containerElement = typeof selector === 'string' 
//       ? document.querySelector(selector)
//       : selector;

//     if (!containerElement || !(containerElement instanceof HTMLElement)) {
//       throw new Error('Invalid slider container');
//     }

//     const wrapperElement = containerElement.querySelector('.slider-wrapper');
//     if (!wrapperElement || !(wrapperElement instanceof HTMLElement)) {
//       throw new Error('Slider wrapper not found');
//     }

//     this.container = containerElement;
//     this.wrapper = wrapperElement;
    
    
//     const originalSlides = Array.from(wrapperElement.children).filter(
//       (child): child is HTMLElement => child instanceof HTMLElement
//     );
    
//     this.realSlideCount = originalSlides.length;
//     this.slides = [...originalSlides]; 

//     this.options = {
//       loop: false,
//       autoplay: false,
//       autoplayInterval: 4000,
//       speed: 400,
//       ...options
//     };

//     this.init();
//   }

//   private init(): void {
//     if (this.options.initBreakpoint === undefined) {
//       this.enableSlider();
//     } else {
//       this.checkBreakpoint();
//     }
    
//     this.initResizeObserver();
//     this.emit('init', this);
//   }

//   private initResizeObserver(): void {
//     let resizeTimeout: number | null = null;
//     this.resizeObserver = new ResizeObserver(() => {
//       if (resizeTimeout) {
//         clearTimeout(resizeTimeout);
//       }

//       resizeTimeout = window.setTimeout(() => {
//         this.handleResize();
//         resizeTimeout = null;
//       }, 100);
//     });
    
//     this.resizeObserver.observe(this.container);
//   }

//   private handleResize(): void {
//     this.checkBreakpoint();
    
//     if (!this.isEnabled) return;

//     const currentRealIndex = this.getRealIndex();

//     if (this.options.loop) {
//       this.cleanUpLoopSlides();
//     }

//     this.slides = Array.from(this.wrapper.children).filter(
//       (child): child is HTMLElement => child instanceof HTMLElement
//     );
    
//     this.slidesPerView = this.calculateSlidesPerView();
    
//     if (this.options.loop) {
//       this.prepareLoopSlides();
//     }
    
//     this.calculateSlidePositions();
    
//     if (this.options.loop) {
//       this.currentIndex = currentRealIndex + this.slidesPerView;
//     } else {
//       this.currentIndex = Math.min(currentRealIndex, this.slides.length - 1);
//     }
    
//     this.jumpToSlide(this.currentIndex);
//     this.updateActiveSlide();
//     this.updatePagination();
//     this.emit('resize', this);
//     this.updateNavigationButtons();
//     this.checkBreakpoint();
//   }

//   private calculateSlidesPerView(): number {
//     if (!this.slides.length || !this.isEnabled) return 1;
    
//     const containerWidth = this.container.offsetWidth;
//     const firstSlide = this.slides[0];
    
//     if (!firstSlide) return 1;
    
//     const slideWidth = firstSlide.offsetWidth;

//     return Math.max(1, Math.floor(containerWidth / slideWidth));
//   }

//   private prepareLoopSlides(): void {
//     if (!this.options.loop || this.realSlideCount <= 1) return;
    
//     this.slidesPerView = this.calculateSlidesPerView();
//     const clonesNeeded = Math.max(2, this.slidesPerView);
//     const startClones = this.slides.slice(-clonesNeeded).map(el => el.cloneNode(true) as HTMLElement);
//     const endClones = this.slides.slice(0, clonesNeeded).map(el => el.cloneNode(true) as HTMLElement);
    
//     startClones.forEach(clone => this.wrapper.prepend(clone));
//     endClones.forEach(clone => this.wrapper.appendChild(clone));
    
//     this.slides = [...startClones, ...this.slides, ...endClones]; 
//     this.currentIndex = clonesNeeded;
//     this.updateLazyLoad();
//   }

//   private cleanUpLoopSlides(): void {
//     if (!this.options.loop || this.realSlideCount <= 1) return;
    
//     const slidesToRemove = this.slides.filter(
//       (_, index) => index < this.slidesPerView || index >= this.slidesPerView + this.realSlideCount
//     );
    
//     slidesToRemove.forEach(slide => slide.remove());
    
//     this.slides = Array.from(this.wrapper.children).filter(
//       (child): child is HTMLElement => child instanceof HTMLElement
//     );
//   }

//   private calculateSlidePositions(): void {
//     if (!this.isEnabled) return;
    
//     this.slidePositions = [];
//     let position = 0;
    
//     for (const slide of this.slides) {
//       this.slidePositions.push(position);
//       position += slide.offsetWidth;
//     }
    
//     this.currentTranslate = this.slidePositions[this.currentIndex];
//     this.updatePosition();
//   }

//   private checkBreakpoint(): void {
//     if (this.options.initBreakpoint === undefined) return;
    
//     const shouldBeEnabled = window.innerWidth <= this.options.initBreakpoint;
    
//     if (shouldBeEnabled && !this.isEnabled) {
//       this.enableSlider();
//     } else if (!shouldBeEnabled && this.isEnabled) {
//       this.disableSlider();
//     }
//   }

//   private setupNavigation(): void {
//     if (!this.options.navigation) return;
    
//     if (this.options.navigation.nextEl) {
//       this.nextButton = this.resolveElement(this.options.navigation.nextEl);
//       if (this.nextButton) {
//         this.nextButton.addEventListener('click', this.slideNext);
//       }
//     }
    
//     if (this.options.navigation.prevEl) {
//       this.prevButton = this.resolveElement(this.options.navigation.prevEl);
//       if (this.prevButton) {
//         this.prevButton.addEventListener('click', this.slidePrev);
//       }
//     }
//   }

//   private setupPagination(): void {
//     if (!this.options.pagination || !this.options.pagination.el) return;
    
//     this.paginationContainer = this.resolveElement(this.options.pagination.el);
//     if (!this.paginationContainer) return;
    
//     this.paginationContainer.innerHTML = '';
    
//     const slideCount = this.realSlideCount;
    
//     if (this.options.pagination.type === 'bullets') {
//       this.paginationBullets = [];
//       for (let i = 0; i < slideCount; i++) {
//         const bullet = document.createElement('button');
//         bullet.className = 'slider-pagination-bullet';
//         bullet.addEventListener('click', () => this.slideTo(i));
//         this.paginationContainer.appendChild(bullet);
//         this.paginationBullets.push(bullet);
//       }
//       this.updatePagination();
//     } else {
//       const fraction = document.createElement('div');
//       fraction.className = 'slider-pagination-fraction';
//       fraction.innerHTML = `<span class="current">1</span> / <span class="total">${slideCount}</span>`;
//       this.paginationContainer.appendChild(fraction);
//       this.updatePagination();
//     }
//   }

//   private resolveElement(element: string | HTMLElement): HTMLElement | null {
//     if (typeof element === 'string') {
//       const el = document.querySelector(element);
//       return el instanceof HTMLElement ? el : null;
//     }
//     return element;
//   }

//   private updatePagination(): void {
//     if (!this.options.pagination || !this.paginationContainer) return;
    
//     const realIndex = this.getRealIndex();
    
//     if (this.options.pagination.type === 'bullets' && this.paginationBullets.length > 0) {
//       this.paginationBullets.forEach((bullet, index) => {
//         if (index === realIndex) {
//           bullet.classList.add(this.BULLET_ACTIVE_CLASS);
//         } else {
//           bullet.classList.remove(this.BULLET_ACTIVE_CLASS);
//         }
//       });
//     } else {
//       const currentSpan = this.paginationContainer.querySelector('.current');
//       if (currentSpan) {
//         currentSpan.textContent = (realIndex + 1).toString();
//       }
//     }
    
//     this.emit('paginationUpdate', this);
//   }

//   private getRealIndex(): number {
//     if (!this.options.loop || this.realSlideCount <= 1) {
//       return this.currentIndex;
//     }
    
//     const offset = this.slidesPerView;
//     let realIndex = this.currentIndex - offset;
    
//     if (realIndex < 0) {
//       realIndex += this.realSlideCount;
//     } else if (realIndex >= this.realSlideCount) {
//       realIndex -= this.realSlideCount;
//     }
    
//     return realIndex;
//   }

//   private updateActiveSlide(): void {
//     this.slides.forEach((slide, index) => {
//       if (index === this.currentIndex) {
//         slide.classList.add(this.SLIDE_ACTIVE_CLASS);
//       } else {
//         slide.classList.remove(this.SLIDE_ACTIVE_CLASS);
//       }
//     });
//   }

//   private enableSlider(): void {
//     if (this.isEnabled) return;

//     this.isEnabled = true;
//     this.container.classList.add(this.ACTIVE_CLASS);
//     this.container.style.overflow = 'hidden';
//     this.wrapper.style.display = 'flex';
//     this.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
//     this.slides.forEach(slide => {
//       slide.style.flexShrink = '0';
//     });
    
//     if (this.options.loop) {
//       this.prepareLoopSlides();
//     }
    
//     this.wrapper.addEventListener('touchstart', this.handleDragStart);
//     this.wrapper.addEventListener('touchmove', this.handleDragMove);
//     this.wrapper.addEventListener('touchend', this.handleDragEnd);
//     this.wrapper.addEventListener('mousedown', this.handleDragStart);
//     window.addEventListener('mousemove', this.handleDragMove);
//     window.addEventListener('mouseup', this.handleDragEnd);
//     window.addEventListener('mouseleave', this.handleDragEnd);
    
//     this.setupNavigation();
//     this.setupPagination();
//     this.calculateSlidePositions();
//     this.updateActiveSlide();
    
//     if (this.options.autoplay) {
//       this.startAutoplay();
//     }
    
//     this.updateNavigationButtons();
//     this.emit('breakpointChange', this);
//   }

//   private disableSlider(): void {
//     if (!this.isEnabled) return;

//     this.isEnabled = false;
//     this.container.classList.remove(this.ACTIVE_CLASS);
//     this.container.classList.remove(this.TRANSLATING_CLASS);
    
//     if (this.nextButton) {
//       this.nextButton.removeEventListener('click', this.slideNext);
//       this.nextButton = null;
//     }
    
//     if (this.prevButton) {
//       this.prevButton.removeEventListener('click', this.slidePrev);
//       this.prevButton = null;
//     }
    
//     if (this.paginationContainer) {
//       this.paginationContainer.innerHTML = '';
//       this.paginationBullets = [];
//       this.paginationContainer = null;
//     }
    
//     if (this.options.loop) {
//       this.cleanUpLoopSlides();
//     }
    
//     this.wrapper.removeEventListener('touchstart', this.handleDragStart);
//     this.wrapper.removeEventListener('touchmove', this.handleDragMove);
//     this.wrapper.removeEventListener('touchend', this.handleDragEnd);
//     this.wrapper.removeEventListener('mousedown', this.handleDragStart);
//     window.removeEventListener('mousemove', this.handleDragMove);
//     window.removeEventListener('mouseup', this.handleDragEnd);
//     window.removeEventListener('mouseleave', this.handleDragEnd);

//     this.container.style.overflow = '';
//     this.wrapper.style.display = '';
//     this.wrapper.style.transition = '';
//     this.wrapper.style.transform = '';
//     this.slides.forEach(slide => {
//       slide.style.flexShrink = '';
//       slide.classList.remove(this.SLIDE_ACTIVE_CLASS);
//     });
    
//     this.stopAutoplay();
//     this.emit('breakpointChange', this);
//   }

//   private getPositionX(event: MouseEvent | TouchEvent): number {
//     if (event instanceof MouseEvent) {
//       return event.clientX;
//     }
//     if (event.touches.length > 0) {
//       return event.touches[0].clientX;
//     }
//     return 0;
//   }

//   private handleDragStart = (event: MouseEvent | TouchEvent): void => {
//     if (event instanceof MouseEvent && event.button !== 0) return;
//     if (this.slidePositions.length === 0) return;
//     if (this.isTransitioning) return;
    
//     this.isDragging = true;
//     this.slideChangedDuringDrag = false;
//     this.startPosX = this.getPositionX(event);
//     this.wrapper.style.transition = 'none';
//     this.prevTranslate = this.currentTranslate;
//     this.stopAutoplay();
//     this.container.classList.add(this.TRANSLATING_CLASS);
    
//     event.preventDefault();
//     this.emit('dragStart', this);
//   };

//   private handleDragMove = (event: MouseEvent | TouchEvent): void => {
//     if (!this.isDragging || this.slidePositions.length === 0) return;
    
//     const currentPosX = this.getPositionX(event);
//     const diffX = currentPosX - this.startPosX;

//     this.currentTranslate = this.prevTranslate - diffX;
    
//     if (!this.options.loop) {
//       const minTranslate = 0;
//       const maxTranslate = this.slidePositions[this.slidePositions.length - 1];
      
//       this.currentTranslate = Math.max(
//         minTranslate - this.PULL_BACK_OFFSET, 
//         Math.min(
//           this.currentTranslate, 
//           maxTranslate + this.PULL_BACK_OFFSET
//         )
//       );
//     }
    
//     this.wrapper.style.transform = `translateX(${-this.currentTranslate}px)`;

//     this.updateActiveSlideDuringDrag();
//   };

//   private updateActiveSlideDuringDrag(): void {
//     let closestIndex = 0;
//     let minDistance = Math.abs(this.currentTranslate - this.slidePositions[0]);
    
//     for (let i = 1; i < this.slidePositions.length; i++) {
//       const distance = Math.abs(this.currentTranslate - this.slidePositions[i]);
//       if (distance < minDistance) {
//         minDistance = distance;
//         closestIndex = i;
//       }
//     }
    
    
//     if (closestIndex !== this.currentIndex) {
//       this.currentIndex = closestIndex;
//       this.updateActiveSlide();
//       this.updatePagination();
//       this.slideChangedDuringDrag = true;
//     }
//   }

//   private handleDragEnd = (): void => {
//     if (!this.isDragging || this.slidePositions.length === 0) return;
    
//     this.isDragging = false;
//     this.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
    
//     let targetIndex = this.currentIndex;
    
    
//     if (!this.slideChangedDuringDrag) {
//       const dragDistance = this.prevTranslate - this.currentTranslate;
//       const minSwipeDistance = 50;
      
//       if (Math.abs(dragDistance) > minSwipeDistance) {
//         const direction = Math.sign(dragDistance);
//         if (direction < 0) {
//           targetIndex = this.currentIndex + 1;
//         } else if (direction > 0) {
//           targetIndex = this.currentIndex - 1;
//         }
//       }
//     }
    
//     this.slideTo(targetIndex);
    
//     const cleanUpTransition = () => {
//       this.wrapper.removeEventListener('transitionend', cleanUpTransition);
//       this.container.classList.remove(this.TRANSLATING_CLASS);
//       this.updateNavigationButtons();
//     };
    
//     this.wrapper.addEventListener('transitionend', cleanUpTransition);
    
//     const cleanupTimeout = setTimeout(() => {
//       this.wrapper.removeEventListener('transitionend', cleanUpTransition);
//       this.container.classList.remove(this.TRANSLATING_CLASS);
//       clearTimeout(cleanupTimeout);
//       this.updateNavigationButtons();
//     }, this.options.speed + 100);
    
//     this.emit('dragEnd', this);
    
//     if (this.options.autoplay) {
//       this.startAutoplay();
//     }
//   };

//   private updatePosition(): void {
//     if (!this.isEnabled) return;

//     this.wrapper.style.transform = `translateX(${-this.currentTranslate}px)`;
//   }

//   private startAutoplay(): void {
//     this.stopAutoplay();
    
//     this.autoplayTimeout = window.setTimeout(() => {
//       this.slideNext();
//       this.startAutoplay();
//     }, this.options.autoplayInterval);
//   }

//   private stopAutoplay(): void {
//     if (this.autoplayTimeout) {
//       clearTimeout(this.autoplayTimeout);
//       this.autoplayTimeout = null;
//     }
//   }

//   public slideTo(index: number): void {
//     if (!this.isEnabled || this.slidePositions.length === 0) return;
//     if (this.isTransitioning) return;
    
//     this.isTransitioning = true;
    
//     let newIndex = index;
    
    
//     if (this.options.loop && this.realSlideCount > 1) {
//       const totalSlides = this.slides.length;
      
//       if (index < 0) {
//         newIndex = totalSlides + index;
//       } else if (index >= totalSlides) {
//         newIndex = index % totalSlides;
//       }
//     } else {
//       newIndex = Math.max(0, Math.min(index, this.slides.length - 1));
//     }
    
//     const prevIndex = this.currentIndex;
//     this.currentIndex = newIndex;
//     this.currentTranslate = this.slidePositions[this.currentIndex];
//     this.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
//     this.updatePosition();
//     this.container.classList.add(this.TRANSLATING_CLASS);
    
//     const handleTransitionEnd = () => {
//       this.wrapper.removeEventListener('transitionend', handleTransitionEnd);
//       this.container.classList.remove(this.TRANSLATING_CLASS);
//       this.isTransitioning = false;
      
      
//       if (this.options.loop && this.realSlideCount > 1) {
//         const offset = this.slidesPerView;
//         const realSlidesStart = offset;
//         const realSlidesEnd = offset + this.realSlideCount - 1;
        
//         if (this.currentIndex < offset) {
          
//           const jumpIndex = realSlidesEnd - (offset - this.currentIndex) + 1;
//           this.jumpToSlide(jumpIndex);
//         } else if (this.currentIndex > realSlidesEnd) {
          
//           const jumpIndex = realSlidesStart + (this.currentIndex - realSlidesEnd) - 1;
//           this.jumpToSlide(jumpIndex);
//         }
//       }
//     };
    
//     this.wrapper.addEventListener('transitionend', handleTransitionEnd);
    
//     const transitionTimeout = setTimeout(() => {
//       this.wrapper.removeEventListener('transitionend', handleTransitionEnd);
//       this.container.classList.remove(this.TRANSLATING_CLASS);
//       this.isTransitioning = false;
//       clearTimeout(transitionTimeout);
//     }, this.options.speed + 100);
    
//     this.updateActiveSlide();
//     this.updatePagination();
    
//     if (prevIndex !== this.currentIndex) {
//       this.emit('slideChange', this);
//     }

//     this.updateNavigationButtons(); 
//   }

//   private updateNavigationButtons(): void {
//     if (!this.isEnabled || !this.options.navigation) return;
    
//     if (this.options.loop) {
//       if (this.prevButton) this.prevButton.removeAttribute("disabled");
//       if (this.nextButton) this.nextButton.removeAttribute("disabled");
//       return;
//     }

//     const isStart = this.currentIndex === 0;
//     const isEnd = this.currentIndex >= this.slides.length - this.slidesPerView;

//     if (this.prevButton) {
//       if (isStart) {
//         this.prevButton.setAttribute("disabled", "");
//       } else {
//         this.prevButton.removeAttribute("disabled");
//       } 
//     }

//     if (this.nextButton) {
//       if (isEnd) {
//         this.nextButton.setAttribute("disabled", "");
//       } else {
//         this.nextButton.removeAttribute("disabled");
//       }
//     } 
//   }
//   private updateLazyLoad(): void {
//     if (typeof window !== 'undefined' && window.store?.lazyload) {
//       requestAnimationFrame(() => {
//         window.store.lazyload.update();
//       });
//     }
//   }

//   private jumpToSlide(index: number): void {
//     this.currentIndex = index;
//     this.currentTranslate = this.slidePositions[this.currentIndex];
//     this.wrapper.style.transition = 'none';
//     this.updatePosition();
    
//     setTimeout(() => {
//       this.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
//       this.updateActiveSlide();
//       this.updatePagination();
//     }, 10);
//   }

//   public slideNext = (): void => {
//     this.slideTo(this.currentIndex + 1);
//   };

//   public slidePrev = (): void => {
//     this.slideTo(this.currentIndex - 1);
//   };

//   public on(event: 'init', callback: (slider: Slider) => void): void;
//   public on(event: 'slideChange', callback: (slider: Slider) => void): void;
//   public on(event: 'dragStart', callback: (slider: Slider) => void): void;
//   public on(event: 'dragEnd', callback: (slider: Slider) => void): void;
//   public on(event: 'breakpointChange', callback: (slider: Slider) => void): void;
//   public on(event: 'destroy', callback: (slider: Slider) => void): void;
//   public on(event: 'paginationUpdate', callback: (slider: Slider) => void): void;
//   public on(event: 'resize', callback: (slider: Slider) => void): void;
//   public on(event: SlideEvent, callback: (slider: Slider) => void): void {
//     this.eventListeners[event].push(callback);
//   }

//   private emit(event: 'init', slider: Slider): void;
//   private emit(event: 'slideChange', slider: Slider): void;
//   private emit(event: 'dragStart', slider: Slider): void;
//   private emit(event: 'dragEnd', slider: Slider): void;
//   private emit(event: 'breakpointChange', slider: Slider): void;
//   private emit(event: 'destroy', slider: Slider): void;
//   private emit(event: 'paginationUpdate', slider: Slider): void;
//   private emit(event: 'resize', slider: Slider): void;
//   private emit(event: SlideEvent, slider: Slider): void {
//     this.eventListeners[event].forEach(callback => callback(slider));
//   }

//   public destroy(): void {
//     this.disableSlider();
    
//     if (this.resizeObserver) {
//       this.resizeObserver.disconnect();
//       this.resizeObserver = null;
//     }
    
//     this.emit('destroy', this);
//   }
// }
