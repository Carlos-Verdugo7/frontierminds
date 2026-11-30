const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const {createHash}=require('node:crypto');
const load=require('./helpers/typescript.cjs');
const {dataset}=require('../research/market-intelligence/dataset.cjs');
const {currentSourceRows,latestSourceRows}=load('src/lib/grocery/selection.ts');
const {historicalAnalysis}=load('src/lib/market-intelligence/history.ts');
const {collectionQueue,optimizeVerifiedBasket,profileEvidence}=load('src/lib/market-intelligence/core.ts');
const all=dataset(true);
const old=all.batches.find(batch=>batch.date==='2026-11-25');
const report=historicalAnalysis(all.rows,'2026-11-30');
const seed={...all.rows.find(row=>row.compare_item),chain:'Test',flyer_id:'FLYER',
 address:'1 Test St',city:'Test',state:'FL',zip:'00000',palm_beach_county:'yes',
 item_en:'Test product',item_es:null,brand:'Brand',size:'1 lb',origin:null,notes:null,
 compare_item:'Test product',compare_unit:'lb',compare_qty:1,deal_qty:1,
 price_type:'sale',membership_required:'no',price_per_compare_unit:2,
 snapshot_date:'2026-11-01',valid_from:'2026-11-01',valid_to:'2026-11-07'};

