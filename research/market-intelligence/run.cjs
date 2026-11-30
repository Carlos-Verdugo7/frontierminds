#!/usr/bin/env node
// Read-only, offline, reproducible profile + separate synthetic backtest.
const load=require('../../tests/helpers/typescript.cjs');
const {dataset}=require('./dataset.cjs');
const {profileEvidence,collectionQueue}=load('src/lib/market-intelligence/core.ts');
const {historicalAnalysis}=load('src/lib/market-intelligence/history.ts');
const {runSyntheticExperiment,syntheticMarket}=load('src/lib/market-intelligence/experiment.ts');
const includeHistory=process.argv.includes('--history');
const {rows}=dataset(includeHistory);
const asOf=includeHistory?'2026-11-30':'2026-11-27';
process.stdout.write(JSON.stringify({
 evidence:includeHistory?'Repository original plus five user-supplied historical batches. Not a live database audit.':'Repository snapshot from 2026-11-25. Not a live database audit.',
 profile:profileEvidence(rows,asOf),
 queue:collectionQueue(rows,asOf),
 historical:historicalAnalysis(rows,asOf),
 syntheticExperiment:{
   evidence:'FICTITIOUS deterministic fixture, not real supermarket savings.',
   metrics:runSyntheticExperiment(syntheticMarket(),4)
 }
},null,2)+'\n');
