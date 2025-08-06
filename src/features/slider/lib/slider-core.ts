import { SliderOptions } from "./types";
import { AutoplayManager } from "./managers/autoplay-manager";
import { BreakpointManager } from "./managers/breakpoint-manager";
import { DragManager } from "./managers/drag-manager";
import { LoopManager } from "./managers/loop-manager";
import { NavigationManager } from "./managers/navigation-manager";
import { PaginationManager } from "./managers/pagination-manager";
import { ResizeManager } from "./managers/resize-manager";
import { TransitionManager } from "./managers/transition-manager";
import { PositionManager } from "./managers/position-manager";
import { StateManager } from "./managers/state-manager";
import { DomManager } from "./managers/dom-manager";

export class SliderCore {
  wrapper: HTMLElement;
  slides: HTMLElement[] = [];
  realSlideCount: number;
  slidesPerView = 1;
  currentIndex = 0;
  currentTranslate = 0;
  slidePositions: number[] = [];
  isTransitioning = false;
  isEnabled = false;

  readonly autoplayManager: AutoplayManager;
  readonly breakpointManager: BreakpointManager;
  readonly dragManager: DragManager;
  readonly loopManager: LoopManager;
  readonly navigationManager: NavigationManager;
  readonly paginationManager: PaginationManager;
  readonly resizeManager: ResizeManager;
  readonly transitionManager: TransitionManager;
  readonly positionManager: PositionManager;
  readonly stateManager: StateManager;
  readonly domManager: DomManager;

  constructor(
    public container: HTMLElement,
    public options: SliderOptions
  ) {
    const wrapper = container.querySelector('.slider-wrapper');
    if (!wrapper || !(wrapper instanceof HTMLElement)) {
      throw new Error('Slider wrapper not found');
    }

    this.wrapper = wrapper;
    const originalSlides = Array.from(wrapper.children).filter(
      (child): child is HTMLElement => child instanceof HTMLElement
    );
    
    this.realSlideCount = originalSlides.length;
    this.slides = [...originalSlides];

    this.options = {
      loop: false,
      autoplay: false,
      autoplayInterval: 4000,
      speed: 400,
      ...options
    };

    // Инициализация менеджеров
    this.autoplayManager = new AutoplayManager(this, {
      autoplay: this.options.autoplay ?? false,
      autoplayInterval: this.options.autoplayInterval ?? 4000
    });

    this.breakpointManager = new BreakpointManager(this, this.options);
    this.dragManager = new DragManager(this, this.wrapper, { 
      speed: this.options.speed ?? 400 
    });

    this.loopManager = new LoopManager(this, this.wrapper, { 
      loop: this.options.loop ?? false 
    });

    this.navigationManager = new NavigationManager(this, { 
      navigation: this.options.navigation 
    });

    this.paginationManager = new PaginationManager(this, { 
      pagination: this.options.pagination 
    });

    this.resizeManager = new ResizeManager(
      this, 
      this.container, 
      this.breakpointManager
    );

    this.transitionManager = new TransitionManager(this, {
      speed: this.options.speed ?? 400,
      loop: this.options.loop ?? false
    });

    this.positionManager = new PositionManager(this);
    this.stateManager = new StateManager(this);
    this.domManager = new DomManager(this);
  }

  slideTo(index: number): void {
    this.transitionManager.slideTo(index);
  }

  slideNext = (): void => {
    this.transitionManager.slideTo(this.currentIndex + 1);
  };

  slidePrev = (): void => {
    this.transitionManager.slideTo(this.currentIndex - 1);
  };

  jumpToSlide(index: number): void {
    this.transitionManager.jumpToSlide(index);
  }

  calculateSlidePositions(): void {
    this.positionManager.calculateSlidePositions();
  }

  updatePosition(): void {
    this.positionManager.updatePosition();
  }

  calculateSlidesPerView(): number {
    return this.positionManager.calculateSlidesPerView();
  }

  updateActiveSlide(): void {
    this.stateManager.updateActiveSlide();
  }

