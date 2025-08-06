import "./styles.scss";
import "@ui/button";
import "@ui/running-line";
import { throttle } from "@shared/lib/throttle";
import { getTransitionDuration } from "@shared/lib/helpers";

export function initSceneParallax() {
  const home = document.querySelector<HTMLElement>(".js-home");
  const items = home?.querySelectorAll<HTMLElement>(".js-scene-item");

  if (!home || !items.length || window.innerWidth <= 768) return;

  const [item] = items;
  const {offsetHeight: height, offsetWidth: width} = home;
  // const

  home.addEventListener("mousemove", throttle(parallax, getTransitionDuration(item)));

  function parallax(e: MouseEvent) {
    if (window.innerWidth <= 768) return;

    const centerY = height / 2;
    const centerX = width / 2;
    const deltaX = (centerX - e.layerX) / centerX;
    const deltaY = (centerY - e.layerY) / centerY;

    items.forEach((item, index) => {
      item.style.transform = `translate(${
        (2 * (1 + index % 2 * -2) * (items.length - index) * deltaX)
      }%, ${
        (1.5 * (items.length - index) * deltaY)
      }%)`;
    });
  }
}