const fs=require('node:fs');
const path=require('node:path');
const load=require('../../tests/helpers/typescript.cjs');
const {csvRows,jsonRows,validateJoin}=load('src/lib/grocery/csv.ts');
const ROOT=path.resolve(__dirname,'../..');
function snapshot(directory,date){
 const rawPrices=csvRows(fs.readFileSync(path.join(directory,'wpb_grocery_prices.csv'),'utf8'),'prices');
 const rawStores=csvRows(fs.readFileSync(path.join(directory,'wpb_grocery_stores.csv'),'utf8'),'stores');
 const summary=validateJoin(rawPrices,rawStores);
 const prices=jsonRows(rawPrices,'prices'),stores=jsonRows(rawStores,'stores');
 const rows=prices.flatMap(price=>stores.filter(store=>store.chain===price.chain&&store.flyer_id===price.flyer_id).map(store=>({
  ...store,...price,id:date+'-'+price.id+'-'+store.id,batch_id:date,snapshot_date:date,
  price_row_id:price.id,store_location_id:store.id,
 })));
 return {date,prices,stores,summary,rows};
}
function dataset(includeHistory=false){
 const base=path.join(ROOT,'data/grocery');
 const batches=[snapshot(base,'2026-11-25')];
 if(includeHistory){
  const history=path.join(base,'history');
  for(const folder of fs.readdirSync(history).filter(name=>/^snapshot_\d{4}-\d{2}-\d{2}$/.test(name)).sort())
   batches.push(snapshot(path.join(history,folder),folder.slice(9)));
 }
 return {batches,rows:batches.flatMap(batch=>batch.rows)};
}
module.exports={snapshot,dataset};
