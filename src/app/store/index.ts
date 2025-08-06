// import { ILazyLoadInstance } from "vanilla-lazyload";

import { LazyLoader } from "@features/lazyload";

export interface IStore {
  lazyload?: LazyLoader;
}

const store: IStore = {};

export { store };
