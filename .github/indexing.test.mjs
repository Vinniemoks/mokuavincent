import test from 'node:test'
import assert from 'node:assert/strict'
import {urls,ready} from './indexing.mjs'
test('only fresh Bing totals and all 13 exact Google canonicals qualify',()=>{
  const pages = urls()
  const reports = pages.map(googleCanonical=>({googleCanonical,verdict:'PASS'}))
  const row = (InIndex,days=0)=>({Date:'/Date('+(Date.now()-days*86400000)+'-0700)/',InIndex})
  assert.equal(ready(pages,reports,[row(13),row(1,1)]),true)
  assert.equal(ready(pages,reports,[row(15,1),row(12)]),false)
  assert.throws(()=>ready(pages,reports,[row(13,9)]))
  assert.throws(()=>ready(pages,reports,[]))
  assert.equal(ready(pages,reports.slice(1),[row(13)]),false)
  reports[0].verdict='NEUTRAL'
  assert.equal(ready(pages,reports,[row(14)]),false)
})
