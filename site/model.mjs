const freeze=ps=>Object.freeze(ps.map(p=>Object.freeze(p)));
export const PATHS=Object.freeze({
  stair:freeze([[20,40],[120,40],[120,110],[220,110],[220,180],[300,180]]),
  zig:freeze([[20,180],[80,100],[140,180],[200,100],[260,180]]),
  corner:freeze([[25,220],[25,60],[145,60],[145,140],[285,140]]),
  bracket:freeze([[40,40],[280,40],[280,220],[80,220]])
});
export const DEFAULT=Object.freeze({shape:"stair",dash:20,gap:10,phase:0});
export const PRESETS=Object.freeze({
  stair:DEFAULT,zig:Object.freeze({shape:"zig",dash:30,gap:15,phase:10}),
  corner:Object.freeze({shape:"corner",dash:40,gap:20,phase:15}),
  bracket:Object.freeze({shape:"bracket",dash:10,gap:25,phase:20})
});
function bound(v,min,max,step,fallback){
  const n=Number(v);
  return Number.isFinite(n)?Math.min(max,Math.max(min,Math.round(n/step)*step)):fallback;
}
export function normalize(raw={}){
  return {
    shape:Object.hasOwn(PATHS,raw.shape)?raw.shape:"stair",
    dash:bound(raw.dash,10,40,10,20),gap:bound(raw.gap,5,25,5,10),
    phase:bound(raw.phase,0,60,5,0)
  };
}
export function segments(points){
  let position=0;
  return points.slice(1).map((b,i)=>{
    const a=points[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]),start=position;
    position+=length;
    return {a,b,length,start,end:position};
  }).filter(s=>s.length>0);
}
export function positionAt(list,d){
  const s=list.find(x=>d<=x.end)||list[list.length-1];
  const v=Math.min(1,Math.max(0,(d-s.start)/s.length));
  return s.a.map((a,i)=>a+(s.b[i]-a)*v);
}
export function subpath(list,start,end){
  return [positionAt(list,start),...list.filter(x=>x.end>start&&x.end<end).map(x=>x.b),
    positionAt(list,end)];
}
export const path=points=>"M "+points.map(p=>p.join(" ")).join(" L ");
export function measure(raw){
  const s=normalize(raw),points=PATHS[s.shape],list=segments(points);
  const length=list[list.length-1].end,period=s.dash+s.gap,shift=s.phase%period,intervals=[];
  for(let start=-shift;start<length;start+=period){
    const a=Math.max(0,start),b=Math.min(length,start+s.dash);
    if(b>a) intervals.push({start:a,end:b,length:b-a,points:subpath(list,a,b)});
  }
  const covered=intervals.reduce((sum,x)=>sum+x.length,0);
  return {...s,points,length,period,shift,intervals,covered,coverage:covered/length};
}
export function createBench(input=DEFAULT){
  let state=normalize(input),history=[];
  return Object.freeze({
    get state(){return {...state};},
    get depth(){return history.length;},
    apply(raw){
      const next=normalize(raw);
      if(JSON.stringify(next)===JSON.stringify(state)) return false;
      history.push(state);
      if(history.length>32) history.shift();
      state=next;
      return true;
    },
    undo(){
      if(!history.length) return false;
      state=history.pop();
      return true;
    },
    reset(){state=normalize(input);history=[];}
  });
}
