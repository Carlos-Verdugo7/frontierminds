import {comparable,daysBetween,locationKey,type PriceEvidence} from './core';

export type HistoricalPoint={
 date:string;validFrom:string;validTo:string;price:number;sourceUrls:string[];locations:string[];
};
export type HistoricalSeries={
 key:string;chain:string;flyerId:string;product:string;comparison:string;unit:string;
 specification:string;conditions:string;points:HistoricalPoint[];
};
export type HistoricalChange={
 series:HistoricalSeries;previous:HistoricalPoint;latest:HistoricalPoint;
 change:number;percentChange:number;days:number;sharedLocations:number;
};
const normalize=(value:unknown)=>String(value??'').trim().toLowerCase().replace(/\s+/g,' ');
function identity(row:PriceEvidence){
 // Broad compare_item groups alone can mix cuts, brands, pack sizes or offers.
 return JSON.stringify([
  row.chain,row.flyer_id,row.item_en,row.brand,row.size,row.origin,
  row.compare_item,row.compare_unit,row.compare_qty,row.deal_qty,
  row.price_type,row.membership_required,row.notes,row.match_note,
 ].map(normalize));
}
export function historicalAnalysis(rows:PriceEvidence[],asOf:string){
 daysBetween(asOf,asOf); // Validate the reporting cutoff.
 const candidates=new Map<string,Map<string,PriceEvidence[]>>();
 let excludedRows=0;
 for(const row of rows){
  if(!comparable(row)||row.snapshot_date>asOf||row.valid_from>asOf){excludedRows++;continue;}
  try{daysBetween(row.snapshot_date,row.valid_from);daysBetween(row.valid_from,row.valid_to);}
  catch{excludedRows++;continue;}
  if(row.valid_to<row.valid_from){excludedRows++;continue;}
  const key=identity(row),editions=candidates.get(key)||new Map<string,PriceEvidence[]>();
  // A flyer edition copied into a later batch is still one price observation.
  const edition=JSON.stringify([row.valid_from,row.valid_to]);
  editions.set(edition,[...(editions.get(edition)||[]),row]);candidates.set(key,editions);
 }
 const series:HistoricalSeries[]=[],changes:HistoricalChange[]=[];
 let conflictingEditions=0,duplicateExpandedRows=0,disjointLocationPairs=0,sameDateEditions=0;
 for(const [key,editions] of candidates){
  const points:HistoricalPoint[]=[];
  let representative:PriceEvidence|undefined;
  for(const expanded of editions.values()){
   const prices=new Set(expanded.map(row=>Number(row.price_per_compare_unit)));
   if(prices.size!==1){conflictingEditions++;continue;}
   const first=[...expanded].sort((a,b)=>a.snapshot_date.localeCompare(b.snapshot_date)||a.id.localeCompare(b.id))[0];
   if(!representative||first.snapshot_date>representative.snapshot_date||
    (first.snapshot_date===representative.snapshot_date&&first.id.localeCompare(representative.id)<0))representative=first;
   duplicateExpandedRows+=expanded.length-1;
   points.push({
    date:first.snapshot_date>first.valid_from?first.snapshot_date:first.valid_from,
    validFrom:first.valid_from,validTo:first.valid_to,price:Number(first.price_per_compare_unit),
    sourceUrls:[...new Set(expanded.map(row=>row.source_url).filter((url):url is string=>Boolean(url)))].sort(),
    locations:[...new Set(expanded.map(locationKey))].sort(),
   });
  }
  if(!representative)continue;
  // Multiple editions learned on one date cannot establish an ordered change.
  const dateCounts=new Map<string,number>();
  for(const point of points)dateCounts.set(point.date,(dateCounts.get(point.date)||0)+1);
  const usable=points.filter(point=>dateCounts.get(point.date)===1).sort((a,b)=>a.date.localeCompare(b.date));
  sameDateEditions+=points.length-usable.length;
  if(!usable.length)continue;
  const r=representative;
  const item:HistoricalSeries={key,chain:r.chain,flyerId:r.flyer_id,
   product:r.item_es||r.item_en,comparison:r.compare_item!,unit:r.compare_unit!,
   specification:[r.item_en,r.brand,r.size].filter(Boolean).join(' · '),
   conditions:[r.price_type,'Membresía: '+r.membership_required,r.notes].filter(Boolean).join(' · '),points:usable};
  series.push(item);
  for(let index=1;index<usable.length;index++){
   const previous=usable[index-1],latest=usable[index];
   const sharedLocations=previous.locations.filter(location=>latest.locations.includes(location)).length;
   if(!sharedLocations){disjointLocationPairs++;continue;}
   const change=Number((latest.price-previous.price).toFixed(6));
   changes.push({series:item,previous,latest,change,
    percentChange:100*change/previous.price,days:daysBetween(previous.date,latest.date),sharedLocations});
  }
 }
 series.sort((a,b)=>a.key.localeCompare(b.key));
 changes.sort((a,b)=>b.latest.date.localeCompare(a.latest.date)||Math.abs(b.percentChange)-Math.abs(a.percentChange)||a.series.key.localeCompare(b.series.key));
 return {asOf,series,changes,summary:{
  series:series.length,repeatedSeries:series.filter(item=>item.points.length>=2).length,
  independentEditionObservations:series.reduce((sum,item)=>sum+item.points.length,0),
  comparisons:changes.length,increases:changes.filter(item=>item.change>0).length,
  decreases:changes.filter(item=>item.change<0).length,unchanged:changes.filter(item=>item.change===0).length,
  conflictingEditions,duplicateExpandedRows,disjointLocationPairs,sameDateEditions,excludedRows,
 }};
}
