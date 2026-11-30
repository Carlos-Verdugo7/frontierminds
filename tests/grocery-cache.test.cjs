const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const Module=require('node:module');
const ts=require('typescript');
const loadPure=require('./helpers/typescript.cjs');

function load(relative,mocks){
 const file=path.join(__dirname,'..',relative);
 const code=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{
  module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022
 }}).outputText;
 const mod=new Module(file,module);mod.filename=file;
 mod.paths=Module._nodeModulePaths(path.dirname(file));
 const requireFromFile=mod.require.bind(mod);
 mod.require=name=>Object.hasOwn(mocks,name)?mocks[name]:requireFromFile(name);
 mod._compile(code,file);return mod.exports;
}

test('every published query page shares an invalidation tag; fresh research reads bypass caching',async t=>{
 const originalUrl=process.env.SUPABASE_URL;
 const originalKey=process.env.SUPABASE_PUBLISHABLE_KEY;
 process.env.SUPABASE_URL='https://grocery-test.supabase.co';
 process.env.SUPABASE_PUBLISHABLE_KEY='test-public-key';
 t.after(()=>{
  if(originalUrl===undefined)delete process.env.SUPABASE_URL;else process.env.SUPABASE_URL=originalUrl;
  if(originalKey===undefined)delete process.env.SUPABASE_PUBLISHABLE_KEY;else process.env.SUPABASE_PUBLISHABLE_KEY=originalKey;
 });
 const calls=[];
 t.mock.method(global,'fetch',async(url,options)=>{
  calls.push({url,options});
  const rows=new URL(url).searchParams.get('offset')==='0'?Array(1000).fill({}):[];
  return {ok:true,status:200,json:async()=>rows};
 });
 const data=load('src/lib/grocery/data.ts',{
  'server-only':{},'./selection':loadPure('src/lib/grocery/selection.ts')
 });
 assert.equal((await data.published()).error,null);
 assert.equal(calls.length,2);
 for(const {options} of calls){
  assert.deepEqual(options.next,{revalidate:300,tags:[data.PUBLISHED_GROCERY_TAG]});
  assert.equal(options.cache,undefined);
 }
 calls.length=0;
 assert.equal((await data.published({fresh:true})).error,null);
 assert.equal(calls.length,2);
 for(const {options} of calls){
  assert.equal(options.cache,'no-store');assert.equal(options.next,undefined);
 }
});

for(const action of ['publish','import','remove']){
 test(`${action} invalidates published data only after an authorized successful database write`,async()=>{
  let authorized=true,originAllowed=true,ok=true;
  const events=[];
  const cache=load('src/lib/grocery/cache.ts',{
   'server-only':{},'./data':{PUBLISHED_GROCERY_TAG:'published-grocery-prices'},
   'next/cache':{
    revalidateTag:(tag,profile)=>events.push(['tag',tag,profile]),
    revalidatePath:(...args)=>events.push(['path',...args])
   }
  });
  const route=load(`src/app/admin/grocery-prices/${action}/route.ts`,{
   '@/lib/grocery/admin':{currentAdmin:async()=>authorized?'test-token':null,sameOrigin:()=>originAllowed,adminHeaders:{}},
   '@/lib/grocery/data':{request:async()=>{events.push(['write']);return {ok};}},
   '@/lib/grocery/cache':cache,
   '@/lib/grocery/csv':loadPure('src/lib/grocery/csv.ts')
  });
  function request(){
   const form=new FormData();
   form.set('snapshot_date','2026-11-27');
   form.set('confirm','on');form.set('price_row_id','1');
   form.set('batch_id','00000000-0000-0000-0000-000000000001');
   if(action==='import')for(const kind of ['prices','stores']){
    form.set(`${kind}_file`,new File([
     fs.readFileSync(path.join(__dirname,`../data/grocery/wpb_grocery_${kind}.csv`))
    ],`${kind}.csv`,{type:'text/csv'}));
   }
   return {url:`https://example.com/admin/grocery-prices/${action}`,headers:new Headers(),formData:async()=>form};
  }
  assert.equal((await route.POST(request())).status,303);
  assert.deepEqual(events.slice(0,2),[['write'],['tag','published-grocery-prices',{expire:0}]]);
  assert.ok(events.some(e=>e[0]==='path'&&e[1]==='/api/grocery-prices/current'));
  events.length=0;ok=false;
  assert.match((await route.POST(request())).headers.get('location'),/error=database/);
  assert.deepEqual(events,[['write']]);
  events.length=0;authorized=false;
  assert.equal((await route.POST(request())).status,401);assert.deepEqual(events,[]);
  authorized=true;originAllowed=false;
  assert.equal((await route.POST(request())).status,403);assert.deepEqual(events,[]);
 });
}
