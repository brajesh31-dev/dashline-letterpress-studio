import test from "node:test";
import assert from "node:assert/strict";
import {PATHS,DEFAULT,normalize,measure,path,createBench} from "../site/model.mjs";
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-8,a+" != "+b);
function oracle(points,dash,gap,phase){
  const marks=[];
  let total=0;
  for(let i=1;i<points.length;i++){
    const [ax,ay]=points[i-1],[bx,by]=points[i],len=Math.hypot(bx-ax,by-ay);
    for(let j=0;j<len;j++) marks.push([ax+(bx-ax)*j/len,ay+(by-ay)*j/len]);
    total+=len;
  }
  marks.push(points[points.length-1]);
  const mask=Array.from({length:total},(_,i)=>(i+phase)%(dash+gap)<dash);
  const ranges=[];
  for(let i=0;i<total;i++){
    if(!mask[i]) continue;
    if(i===0||!mask[i-1]) ranges.push({start:i,end:i+1});
    else ranges[ranges.length-1].end=i+1;
  }
  return {marks,ranges,total,covered:mask.filter(Boolean).length};
}
test("independent unit interval mask and arclength endpoints",()=>{
  let cases=0,intervals=0;
  for(const shape of Object.keys(PATHS))
  for(let dash=10;dash<=40;dash+=10)
  for(let gap=5;gap<=25;gap+=5)
  for(let phase=0;phase<=60;phase+=5){
    const m=measure({shape,dash,gap,phase}),x=oracle(PATHS[shape],dash,gap,phase);
    assert.equal(m.length,x.total);
    assert.equal(m.covered,x.covered);
    near(m.coverage,x.covered/x.total);
    assert.deepEqual(m.intervals.map(p=>({start:p.start,end:p.end})),x.ranges);
    for(const p of m.intervals){
      const a=p.points[0],b=p.points.at(-1);
      a.forEach((v,i)=>near(v,x.marks[p.start][i]));
      b.forEach((v,i)=>near(v,x.marks[p.end][i]));
      let total=0;
      for(let i=1;i<p.points.length;i++)
        total+=Math.hypot(p.points[i][0]-p.points[i-1][0],p.points[i][1]-p.points[i-1][1]);
      near(total,p.end-p.start);
      assert.equal(p.length,p.end-p.start);
      intervals++;
    }
    cases++;
  }
  assert.equal(cases,1040);
  assert.equal(intervals,14976);
});
test("exact default, normalization, phase wrap and transactions",()=>{
  const m=measure(DEFAULT);
  assert.equal(m.length,420);
  assert.equal(m.intervals.length,14);
  assert.equal(m.covered,280);
  assert.equal(path(m.intervals[0].points),"M 20 40 L 40 40");
  assert.equal(path(m.intervals[3].points),"M 110 40 L 120 40 L 120 50");
  assert.deepEqual(measure({...DEFAULT,phase:30}).intervals,m.intervals);
  assert.deepEqual(normalize({shape:"__proto__",dash:99,gap:-1,phase:99}),
    {shape:"stair",dash:40,gap:5,phase:60});
  const b=createBench();
  assert.equal(b.apply(DEFAULT),false);
  assert.ok(b.apply({shape:"zig",dash:30,gap:15,phase:10}));
  assert.ok(b.undo());
  assert.deepEqual(b.state,DEFAULT);
  for(let i=0;i<40;i++) b.apply({...DEFAULT,phase:i%13*5});
  assert.equal(b.depth,32);
  b.reset();
  assert.deepEqual(b.state,DEFAULT);
  assert.equal(b.depth,0);
});
