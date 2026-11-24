import test from 'node:test';
import assert from 'node:assert/strict';
import { gunzipSync } from 'node:zlib';
import { gzipEvidenceText } from './evidence-compression.mjs';

test('native gzip evidence preserves complete UTF-8 trace payloads',async()=>{
  const payload=JSON.stringify({mission:'04E',frames:Array.from({length:600},(_,i)=>({time:i/10,visibleActorIds:Array.from({length:100},(_,id)=>id),pageVisibility:'visible'}))});
  const blob=await gzipEvidenceText(payload);
  const recovered=gunzipSync(Buffer.from(await blob.arrayBuffer())).toString('utf8');
  assert.equal(recovered,payload);
  assert.ok(blob.size<payload.length/5);
});

