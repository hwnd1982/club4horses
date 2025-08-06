import { Slider } from "..";

export type SliderOptions = {
  loop?: boolean;
  autoplay?: boolean;
  autoplayInterval?: number;
  initBreakpoint?: number;
  speed?: number;
  navigation?: {
    nextEl?: string | HTMLElement;
    prevEl?: string | HTMLElement;
  };
  pagination?: {
    el?: string | HTMLElement;
    type?: 'bullets' | 'fraction';
  };
};

export type SlideEvent = 
  | 'init' 
  | 'slideChange' 
  | 'dragStart' 
  | 'dragEnd' 
  | 'breakpointChange' 
  | 'destroy' 
  | 'paginationUpdate' 
  | 'resize';

export type EventListeners = Record<SlideEvent, ((slider: Slider) => void)[]>;

export const ACTIVE_CLASS = 'slider-active';
export const TRANSLATING_CLASS = 'slider-translating';
export const SLIDE_ACTIVE_CLASS = 'slider-slide-active';
export const BULLET_ACTIVE_CLASS = 'slider-pagination-bullet-active';
export const PULL_BACK_OFFSET = 75;