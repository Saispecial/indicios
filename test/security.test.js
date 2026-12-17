import test from 'node:test'
import assert from 'node:assert/strict'
import {db} from '../public/db.js'
import {projection,counts} from '../public/engine.js'
import handler from '../api/check.js'
import settings from '../vercel.json' with {type:'json'}

const r={kind:'work',id:crypto.randomUUID(),time:1,answers:{notice:0},review:true,group:true,share:true,decision:'approve'}
test('Reject invalid consent types, identifiers, extra data, child disclosure and impossible paths',async()=>{
 for(const change of [{share:'false'},{review:1},{group:[]},{id:'invalid'},{notes:'text'},{kind:'school',answers:{}},{answers:{score:0}},{review:false}]){
  await assert.rejects(db('put',{...r,...change}))
 }
 assert.equal(projection({...r,share:'false'}),null)
 assert.equal(counts(Array(3).fill({...r,group:1}))[1].count,null)
})
test('Isolated copies, withdrawal and session reset',async()=>{
 await db('put',r)
 const copy=await db('get',r.id)
 copy.share=false
 assert.ok(projection(await db('get',r.id)))
 await db('put',{...copy,decision:'pending'})
 assert.equal(projection(await db('get',r.id)),null)
 await db('clear')
 assert.deepEqual(await db('getAll'),[])
})
test('Check endpoint is read only and ignores all request data',async()=>{
 for(const [method,url,headers,expected] of [['POST','/',{},405],['GET','/?q=PRIVATE_INPUT',{},200],['GET','/',{'content-length':'12'},200],['GET','/',{'transfer-encoding':'chunked'},200],['GET','/',{},200]]){
  const res={statusCode:200,setHeader(){},end(body){this.body=body}}
  await handler({method,url,headers},res)
  assert.equal(res.statusCode,expected)
  assert.ok(!res.body.includes('PRIVATE_INPUT'))
  if(expected!==200)assert.equal(res.body,'{}')
 }
})
test('Restrictive deployment policy',()=>{
 const h=Object.fromEntries(settings.headers[0].headers.map(x=>[x.key,x.value]))
 for(const key of ['connect-src','frame-ancestors','form-action','default-src'])assert.ok(h['Content-Security-Policy'].includes(key+" 'none'"))
 assert.equal(h['Cache-Control'],'no-store')
})
test('Workshop veto, withdrawal, reset and both languages in simulated DOM',async()=>{
 const events={},nodes={}
 globalThis.document={documentElement:{},querySelector:k=>nodes[k]??={focus(){}},addEventListener:(k,v)=>events[k]=v}
 globalThis.window={addEventListener:(k,v)=>events[k]=v,scrollTo(){}}
 const tick=()=>new Promise(resolve=>setImmediate(resolve))
 const click=async act=>{
  events.click({target:{closest:()=>({dataset:{act}})}})
  await tick()
 }
 await import('../public/app.js')
 await tick()
 try{
  await click('community')
  assert.match(nodes.main.innerHTML,/Derecho a veto/)
  await click('lang')
  await click('revise')
  assert.match(nodes.main.innerHTML,/Which selection criteria/)
  await click('veto')
  assert.match(nodes.main.innerHTML,/Proposal withdrawn/)
  await click('seed')
  assert.equal((await db('getAll')).length,3)
  await click('reset')
  assert.equal((await db('getAll')).length,0)
  await click('new:work')
  await click('answer:0')
  await click('finish')
  for(const opt of ['review','share'])events.change({target:{dataset:{opt},checked:true}})
  await click('save')
  await click('approve')
  assert.match(nodes.main.innerHTML,/data-act="json"/)
  const [record]=await db('getAll')
  await click('open:'+record.id)
  events.change({target:{dataset:{opt:'review'},checked:false}})
  await click('save')
  assert.equal(projection(await db('get',record.id)),null)
 }finally{events.pagehide()}
})
