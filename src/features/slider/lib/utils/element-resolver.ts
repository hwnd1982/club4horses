export class ElementResolver {
  static resolve(element: string | HTMLElement): HTMLElement | null {
    if (typeof element === 'string') {
      const el = document.querySelector(element);
      return el instanceof HTMLElement ? el : null;
    }
    return element;
  }
}
