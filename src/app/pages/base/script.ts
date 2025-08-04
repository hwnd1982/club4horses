import "./styles.scss";
import "@widgets/header";
import "@widgets/footer";

import LazyLoad from "vanilla-lazyload";
import { store } from "@app/store";
import { initClickSmoothScroll } from "@shared/lib/helpers";
import { initSwiperOverflow } from "@shared/ui/swiper-overflow";

export function initBase() {
  store.lazyload = new LazyLoad();
  window.store = store;

  initSwiperOverflow();
  initClickSmoothScroll();
}

document.addEventListener("DOMContentLoaded", () => {
  initBase();
});
