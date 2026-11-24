import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const m=JSON.parse(readFileSync(new URL('./asset-manifest.json',import.meta.url),'utf8'));
const project=([x,y])=>[m.world.origin[0]+(x-y)*m.world.tileWidth/2,m.world.origin[1]+(x+y)*m.world.tileHeight/2];
const inRect=(p,poly)=>p[0]>poly[0][0]&&p[0]<poly[1][0]&&p[1]>poly[0][1]&&p[1]<poly[2][1];
test('fixture uses an exact 2:1 projection and consistent seat anchor',()=>{
 assert.equal(m.world.tileWidth/m.world.tileHeight,2);assert.deepEqual(project(m.sofa.seatAnchors[0].world),m.sofa.seatAnchors[0].screen);
 assert.deepEqual(project(m.sofa.groundAnchor.world),m.sofa.groundAnchor.screen);assert.deepEqual(project(m.bar.groundAnchor.world),m.bar.groundAnchor.screen);
});
test('candidate bar and sofa approach anchors are outside their collision rectangles',()=>{
 for(const a of m.bar.approaches)assert.equal(inRect(a.world,m.bar.collision.worldPolygon),false);
 assert.equal(inRect(m.sofa.approach.world,m.sofa.collision.worldPolygon),false);
 assert.equal(inRect(m.sofa.seatAnchors[0].world,m.sofa.collision.worldPolygon),true);
});
