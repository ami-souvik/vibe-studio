// catalog.ts — re-exports the unified master price list.
// Use lib/prices.ts directly for full typed access to PriceListItem, WorkCategory, etc.
export { INITIAL_PRICE_LIST as PRODUCT_CATALOG } from "./prices";
export type { PriceListItem as CatalogItem } from "./prices";
