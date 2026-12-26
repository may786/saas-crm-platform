import test from 'node:test';
import assert from 'node:assert/strict';
import {validateDeal,pipeline,validStage} from '../src/deals.ts';
test('normalizes incoming deal',()=>assert.deepEqual(validateDeal({name:' Hello ',company:' Acme ',value:100,stage:'Lead',tenant:'ignored'}),{name:'Hello',company:'Acme',value:100,stage:'Lead'}));
test('rejects negative noninteger or invalid stage',()=>{for(const value of [-1,1.5])assert.throws(()=>validateDeal({name:'D',company:'C',value,stage:'Lead'}));assert.equal(validStage('Unknown'),false)});
test('summarizes all five stages and values',()=>{const rows=pipeline([{name:'D',company:'C',value:100,stage:'Won'}]);assert.equal(rows.length,5);assert.deepEqual(rows[3],{stage:'Won',count:1,value:100})});
