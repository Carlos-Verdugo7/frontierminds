import {readMealLists} from '@/lib/grocery/read-meal-lists';
import {site, mealsPath} from '@/lib/grocery/public-links';

export async function GET(req: Request) {
  const {day, available, lists} = await readMealLists();
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Cache-Control': 'public, max-age=0, must-revalidate',
    'X-Content-Type-Options': 'nosniff',
    Link: '<' + site + mealsPath + '>; rel="collection"',
  };
  if (!available) return Response.json({error: 'Published prices unavailable'}, {status: 503, headers});
  const id = new URL(req.url).searchParams.get('lista');
  const results = id === null ? lists.filter(list => list.status === 'current') : lists.filter(list => list.id === id);
  if (id !== null && !results.length) return Response.json({error: 'Unknown list'}, {status: 404, headers});
  return Response.json({
    publisher: 'FrontierMinds', as_of: day, time_zone: 'America/New_York',
    area: 'Palm Beach County, Florida', currency: 'USD',
    price_basis: 'Advertised subtotal in US cents at the listed weights and package counts. Each listed branch covers the entire list. Stock and checkout prices may vary.',
    count: results.length, lists: results,
  }, {headers});
}
