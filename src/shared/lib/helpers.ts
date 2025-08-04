export function initClickSmoothScroll() {
  document.addEventListener("click", async (e) => {
    if (e.target instanceof HTMLElement) {
      const link = e.target.closest<HTMLLinkElement>(".js-smooth-scroll");

      if (!link) return;

      e.preventDefault();

      const el = document.querySelector<HTMLElement>(link.getAttribute("href"));

      if (el) {
        smoothScrollToElement(el, true);
      }
    }
  });
}

export function smoothScrollToElement(element: HTMLElement, repeat: boolean = true) {
  let offset = 0;

  const header = document.querySelector<HTMLElement>(".js-header-scrolling");

  if (header) {
    offset = header.offsetHeight;
  }

  window.store.lazyload.loadAll();

  window.scrollBy({
    top: element.getBoundingClientRect().top - offset,
    behavior: "smooth",
  });

  //костыли из-за lazy картинок на случай, если не загрузились сразу
  if (repeat) {
    if ("onscrollend" in window) {
      document.addEventListener(
        "scrollend",
        (e) => {
          smoothScrollToElement(element, false);
        },
        { once: true }
      );
    }
  }
}

export function getTransitionDuration(element: HTMLElement) {
  const srtValue = getComputedStyle(element)["transitionDuration"];

  if (srtValue.includes("ms")) {
    return parseFloat(srtValue);
  } else if (srtValue.includes("s")) {
    return parseFloat(srtValue) * 1000;
  }
}

export function afterTransition(element: HTMLElement, callback: () => void) {
  const time = getTransitionDuration(element);

  const timerId = setTimeout(callback, time);

  return timerId;
}
