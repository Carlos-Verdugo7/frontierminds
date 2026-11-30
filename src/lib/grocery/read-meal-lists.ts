import 'server-only';
import {cache} from 'react';
import {connection} from 'next/server';
import {localDate, published} from './data';
import {mealLists} from './meal-lists';

export const readMealLists = cache(async () => {
  // Read the Florida calendar day at request time, including immediately after midnight.
  await connection();
  const day = localDate();
  const source = await published();
  const available = source.ready && !source.error;
  return {day, available, lists: available ? mealLists(source.offers, day) : []};
});
