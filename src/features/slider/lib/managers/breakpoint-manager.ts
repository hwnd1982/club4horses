import { SliderOptions } from "../types";
import { SliderCore } from "../slider-core";

export class BreakpointManager {
  constructor(
    private slider: SliderCore,
    private options: SliderOptions
  ) {}

  checkBreakpoint(): void {
    if (this.options.initBreakpoint === undefined) return;
    
    const shouldBeEnabled = window.innerWidth <= this.options.initBreakpoint;
    
    if (shouldBeEnabled && !this.slider.isEnabled) {
      this.slider.enable();
    } else if (!shouldBeEnabled && this.slider.isEnabled) {
      this.slider.disable();
    }
  }
}
