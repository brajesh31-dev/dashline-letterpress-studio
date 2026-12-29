import {PRESETS,createBench,measure,path} from "./model.mjs";
const $=id=>document.getElementById(id),keys=["shape","dash","gap","phase"];
const preset=location.hash.slice(1),ns="http://www.w3.org/2000/svg";
const bench=createBench(Object.hasOwn(PRESETS,preset)?PRESETS[preset]:PRESETS.stair);
let selected=0;
function sync(){
  for(const k of keys) $(k).value=String(bench.state[k]);
  draftRead();
}
function draftRead(){
  for(const k of ["dash","gap","phase"]) $(k+"-out").textContent=$(k).value;
}
function render(msg){
  const m=measure(bench.state),group=$("dashes"),inspect=$("inspect");
  group.replaceChildren();
  inspect.replaceChildren();
  selected=Math.min(selected,Math.max(0,m.intervals.length-1));
  $("guide").setAttribute("d",path(m.points));
  for(const [i,part] of m.intervals.entries()){
    const p=document.createElementNS(ns,"path");
    for(const [k,v] of Object.entries({
      d:path(part.points),"data-start":part.start,"data-end":part.end,
      "data-index":i,class:i===selected?"selected":""
    })) p.setAttribute(k,String(v));
    group.append(p);
    const o=document.createElement("option");
    o.value=String(i);
    o.textContent="Dash "+(i+1)+" / "+part.start+"–"+part.end;
    inspect.append(o);
  }
  inspect.value=String(selected);
  inspect.disabled=!m.intervals.length;
  const p=m.intervals[selected];
  $("receipt").textContent=p?"Dash "+(selected+1)+" · "+p.start+"–"+p.end+
    " · "+p.length+" toy units · "+p.points.map(v=>v.map(x=>x.toFixed(2)).join(", ")).join(" → "):
    "No positive-length interval";
  $("count").textContent=m.intervals.length;
  $("length").textContent=m.length.toFixed(2);
  $("covered").textContent=m.covered.toFixed(2);
  $("coverage").textContent=(m.coverage*100).toFixed(2)+"%";
  $("shift").textContent=m.shift+" / "+m.period;
  $("applied").textContent=m.shape+" / "+m.dash+" / "+m.gap+" / "+m.phase;
  $("history").textContent=bench.depth;
  $("undo").disabled=!bench.depth;
  $("title-dash").textContent=m.shape+" path, "+m.intervals.length+" on intervals";
  $("status").textContent=msg;
}
$("form").addEventListener("input",()=>{
  draftRead();
  $("status").textContent="Draft changed. Apply to register the rhythm.";
});
$("form").addEventListener("submit",e=>{
  e.preventDefault();
  const next=Object.fromEntries(keys.map(k=>[k,$(k).value]));
  const changed=bench.apply(next);
  sync();
  render(changed?"Dash rhythm registered.":"No change.");
});
$("undo").addEventListener("click",()=>{
  bench.undo();
  sync();
  render("Previous rhythm restored.");
});
$("reset").addEventListener("click",()=>{
  bench.reset();
  selected=0;
  sync();
  render("Opening rhythm restored.");
});
$("inspect").addEventListener("change",()=>{
  selected=Number($("inspect").value);
  render("Interval inspected.");
});
sync();
render("Opening rhythm.");