  getRealIndex(): number {
    return this.stateManager.getRealIndex();
  }

  updateLazyLoad(): void {
    this.stateManager.updateLazyLoad();
  }

  handleResize(): void {
    if (!this.isEnabled) return;

    const currentRealIndex = this.getRealIndex();
    this.slidesPerView = this.calculateSlidesPerView();
    
    if (this.options.loop) {
      this.loopManager.cleanUpLoopSlides(this.realSlideCount);
      this.slides = Array.from(this.wrapper.children) as HTMLElement[];
      this.loopManager.prepareLoopSlides(this.realSlideCount);
      this.slides = Array.from(this.wrapper.children) as HTMLElement[];
      this.currentIndex = currentRealIndex + this.slidesPerView;
    } else {
      this.slides = Array.from(this.wrapper.children) as HTMLElement[];
      this.currentIndex = Math.min(currentRealIndex, this.slides.length - 1);
    }
    
    this.calculateSlidePositions();
    this.jumpToSlide(this.currentIndex);
    this.updateActiveSlide();
    this.updatePagination();
    this.emit('resize');
    this.navigationManager.updateButtons();
  }

  enable(): void {
    if (this.isEnabled) return;
    this.isEnabled = true;
    
    this.domManager.prepareDomForSlider();
    
    this.dragManager.enable();
    this.navigationManager.enable();
    this.paginationManager.enable();
    
    if (this.options.loop) {
      this.loopManager.prepareLoopSlides(this.realSlideCount);
      this.slides = Array.from(this.wrapper.children) as HTMLElement[];
      this.slidesPerView = this.calculateSlidesPerView();
      this.currentIndex = this.slidesPerView;
    }
    
    this.calculateSlidePositions();
    this.updateActiveSlide();
    
    if (this.options.autoplay) {
      this.autoplayManager.enable();
    }
    
    this.navigationManager.updateButtons();
    this.emit('breakpointChange');
  }

  disable(): void {
    if (!this.isEnabled) return;
    this.isEnabled = false;
    
    this.autoplayManager.disable();
    this.dragManager.disable();
    this.navigationManager.disable();
    this.paginationManager.disable();
    
    this.domManager.resetDomState();
    
    if (this.options.loop) {
      this.loopManager.cleanUpLoopSlides(this.realSlideCount);
      this.slides = Array.from(this.wrapper.children) as HTMLElement[];
    }
    
    this.emit('breakpointChange');
  }

  stopAutoplay(): void {
    this.autoplayManager.stop();
  }

  startAutoplay(): void {
    this.autoplayManager.start();
  }

  updatePagination(): void {
    this.paginationManager.update();
  }

  emit(event: string): void {}

  destroy(): void {
    this.disable();
    this.dragManager.destroy();
    this.navigationManager.destroy();
    this.paginationManager.destroy();
    this.autoplayManager.destroy();
    this.resizeManager.destroy();
    this.emit('destroy');
  }
}


// import { ACTIVE_CLASS, SLIDE_ACTIVE_CLASS, SlideEvent, TRANSLATING_CLASS } from "./types";
// import { AutoplayManager } from "./managers/autoplay-manager";
// import { BreakpointManager } from "./managers/breakpoint-manager";
// import { DragManager } from "./managers/drag-manager";
// import { LoopManager } from "./managers/loop-manager";
// import { NavigationManager } from "./managers/navigation-manager";
// import { PaginationManager } from "./managers/pagination-manager";
// import { ResizeManager } from "./managers/resize-manager";
// import { SliderOptions } from "./types";

// export class SliderCore {
//   wrapper: HTMLElement;
//   slides: HTMLElement[] = [];
//   realSlideCount: number;
//   slidesPerView = 1;
//   currentIndex = 0;
//   currentTranslate = 0;
//   slidePositions: number[] = [];
//   isTransitioning = false;
//   isEnabled = false;

