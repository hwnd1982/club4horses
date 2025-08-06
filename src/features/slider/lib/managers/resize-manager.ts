import { SliderCore } from "../slider-core";
import { BreakpointManager } from "./breakpoint-manager";

export class ResizeManager {
  private resizeObserver: ResizeObserver | null = null;
  private resizeTimeout: number | null = null;

  constructor(
    private slider: SliderCore,
    private container: HTMLElement,
    private breakpointManager: BreakpointManager
  ) {}

  init(): void {
    this.resizeObserver = new ResizeObserver(() => {
      if (this.resizeTimeout) clearTimeout(this.resizeTimeout);
      
      this.resizeTimeout = window.setTimeout(() => {
        this.handleResize();
        this.resizeTimeout = null;
      }, 100);
    });
    
    this.resizeObserver.observe(this.container);
  }

  private handleResize(): void {
    this.breakpointManager.checkBreakpoint();
    this.slider.handleResize();
  }

  destroy(): void {
    if (this.resizeObserver) {
      this.resizeObserver.disconnect();
      this.resizeObserver = null;
    }
    
    if (this.resizeTimeout) {
      clearTimeout(this.resizeTimeout);
      this.resizeTimeout = null;
    }
  }
}
