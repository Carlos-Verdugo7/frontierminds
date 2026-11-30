import type {Offer} from './data';
import {meals, type Ingredient, type Meal} from './meal-catalog';
import {latestSourceRows, sourceLocationKey} from './selection';
import {mealsPath, site, storeUrl} from './public-links';

function matches(row: Offer, ingredient: Ingredient) {
  return row.item_en === ingredient.item && row.unit === ingredient.unit &&
    (row.brand || '') === (ingredient.brand || '') && (row.size || '') === (ingredient.size || '') &&
    (row.notes || '') === (ingredient.note || '') && (row.match_note || '') === (ingredient.matchNote || '') &&
    row.membership_required === 'no' && row.price_type === 'sale';
}

// Accept only plain prices and complete advertised bundles. Text with an extra purchase
// requirement, coupon, limit or unrecognized format needs a new editorial review.
function costCents(row: Offer, quantity: number) {
  const bundle = row.deal_qty;
  const price = row.deal_price;
  if (!bundle || !Number.isInteger(bundle) || bundle < 1 || quantity % bundle !== 0 ||
      !price || !Number.isFinite(price) || price <= 0) return null;
  const ad = row.advertised_price.trim();
  let printed: number;
  if (bundle > 1) {
    const offer = /^(\d+)\s*(lbs?)?\s*\/\s*\$(\d+(?:\.\d{1,2})?)$/i.exec(ad);
    if (!offer || Number(offer[1]) !== bundle || Boolean(offer[2]) !== (row.unit === 'lb')) return null;
    printed = Number(offer[3]);
  } else {
    const offer = /^(?:\$(\d+(?:\.\d{1,2})?)|(\d+)¢)(\s*\/\s*lb)?$/i.exec(ad);
    if (!offer || Boolean(offer[3]) !== (row.unit === 'lb')) return null;
    printed = offer[1] ? Number(offer[1]) : Number(offer[2]) / 100;
  }
  if (printed !== price) return null;
  return Math.round(printed * 100) * (quantity / bundle);
}

function assemble(meal: Meal, edition: Offer[], latest: Set<string>, day: string) {
  const matchesByIngredient = meal.ingredients.map(ingredient => edition.filter(row => matches(row, ingredient)));
  const lines = [];
  for (const [index, rows] of matchesByIngredient.entries()) {
    if (new Set(rows.map(row => row.price_row_id)).size !== 1) return null;
    const row = rows[0];
    const ingredient = meal.ingredients[index];
    const cents = costCents(row, ingredient.quantity);
    if (cents === null || !row.source_url) return null;
    lines.push({
      name: ingredient.label, original_name: row.item_en, brand: row.brand, package_size: row.size,
      quantity: ingredient.quantity, unit: ingredient.unit, pantry: ingredient.pantry,
      advertised_price: row.advertised_price, subtotal_cents: cents, source: row.source_url,
      source_row: row.price_row_id, valid_from: row.valid_from, valid_through: row.valid_to,
      terms: row.notes, match_note: row.match_note,
    });
  }
  const total = lines.reduce((sum, line) => sum + line.subtotal_cents, 0);
  if (total > 1000) return null;
  const from = lines.map(line => line.valid_from).sort().at(-1)!;
  const until = lines.map(line => line.valid_through).sort()[0];
  const snapshot = edition[0].snapshot_date;
  if (from > day || until < from || until < snapshot) return null;

  // Every branch we list must carry every line of this exact edition.
  const locations = matchesByIngredient.map(rows => new Set(rows.map(sourceLocationKey)));
  const complete = matchesByIngredient[0].filter(row => locations.every(set => set.has(sourceLocationKey(row))));
  if (!complete.length) return null;
  const current = complete.filter(row => until >= day && latest.has(row.id));
  const stores = (current.length ? current : complete).map(row => ({
    number: row.store_number, address: row.address, city: row.city, state: row.state, zip: row.zip,
    source_page: site + storeUrl(row),
  })).sort((a, b) => a.city.localeCompare(b.city) || a.address.localeCompare(b.address));
  const id = snapshot + '-' + meal.slug;
  return {
    id, slug: meal.slug, title: meal.title, english_title: meal.english, chain: meal.chain,
    flyer_id: meal.flyer, snapshot_date: snapshot, valid_from: from, valid_through: until,
    status: current.length ? 'current' as const : 'archived' as const,
    currency: 'USD', total_cents: total, lines, stores, url: site + mealsPath + '/' + id,
  };
}

export type MealList = NonNullable<ReturnType<typeof assemble>>;

export function mealLists(rows: Offer[], day: string): MealList[] {
  const latest = new Set(latestSourceRows(rows, day).map(row => row.id));
  const lists: MealList[] = [];
  for (const meal of meals) {
    const editions = new Map<string, Offer[]>();
    for (const row of rows) {
      if (row.palm_beach_county !== 'yes' || row.chain !== meal.chain || row.flyer_id !== meal.flyer ||
          row.snapshot_date < meal.firstEdition || row.snapshot_date > day) continue;
      const group = editions.get(row.snapshot_date);
      if (group) group.push(row);
      else editions.set(row.snapshot_date, [row]);
    }
    for (const edition of editions.values()) {
      const list = assemble(meal, edition, latest, day);
      if (list) lists.push(list);
    }
  }
  return lists.sort((a, b) => b.snapshot_date.localeCompare(a.snapshot_date) || a.title.localeCompare(b.title, 'es'));
}

export const dollars = (cents: number) => '$' + (cents / 100).toFixed(2);
export const quantityText = (line: MealList['lines'][number]) => line.unit === 'lb'
  ? line.quantity + ' lb' : line.quantity + ' × ' + (line.package_size || '1 unidad');

export function amountToBuy(list: MealList, pantry: string) {
  return list.lines.reduce((sum, line) => sum + (line.pantry === pantry ? 0 : line.subtotal_cents), 0);
}
