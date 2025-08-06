import { Slider } from "@features/slider";
import "@icons/arrow-left.svg";
import "@icons/arrow-right.svg";
import "@ui/participant-card";
import "./styles.scss";


export function initParticipants() {
  const participants = document.querySelector<HTMLElement>(".js-participants");
  const pagination = participants.querySelector<HTMLElement>(".slider-pagination");
  const [prevEl, nextEl] = participants.querySelectorAll<HTMLElement>(".js-slider-prev, .js-slider-next");

  new Slider(".js-participants-slider", {
    autoplay: true,
    loop: true,
    navigation: {
      prevEl,
      nextEl,
    },
    pagination: {
      type: "fraction",
      el: pagination,
    }
  });
}