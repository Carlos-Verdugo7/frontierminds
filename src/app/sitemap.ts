import type {MetadataRoute} from 'next';
import {guideIndex} from '@/lib/guide-index';
import {published,weeks,storeUrl,itemUrl,defaultCounty,comparable,localDate} from '@/lib/grocery/data';
import {mealLists} from '@/lib/grocery/meal-lists';
export const revalidate=300;
const host='https://www.frontierminds.io';
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 const source=await published();
 const paths=new Set<string>(['/','/comunidad','/comunidad/uscis','/comunidad/precios','/comunidad/precios/inteligencia','/comunidad/precios/buscar','/comunidad/precios/archivo','/buscar','/search']);
 for(const x of guideIndex)paths.add(x.path.split('#')[0]);
 const publicOffers=defaultCounty(source.offers);
 for(const o of publicOffers){
  paths.add(storeUrl(o));
  if(comparable(o))paths.add(itemUrl(o));
 }
 for(const date of weeks(publicOffers))paths.add('/comunidad/precios/archivo/'+date);
 const meals = mealLists(publicOffers,localDate()).filter(list=>list.status==='current');
 const standard: MetadataRoute.Sitemap = [...paths].filter(p=>p.startsWith('/')&&!p.includes('?')).map(url=>({
  url:host+url,lastModified:new Date(),
  changeFrequency:url.startsWith('/comunidad/precios')?'weekly':'monthly',
  priority:url==='/comunidad/precios'?0.9:0.5,
 }));
 return standard.concat(meals.map(list=>({url:list.url,changeFrequency:'weekly',priority:0.7})));
}
