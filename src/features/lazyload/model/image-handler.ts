export class ImageHandler {
    static processPictureSources(picture: HTMLPictureElement): void {
        const sources = picture.querySelectorAll<HTMLSourceElement>('source');
        sources.forEach(source => {
            if (source.dataset.srcset) {
                source.srcset = source.dataset.srcset;
            }
        });
    }

    static activateImage(img: HTMLImageElement): void {
        if (img.dataset.srcset) {
            img.srcset = img.dataset.srcset;
        }
        
        if (img.dataset.src) {
            img.src = img.dataset.src;
        } else if (img.dataset.srcset) {
            const firstSource = img.dataset.srcset.split(',')[0].trim().split(' ')[0];
            img.src = firstSource;
        }
    }

    static handleImageLoad(img: HTMLImageElement): void {
        img.setAttribute('data-ll-status', 'loaded');
        img.classList.add('entered', 'loaded');
    }

    static handleImageError(img: HTMLImageElement): void {
        img.setAttribute('data-ll-status', 'error');
        img.setAttribute('data-ll-error', 'true');
    }
}
