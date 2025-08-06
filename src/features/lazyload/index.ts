export { LazyLoader } from "./lazy-loader";

// interface LazyLoadInstance {
//     update: () => void;
//     destroy: () => void;
// }

// export class LazyLoader implements LazyLoadInstance {
//     private observer: IntersectionObserver;
//     private readonly selector: string;

//     constructor(selector: string = '.lazy') {
//         this.selector = selector;
//         this.observer = this.createObserver();
//         this.observeElements();
//     }

//     private createObserver(): IntersectionObserver {
//         return new IntersectionObserver((entries) => {
//             entries.forEach(entry => {
//                 if (entry.isIntersecting) {
//                     this.handleIntersection(entry.target as HTMLImageElement);
//                 }
//             });
//         }, {
//             rootMargin: '200px',
//             threshold: 0.01
//         });
//     }

//     private handleIntersection(img: HTMLImageElement): void {
//         // Прекращаем наблюдение перед изменением атрибутов
//         this.observer.unobserve(img);
        
//         // Инициализируем загрузку
//         this.initImageLoad(img);
//     }

//     private observeElements(): void {
//         document.querySelectorAll<HTMLImageElement>(this.selector).forEach(img => {
//             // Наблюдаем только за изображениями без статуса загрузки
//             if (!img.getAttribute('data-ll-status')) {
//                 this.observer.observe(img);
//             }
//         });
//     }

//     private initImageLoad(img: HTMLImageElement): void {
//         // Устанавливаем статус "загрузка"
//         img.setAttribute('data-ll-status', 'loading');
        
//         // Обрабатываем родительский <picture> если есть
//         const picture = img.closest('picture');
//         if (picture) {
//             this.processPictureSources(picture);
//         }
        
//         // Устанавливаем обработчики событий
//         img.addEventListener('load', this.handleImageLoad);
//         img.addEventListener('error', this.handleImageError);
        
//         // Инициируем загрузку изображения
//         this.activateImage(img);
//     }

//     private processPictureSources(picture: HTMLPictureElement): void {
//         // Обрабатываем все <source> элементы
//         const sources = picture.querySelectorAll<HTMLSourceElement>('source');
        
//         sources.forEach(source => {
//             // Переносим data-srcset в srcset
//             if (source.dataset.srcset) {
//                 source.srcset = source.dataset.srcset;
//             }
//         });
//     }

//     private activateImage(img: HTMLImageElement): void {
//         // Переносим атрибуты в правильном порядке
//         if (img.dataset.srcset) {
//             img.srcset = img.dataset.srcset;
//         }
        
//         if (img.dataset.src) {
//             img.src = img.dataset.src;
//         } else if (img.dataset.srcset) {
//             // Если нет data-src, используем первый источник из srcset
//             const firstSource = img.dataset.srcset.split(',')[0].trim().split(' ')[0];
//             img.src = firstSource;
//         }
//     }

//     private handleImageLoad = (event: Event): void => {
//         const img = event.target as HTMLImageElement;
        
//         // Убираем обработчики
//         img.removeEventListener('load', this.handleImageLoad);
//         img.removeEventListener('error', this.handleImageError);
        
//         // Обновляем статус
//         img.setAttribute('data-ll-status', 'loaded');
//         img.classList.add('entered', 'loaded');
//     }

//     private handleImageError = (event: Event): void => {
//         const img = event.target as HTMLImageElement;
        
//         // Убираем обработчики
//         img.removeEventListener('load', this.handleImageLoad);
//         img.removeEventListener('error', this.handleImageError);
        
//         // Помечаем ошибку
//         img.setAttribute('data-ll-status', 'error');
//         img.setAttribute('data-ll-error', 'true');
//     }

//     public update(): void {
//         this.observeElements();
//     }

//     public destroy(): void {
//         this.observer.disconnect();
//     }
// }