//   readonly autoplayManager: AutoplayManager;
//   readonly breakpointManager: BreakpointManager;
//   readonly dragManager: DragManager;
//   readonly loopManager: LoopManager;
//   readonly navigationManager: NavigationManager;
//   readonly paginationManager: PaginationManager;
//   readonly resizeManager: ResizeManager;

//   constructor(
//     public container: HTMLElement,
//     public options: SliderOptions
//   ) {
//     const wrapper = container.querySelector('.slider-wrapper');
//     if (!wrapper || !(wrapper instanceof HTMLElement)) {
//       throw new Error('Slider wrapper not found');
//     }

//     this.wrapper = wrapper;
//     const originalSlides = Array.from(wrapper.children).filter(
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

//     this.autoplayManager = new AutoplayManager(this, {
//       autoplay: this.options.autoplay ?? false,
//       autoplayInterval: this.options.autoplayInterval ?? 4000
//     });

//     this.breakpointManager = new BreakpointManager(this, this.options);
//     this.dragManager = new DragManager(this, this.wrapper, { 
//       speed: this.options.speed ?? 400 
//     });

//     this.loopManager = new LoopManager(this, this.wrapper, { 
//       loop: this.options.loop ?? false 
//     });

//     this.navigationManager = new NavigationManager(this, { 
//       navigation: this.options.navigation 
//     });

//     this.paginationManager = new PaginationManager(this, { 
//       pagination: this.options.pagination 
//     });

//     this.resizeManager = new ResizeManager(
//       this, 
//       this.container, 
//       this.breakpointManager
//     );
//   }

//   calculateSlidesPerView(): number {
//     if (!this.slides.length || !this.isEnabled) return 1;
    
//     const containerWidth = this.container.offsetWidth;
//     const firstSlide = this.slides[0];
    
//     if (!firstSlide) return 1;
    
//     const slideWidth = firstSlide.offsetWidth;

//     return Math.max(1, Math.floor(containerWidth / slideWidth));
//   }

//   calculateSlidePositions(): void {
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

//   updatePosition(): void {
//     if (!this.isEnabled) return;
//     this.wrapper.style.transform = `translateX(${-this.currentTranslate}px)`;
//   }

//   jumpToSlide(index: number): void {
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

//   slideTo(index: number): void {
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
//     this.container.classList.add(TRANSLATING_CLASS);
    
//     const handleTransitionEnd = () => {
//       this.wrapper.removeEventListener('transitionend', handleTransitionEnd);
//       this.container.classList.remove(TRANSLATING_CLASS);
//       this.isTransitioning = false;
      
//       if (this.options.loop && this.realSlideCount > 1) {
//         this.loopManager.handleSlideChange(this.realSlideCount);
//       }
//     };
    
//     this.wrapper.addEventListener('transitionend', handleTransitionEnd);
    
//     const transitionTimeout = setTimeout(() => {
//       this.wrapper.removeEventListener('transitionend', handleTransitionEnd);
//       this.container.classList.remove(TRANSLATING_CLASS);
//       this.isTransitioning = false;
//       clearTimeout(transitionTimeout);
//     }, this.options.speed + 100);
    
//     this.updateActiveSlide();
//     this.updatePagination();
    
//     if (prevIndex !== this.currentIndex) {
//       this.emit('slideChange');
//     }

//     this.navigationManager.updateButtons();
//   }

//   slideNext = (): void => {
//     this.slideTo(this.currentIndex + 1);
//   };

//   slidePrev = (): void => {
//     this.slideTo(this.currentIndex - 1);
//   };

//   updateActiveSlide(): void {
//     this.slides.forEach((slide, index) => {
//       if (index === this.currentIndex) {
//         slide.classList.add(SLIDE_ACTIVE_CLASS);
//       } else {
//         slide.classList.remove(SLIDE_ACTIVE_CLASS);
//       }
//     });
//   }

//   getRealIndex(): number {
//     return this.loopManager.getAdjustedIndex(
//       this.currentIndex,
//       this.realSlideCount
//     );
//   }

