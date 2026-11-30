const test = require('node:test');
const assert = require('node:assert/strict');
const load = require('./helpers/typescript.cjs');
const {dataset} = require('../research/market-intelligence/dataset.cjs');
const {mealLists, amountToBuy} = load('src/lib/grocery/meal-lists.ts');

const original = dataset(true).rows.map(r => ({
  ...r, store_slug: r.chain.toLowerCase().replace(/\W+/g, '-') + '-' + r.store_location_id,
}));
const day = '2026-11-30';
const select = (rows, slug, date = day) => mealLists(rows, date).find(l => l.slug === slug);
const chicken = 'pollo-boniato-frijoles';
const store = original.filter(r => r.flyer_id === 'PRES-A' && r.store_location_id === 3);

test('published flyer fixtures produce three independently priced one-store lists with original sources', () => {
  const lists = mealLists(original, day);
  assert.deepEqual(lists.map(l => [l.id, l.total_cents, l.stores.length]).sort(), [
    ['2026-11-25-arroz-frijoles-repollo', 800, 6],
    ['2026-11-25-pollo-boniato-frijoles', 900, 5],
    ['2026-11-27-pasta-pollo-tomate', 541, 4],
  ]);
  for (const list of lists) {
    assert.equal(list.status, 'current');
    assert.equal(list.lines.reduce((sum, l) => sum + l.subtotal_cents, 0), list.total_cents);
    for (const branch of list.stores) {
      for (const line of list.lines) assert.ok(original.some(r => r.price_row_id === line.source_row &&
        r.snapshot_date === list.snapshot_date && r.chain === list.chain && r.address === branch.address &&
        r.source_url === line.source && r.advertised_price === line.advertised_price && r.palm_beach_county === 'yes'));
    }
  }
  const pres = select(original, chicken);
  assert.equal(amountToBuy(pres, ''), 900);
  assert.equal(amountToBuy(pres, 'frijoles'), 802);
  assert.equal(amountToBuy(pres, 'arroz'), 900);
  assert.equal(select(original, chicken, '2026-12-01').status, 'current');
  assert.equal(select(original, chicken, '2026-12-02').status, 'archived');
  assert.ok(mealLists(original, '2026-11-24').length === 0);
});

test('an incomplete branch, changed promotion or partial bundle cannot produce a complete price', () => {
  const change = patch => store.map(r => r.price_row_id === 28 ? {...r, ...patch} : r);
  for (const patch of [
    {membership_required:'yes'}, {notes:'Limit with $20 purchase'}, {match_note:'Limit 1'},
    {advertised_price:'2 lbs/$1 with coupon'}, {deal_qty:3}, {deal_price:1.5},
    {unit:'each'}, {source_url:null}, {valid_from:'2026-12-05'},
  ]) assert.equal(select(change(patch), chicken), undefined);
  assert.equal(select(store.filter(r=>r.price_row_id!==9), chicken), undefined);
  assert.equal(select(store.map(r=>r.price_row_id===9 ? {...r, address:'Other location'} : r), chicken), undefined);
});

test('a reviewed combination reprices from future editions only when it still fits ten dollars', () => {
  const next = store.map(r => ({...r, id:r.id+'-new', batch_id:'new', snapshot_date:'2026-12-02',
    valid_from:'2026-12-02', valid_to:'2026-12-08', ...(r.price_row_id===9 ? {advertised_price:'$1.78 /lb',deal_price:1.78} : {})}));
  const lists = mealLists([...store,...next], '2026-12-02');
  assert.equal(lists.find(l=>l.status==='current').total_cents, 930);
  assert.equal(lists.find(l=>l.status==='archived').total_cents, 900);
  assert.equal(select(next, chicken, day), undefined);
  const over = next.map(r => r.price_row_id===9 ? {...r,advertised_price:'$2.68 /lb',deal_price:2.68} : r);
  assert.equal(select(over, chicken, '2026-12-02'), undefined);
});

test('a new incomplete edition immediately removes that branch from the still-dated old list', () => {
  const partial = {...store[0],id:'replacement',batch_id:'new',snapshot_date:day};
  const list = select([...original,partial], chicken);
  assert.equal(list.stores.length,4);
  assert.ok(!list.stores.some(s=>s.address===partial.address));
  assert.equal(select([...store,partial],chicken).status,'archived');
});
