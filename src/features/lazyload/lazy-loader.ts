import { ObserverManager } from "./model/observer-manager";

export class LazyLoader {
    private observerManager: ObserverManager;

    constructor(
        private selector: string = '.lazy',
        rootMargin: string = '200px',
        threshold: number = 0.01
    ) {
        this.observerManager = new ObserverManager(selector, rootMargin, threshold);
        this.observerManager.observeElements();
    }

    public update(): void {
        this.observerManager.observeElements();
    }

    public destroy(): void {
        this.observerManager.disconnect();
    }
}