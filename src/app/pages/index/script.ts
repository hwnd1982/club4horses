import "@widgets/home";
import "@widgets/support";
import "@widgets/tournament";
import "@widgets/transformation";
import "@widgets/participants";

import { initSceneParallax } from "@widgets/home";
import { initTransformation } from "@widgets/transformation";
import { initParticipants } from "@widgets/participants";

document.addEventListener("DOMContentLoaded", () => {
  initSceneParallax();
  initTransformation();
  initParticipants();
});
