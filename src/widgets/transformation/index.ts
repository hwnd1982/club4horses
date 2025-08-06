import { Slider } from "@features/slider";
import "@features/slider";
import  "@ui/button-icon";
import "./styles.scss";

export function initTransformation() {
  const transformation = document.querySelector<HTMLElement>(".js-transformation");
  const pagination = transformation.querySelector<HTMLElement>(".slider-pagination");
  const [prevEl, nextEl] = transformation.querySelectorAll<HTMLElement>(".js-slider-prev, .js-slider-next");

  new Slider(".js-transformation-slider", {
    initBreakpoint: 768,
    navigation: {
      prevEl,
      nextEl,
    },
    pagination: {
      type: "bullets",
      el: pagination,
    }
  });
}