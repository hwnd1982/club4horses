import { ILazyLoadInstance } from "vanilla-lazyload";

export interface IStore {
  lazyload?: ILazyLoadInstance;
}

const store: IStore = {};

export { store };
