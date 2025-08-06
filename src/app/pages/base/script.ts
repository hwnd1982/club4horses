import "./styles.scss";
import "@widgets/header";
import "@widgets/footer";

// import LazyLoad from "vanilla-lazyload";
import { store } from "@app/store";
import { initClickSmoothScroll } from "@shared/lib/helpers";
import { LazyLoader } from "@features/lazyload";

export function initBase() {
  store.lazyload = new LazyLoader();
  window.store = store;

  initClickSmoothScroll();
}

document.addEventListener("DOMContentLoaded", () => {
  initBase();
});
