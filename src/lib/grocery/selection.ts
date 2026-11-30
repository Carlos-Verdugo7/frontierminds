/** Snapshot IDs and CSV row IDs are local to a batch, not stable store identities. */
export type SourceRow = {
 chain:string;flyer_id:string;address:string;city:string;state:string;zip:string;
 snapshot_date:string;valid_from:string;valid_to:string;palm_beach_county:'yes'|'no';
};
const normalize=(value:string)=>value.trim().toLowerCase().replace(/\s+/g,' ');
export function sourceLocationKey(row:SourceRow){
 return JSON.stringify([row.chain,row.flyer_id,row.address,row.city,row.state,row.zip].map(normalize));
}
/** Each dated import is a complete edition for its included flyer/location pairs.
 * Select those pairs independently, then apply validity. A missing product in a
 * replacement edition must not reappear from an older snapshot.
 */
export function latestSourceRows<T extends SourceRow>(rows:T[],asOf:string):T[]{
 const newest=new Map<string,string>();
 for(const row of rows){
  if(row.snapshot_date>asOf)continue;
  const key=sourceLocationKey(row);
  if(row.snapshot_date>(newest.get(key)||''))newest.set(key,row.snapshot_date);
 }
 return rows.filter(row=>row.snapshot_date<=asOf&&newest.get(sourceLocationKey(row))===row.snapshot_date);
}
export function currentSourceRows<T extends SourceRow>(rows:T[],asOf:string,county:'yes'|'all'='yes'):T[]{
 return latestSourceRows(rows,asOf).filter(row=>(county==='all'||row.palm_beach_county==='yes')&&
  row.valid_from<=asOf&&row.valid_to>=asOf);
}
