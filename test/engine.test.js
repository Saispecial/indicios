import {test} from 'node:test'
import assert from 'node:assert/strict'
import {valid,assess,questions,projection,counts,csv} from '../public/engine.js'
import {run} from '../public/fixtures.js'
for(const r of run())test(r.name,()=>assert.ok(r.pass))
const example={kind:'work',answers:{notice:0},review:true,share:true,group:true,decision:'approve'}
test('Permissions, redaction and consent withdrawal',()=>{
 for(const review of [true,false])for(const share of [true,false])for(const decision of ['approve','hold','pending']){
  const out=projection({...example,review,share,decision,secret:'private'})
  assert.equal(!!out,review&&share&&decision==='approve')
  if(out){assert.ok(!csv([out]).includes('private'));assert.equal(out.answers,undefined)}
 }
 assert.equal(projection({...example,kind:'school',answers:{}}),null)
 assert.equal(projection({...example,answers:{score:0}}),null)
})
test('No small groups, held cases or unauthorized reports',()=>{
 const records=[example,example,{...example,group:false},{...example,decision:'hold'}]
 assert.equal(counts(records)[1].count,null)
 assert.equal(counts([...records,example])[1].count,3)
})
test('Walk every reachable branch, including early stops and skips',()=>{
 let paths=0
 function walk(c){
  assert.ok(valid(c))
  const {gate,next}=assess(c)
  if(gate){assert.ok(!c.detail&&c.kind!=='school');return walk({...c,detail:true})}
  if(!next){paths++;return}
  if(questions[next].detail)assert.ok(c.detail&&c.kind!=='school')
  questions[next].options.forEach((_,i)=>walk({...c,answers:{...c.answers,[next]:i}}))
 }
 for(const kind of ['work','exam','school'])for(const fixed of [true,false])walk({kind,answers:{},fixed})
 console.log('Terminal paths:',paths)
})
