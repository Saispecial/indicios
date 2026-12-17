import {test} from 'node:test'
import assert from 'node:assert/strict'
import {projection} from '../public/engine.js'
import {openLab,rate,compare,report,ingest} from '../research.js'
test('Approved browser projection round-trips through analyst review with deduplication',()=>{
 const db=openLab()
 const summary=projection({kind:'exam',answers:{device:1},review:true,share:true,decision:'approve'})
 const id=ingest(db,JSON.parse(JSON.stringify(summary)))
 assert.equal(ingest(db,summary),id)
 assert.throws(()=>ingest(db,{...summary,identity:'forbidden'}))
 assert.throws(()=>ingest(db,{...summary,synthetic:false}))
 assert.throws(()=>ingest(db,{...summary,assessment:'verified'}))
 assert.equal(report(db).length,1)
 rate(db,id,'A','clarify')
 assert.equal(report(db)[0].comparison,'pending')
 rate(db,id,'B','adequate')
 assert.equal(report(db)[0].comparison,'discuss')
 assert.throws(()=>rate(db,id,'C','abstain'))
 db.close()
})
test('Reproducible paired replay across three arms',()=>{
 const db=openLab()
 const results=compare(db)
 assert.deepEqual(results,compare(db))
 assert.equal(results.length,3)
 assert.ok(results.every(row=>row.cases===10))
 db.close()
})