test('all five historical batches match approved hashes and importer joins',()=>{
 const root=path.join(__dirname,'../data/grocery/history');
 const manifest=JSON.parse(fs.readFileSync(path.join(root,'validation_summary.json')));
 assert.equal(all.batches.length,6);
 assert.equal(all.batches.reduce((sum,batch)=>sum+batch.prices.length,0),872);
 assert.equal(all.rows.length,4310);
 for(const expected of manifest.snapshots){
  const batch=all.batches.find(batch=>batch.date===expected.snapshot_date);
  assert.equal(batch.prices.length,expected.prices);
  assert.equal(batch.stores.length,expected.stores);
  assert.equal(batch.rows.length,expected.expanded_rows);
  for(const [name,hash] of [['prices',expected.price_file_sha256],['stores',expected.store_file_sha256]]){
   const bytes=fs.readFileSync(path.join(root,'snapshot_'+batch.date,'wpb_grocery_'+name+'.csv'));
   assert.equal(createHash('sha256').update(bytes).digest('hex'),hash);
  }
 }
 assert.equal(old.prices.length,482);
});
test('partial Tapatia batch preserves current offers and store directory for other chains',()=>{
 const before=currentSourceRows(old.rows,'2026-11-30');
 const after=currentSourceRows(all.rows,'2026-11-30');
 assert.equal(before.length,1645);
 assert.equal(after.length,1897);
 assert.ok(after.some(row=>row.snapshot_date==='2026-11-27'));
 for(const chain of ['El Bodegon','Presidente Supermarket','Bravo Supermarkets']){
  const expected=before.filter(row=>row.chain===chain).map(row=>row.id).sort();
  if(chain!=='Bravo Supermarkets')assert.ok(expected.length>0,chain);
  else assert.equal(expected.length,0); // Bravo's supplied edition has expired.
  assert.deepEqual(after.filter(row=>row.chain===chain).map(row=>row.id).sort(),expected);
 }
 assert.ok(after.every(row=>row.valid_from<='2026-11-30'&&row.valid_to>='2026-11-30'));
 assert.ok(after.every(row=>row.palm_beach_county==='yes'));
 assert.equal(new Set(latestSourceRows(all.rows,'2026-11-30').map(row=>row.chain)).size,4);
 const queue=collectionQueue(all.rows,'2026-11-30');
 assert.equal(new Set(queue.map(item=>item.chain)).size,4);
});
test('source selection rejects future snapshots, respects expiry and does not resurrect removed items',()=>{
 const replacement={...seed,id:'new',snapshot_date:'2026-11-03',item_en:'Other item',compare_item:'Other item',store_location_id:999};
 assert.deepEqual(currentSourceRows([seed,replacement],'2026-11-02'),[seed]);
 assert.deepEqual(currentSourceRows([seed,replacement],'2026-11-03'),[replacement]);
 assert.equal(currentSourceRows([seed,replacement],'2026-11-08').length,0);
 const differentStore={...replacement,address:'2 Test St',store_location_id:seed.store_location_id};
 assert.equal(currentSourceRows([seed,differentStore],'2026-11-03').length,2);
 const otherCounty={...replacement,palm_beach_county:'no'};
 assert.equal(currentSourceRows([otherCounty],'2026-11-03').length,0);
 assert.equal(currentSourceRows([otherCounty],'2026-11-03','all').length,1);
});
test('basket research preserves other sources when a new partial batch is published',()=>{
 const unrelated={...seed,chain:'Other chain',snapshot_date:'2026-11-03',compare_item:'Other product'};
 const plans=optimizeVerifiedBasket([seed,unrelated],[{compare_item:'Test product',compare_unit:'lb',quantity:1}],'2026-11-04');
 assert.equal(plans[0].total,2);
});
test('real historical report is deterministic and never treats stores as independent price observations',()=>{
 assert.deepEqual(historicalAnalysis([...all.rows].reverse(),'2026-11-30'),report);
 assert.ok(report.summary.repeatedSeries>0);
 assert.equal(profileEvidence(all.rows,'2026-11-30').canBacktest,false);
 assert.equal(report.summary.comparisons,18);
 assert.equal(report.summary.decreases,6);
 assert.equal(report.summary.increases,4);
 assert.equal(report.summary.unchanged,8);
 assert.ok(report.summary.independentEditionObservations<872);
 assert.ok(report.changes.every(change=>change.sharedLocations>0&&change.days>0));
 assert.ok(report.changes.every(change=>change.latest.date<='2026-11-30'));
});
test('repeated editions collapse; only genuinely later editions create price changes',()=>{
 const later={...seed,id:'later',snapshot_date:'2026-11-08',valid_from:'2026-11-08',valid_to:'2026-11-14',price_per_compare_unit:1.5};
 const copied={...seed,id:'copy',snapshot_date:'2026-11-04',batch_id:'copy'};
 const expanded={...seed,id:'store-2',address:'2 Test St',store_location_id:200};
 const result=historicalAnalysis([seed,copied,expanded,later],'2026-11-10');
 assert.equal(result.summary.independentEditionObservations,2);
 assert.equal(result.changes.length,1);
 assert.equal(result.changes[0].change,-0.5);
 assert.equal(result.changes[0].percentChange,-25);
 assert.equal(result.changes[0].sharedLocations,1);
 assert.equal(historicalAnalysis([seed,later],'2026-11-07').changes.length,0);
});
test('different pack sizes, brands, promotion conditions or locations never create false changes',()=>{
 const later={...seed,id:'later',snapshot_date:'2026-11-08',valid_from:'2026-11-08',valid_to:'2026-11-14',price_per_compare_unit:1.5};
 for(const delta of [{size:'2 lb'},{brand:'Other'},{membership_required:'yes'},{deal_qty:3},{notes:'Must buy 3'},{compare_unit:'kg'},{address:'Different location'}]){
  assert.equal(historicalAnalysis([seed,{...later,...delta}],'2026-11-10').changes.length,0);
 }
});
test('conflicting editions and same-date evidence are excluded rather than silently averaged',()=>{
 const conflict={...seed,id:'conflict',price_per_compare_unit:10};
 const result=historicalAnalysis([seed,conflict],'2026-11-10');
 assert.equal(result.summary.conflictingEditions,1);
 assert.equal(result.summary.independentEditionObservations,0);
 const otherEdition={...seed,id:'other',valid_from:'2026-10-28',valid_to:'2026-11-02'};
 const sameDate=historicalAnalysis([seed,otherEdition],'2026-11-10');
 assert.equal(sameDate.summary.sameDateEditions,2);
 assert.equal(sameDate.changes.length,0);
});
test('late reported publication retains the original validity without backdating knowledge',()=>{
 const late={...seed,snapshot_date:'2026-11-03'};
 const result=historicalAnalysis([late],'2026-11-05');
 assert.equal(result.series[0].points[0].date,'2026-11-03');
 assert.equal(result.series[0].points[0].validFrom,'2026-11-01');
 assert.equal(historicalAnalysis([late],'2026-11-02').summary.independentEditionObservations,0);
});
