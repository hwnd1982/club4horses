import { ImageHandler } from "./image-handler";

export class ObserverManager {
    private observer: IntersectionObserver;
    
    constructor(
        private selector: string,
        private rootMargin: string = '200px',
        private threshold: number = 0.01
    ) {
        this.observer = this.createObserver();
    }

    private createObserver(): IntersectionObserver {
        return new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.handleIntersection(entry.target as HTMLImageElement);
                }
            });
        }, {
            rootMargin: this.rootMargin,
            threshold: this.threshold
        });
    }

    private handleIntersection(img: HTMLImageElement): void {
        this.observer.unobserve(img);
        this.initImageLoad(img);
    }

    private initImageLoad(img: HTMLImageElement): void {
        img.setAttribute('data-ll-status', 'loading');
        
        const picture = img.closest('picture');
        if (picture) {
            ImageHandler.processPictureSources(picture);
        }
        
        // Исправленные обработчики событий
        const loadHandler = (event: Event) => {
            const target = event.target as HTMLImageElement;
            target.removeEventListener('load', loadHandler);
            target.removeEventListener('error', errorHandler);
            ImageHandler.handleImageLoad(target);
        };
        
        const errorHandler = (event: Event) => {
            const target = event.target as HTMLImageElement;
            target.removeEventListener('load', loadHandler);
            target.removeEventListener('error', errorHandler);
            ImageHandler.handleImageError(target);
        };
        
        img.addEventListener('load', loadHandler);
        img.addEventListener('error', errorHandler);
        
        ImageHandler.activateImage(img);
    }

    observeElements(): void {
        document.querySelectorAll<HTMLImageElement>(this.selector).forEach(img => {
            if (!img.getAttribute('data-ll-status')) {
                this.observer.observe(img);
            }
        });
    }

    disconnect(): void {
        this.observer.disconnect();
    }
}