//   updatePagination(): void {
//     this.paginationManager.update();
//   }

//   updateLazyLoad(): void {
//     if (typeof window !== 'undefined' && window.store?.lazyload) {
//       requestAnimationFrame(() => {
//         window.store.lazyload.update();
//       });
//     }
//   }

//   stopAutoplay(): void {
//     this.autoplayManager.stop();
//   }

//   startAutoplay(): void {
//     this.autoplayManager.start();
//   }

//   handleResize(): void {
//     if (!this.isEnabled) return;

//     const currentRealIndex = this.getRealIndex();
//     this.slidesPerView = this.calculateSlidesPerView();
    
//     if (this.options.loop) {
//       this.loopManager.cleanUpLoopSlides(this.realSlideCount);
//       this.slides = Array.from(this.wrapper.children) as HTMLElement[];
//       this.loopManager.prepareLoopSlides(this.realSlideCount);
//       this.slides = Array.from(this.wrapper.children) as HTMLElement[];
//       this.currentIndex = currentRealIndex + this.slidesPerView;
//     } else {
//       this.slides = Array.from(this.wrapper.children) as HTMLElement[];
//       this.currentIndex = Math.min(currentRealIndex, this.slides.length - 1);
//     }
    
//     this.calculateSlidePositions();
//     this.jumpToSlide(this.currentIndex);
//     this.updateActiveSlide();
//     this.updatePagination();
//     this.emit('resize');
//     this.navigationManager.updateButtons();
//   }

//   enable(): void {
//     if (this.isEnabled) return;
//     this.isEnabled = true;
    
//     this.container.classList.add(ACTIVE_CLASS);
//     this.container.style.overflow = 'hidden';
//     this.wrapper.style.display = 'flex';
//     this.wrapper.style.transition = `transform ${this.options.speed}ms ease-out`;
    
//     this.slides.forEach(slide => {
//       slide.style.flexShrink = '0';
//       slide.classList.remove(SLIDE_ACTIVE_CLASS);
//     });
    
//     this.dragManager.enable();
//     this.navigationManager.enable();
//     this.paginationManager.enable();
    
//     if (this.options.loop) {
//       this.loopManager.prepareLoopSlides(this.realSlideCount);
//       this.slides = Array.from(this.wrapper.children) as HTMLElement[];
//       this.slidesPerView = this.calculateSlidesPerView();
//       this.currentIndex = this.slidesPerView;
//     }
    
//     this.calculateSlidePositions();
//     this.updateActiveSlide();
    
//     if (this.options.autoplay) {
//       this.autoplayManager.enable();
//     }
    
//     this.navigationManager.updateButtons();
//     this.emit('breakpointChange');
//   }

//   disable(): void {
//     if (!this.isEnabled) return;
//     this.isEnabled = false;
    
//     this.autoplayManager.disable();
//     this.dragManager.disable();
//     this.navigationManager.disable();
//     this.paginationManager.disable();
    
//     this.container.classList.remove(ACTIVE_CLASS, TRANSLATING_CLASS);
    
//     if (this.options.loop) {
//       this.loopManager.cleanUpLoopSlides(this.realSlideCount);
//       this.slides = Array.from(this.wrapper.children) as HTMLElement[];
//     }
    
//     this.container.style.overflow = '';
//     this.wrapper.style.display = '';
//     this.wrapper.style.transition = '';
//     this.wrapper.style.transform = '';
    
//     this.slides.forEach(slide => {
//       slide.style.flexShrink = '';
//       slide.classList.remove(SLIDE_ACTIVE_CLASS);
//     });
    
//     this.emit('breakpointChange');
//   }

//   emit(event: SlideEvent): void {
//     // Implemented in child class
//   }

//   destroy(): void {
//     this.disable();
//     this.dragManager.destroy();
//     this.navigationManager.destroy();
//     this.paginationManager.destroy();
//     this.autoplayManager.destroy();
//     this.resizeManager.destroy();
//     this.emit('destroy');
//   }
// }
