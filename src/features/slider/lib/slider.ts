import { SlideEvent, EventListeners } from "./types";
import { SliderCore } from "./slider-core";
import { SliderOptions } from "./types";

export class Slider extends SliderCore {
  private readonly eventListeners: EventListeners = {
    init: [],
    slideChange: [],
    dragStart: [],
    dragEnd: [],
    breakpointChange: [],
    destroy: [],
    paginationUpdate: [],
    resize: []
  };

  constructor(selector: string | HTMLElement, options: SliderOptions = {}) {
    const container = typeof selector === 'string' 
      ? document.querySelector(selector)
      : selector;

    if (!container || !(container instanceof HTMLElement)) {
      throw new Error('Invalid slider container');
    }

    super(container, options);
    this.init();
  }

  private init(): void {
    if (this.options.initBreakpoint === undefined) {
      this.enable();
    } else {
      this.breakpointManager.checkBreakpoint();
    }
    
    this.resizeManager.init();
    this.emit('init');
  }

  on(event: 'init', callback: (slider: Slider) => void): void;
  on(event: 'slideChange', callback: (slider: Slider) => void): void;
  on(event: 'dragStart', callback: (slider: Slider) => void): void;
  on(event: 'dragEnd', callback: (slider: Slider) => void): void;
  on(event: 'breakpointChange', callback: (slider: Slider) => void): void;
  on(event: 'destroy', callback: (slider: Slider) => void): void;
  on(event: 'paginationUpdate', callback: (slider: Slider) => void): void;
  on(event: 'resize', callback: (slider: Slider) => void): void;
  on(event: SlideEvent, callback: (slider: Slider) => void): void {
    this.eventListeners[event].push(callback);
  }

  emit(event: SlideEvent): void {
    this.eventListeners[event].forEach(callback => callback(this));
  }

  destroy(): void {
    super.destroy();
  }
}
