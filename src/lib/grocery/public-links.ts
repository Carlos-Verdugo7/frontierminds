import type {Offer} from './data';

export const site = 'https://www.frontierminds.io';
export const mealsPath = '/comunidad/precios/tengo-10';
export const mealsFeed = '/api/grocery-prices/tengo-10';
export const storeUrl = (o: Pick<Offer, 'store_slug' | 'snapshot_date'>) =>
  '/comunidad/precios/tiendas/' + encodeURIComponent(o.store_slug) + '/' + o.snapshot_date;
