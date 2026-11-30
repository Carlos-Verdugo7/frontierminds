const fs=require('node:fs');
const ts=require('typescript');
// Dependency-aware loading for the pure TypeScript modules used by offline QA.
require.extensions['.ts']=(mod,file)=>{
 const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{
  module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022
 }}).outputText;
 mod._compile(js,file);
};
module.exports=(relative)=>require(require('node:path').resolve(__dirname,'../..',relative));
