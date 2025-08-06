import { ElementResolver } from "../utils/element-resolver";
import { SliderCore } from "../slider-core";
import { BULLET_ACTIVE_CLASS } from "../types";

export class PaginationManager {
  private paginationContainer: HTMLElement | null = null;
  private paginationBullets: HTMLElement[] = [];
  private isEnabled = false;

  constructor(
    private slider: SliderCore,
    private options: { 
      pagination?: { 
        el?: string | HTMLElement; 
        type?: 'bullets' | 'fraction' 
      } 
    }
  ) {}

  enable(): void {
    if (this.isEnabled) return;
    this.isEnabled = true;
    this.setup();
  }

  disable(): void {
    if (!this.isEnabled) return;
    this.isEnabled = false;
    
    if (this.paginationContainer) {
      this.paginationContainer.innerHTML = '';
      this.paginationBullets = [];
    }
  }

  private setup(): void {
    if (!this.options.pagination || !this.options.pagination.el) return;
    
    this.paginationContainer = ElementResolver.resolve(this.options.pagination.el);
    if (!this.paginationContainer) return;
    
    this.paginationContainer.innerHTML = '';
    
    if (this.options.pagination.type === 'bullets') {
      this.setupBullets();
    } else {
      this.setupFraction();
    }
  }

  private setupBullets(): void {
    if (!this.paginationContainer) return;
    
    this.paginationBullets = [];
    for (let i = 0; i < this.slider.realSlideCount; i++) {
      const bullet = document.createElement('button');
      bullet.className = 'slider-pagination-bullet';
      bullet.addEventListener('click', () => this.slider.slideTo(i));
      this.paginationContainer.appendChild(bullet);
      this.paginationBullets.push(bullet);
    }
  }

  private setupFraction(): void {
    if (!this.paginationContainer) return;
    
    const fraction = document.createElement('div');
    fraction.className = 'slider-pagination-fraction';
    fraction.innerHTML = `<span class="current">1</span> / <span class="total">${this.slider.realSlideCount}</span>`;
    this.paginationContainer.appendChild(fraction);
  }

  update(): void {
    if (!this.isEnabled || !this.options.pagination || !this.paginationContainer) return;
    
    const realIndex = this.slider.getRealIndex();
    
    if (this.options.pagination.type === 'bullets' && this.paginationBullets.length > 0) {
      this.paginationBullets.forEach((bullet, index) => {
        if (index === realIndex) {
          bullet.classList.add(BULLET_ACTIVE_CLASS);
        } else {
          bullet.classList.remove(BULLET_ACTIVE_CLASS);
        }
      });
    } else {
      const currentSpan = this.paginationContainer.querySelector('.current');
      if (currentSpan) {
        currentSpan.textContent = (realIndex + 1).toString();
      }
    }
    
    this.slider.emit('paginationUpdate');
  }

  destroy(): void {
    this.disable();
  }
}