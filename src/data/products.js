import { loadStoreConfig } from './storeConfig.js';

const cfg = loadStoreConfig();

export const STORE_CONFIG = cfg;
export const HANGAR_PRODUCTS = cfg.hangarProducts;
export const RACK_PRODUCTS = cfg.rackProducts;
export const LOOKBOOK_ITEMS = cfg.lookbook.items;
export const COLLECTION_ITEMS = cfg.collections;
