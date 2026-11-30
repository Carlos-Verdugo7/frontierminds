import 'server-only';
import {revalidatePath,revalidateTag} from 'next/cache';
import {PUBLISHED_GROCERY_TAG} from './data';

export function refreshPublishedGroceries(){
 // Expire every page of the published query together after a successful write.
 revalidateTag(PUBLISHED_GROCERY_TAG,{expire:0});
 revalidatePath('/comunidad/precios','layout');
 revalidatePath('/api/grocery-prices/current');
 revalidatePath('/sitemap.xml');
}
