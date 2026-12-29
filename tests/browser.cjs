const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"../site");
const prefix="/dashline-letterpress-studio/";
const files=fs.readdirSync(root,{recursive:true});
const known=new Set(files.filter(f=>fs.statSync(path.join(root,f)).isFile()));
const mime={".html":"text/html",".mjs":"text/javascript",".css":"text/css",
  ".svg":"image/svg+xml",".xml":"application/xml",".txt":"text/plain"};
const server=http.createServer((req,res)=>{
  const u=new URL(req.url,"http://localhost");
  let file=u.pathname===prefix?"index.html":
    u.pathname.startsWith(prefix)?u.pathname.slice(prefix.length):"";
  const ok=known.has(file);
  if(!ok) file="404.html";
  res.writeHead(ok?200:404,{"Content-Type":mime[path.extname(file)]||"text/plain"});
  res.end(fs.readFileSync(path.join(root,file)));
});
async function fit(page,width,motion) {
  const f=await page.evaluate(()=>{
    const offenders=[...document.querySelectorAll("body *")].filter(e=>{
      const r=e.getBoundingClientRect();
      return r.width>0&&r.height>0&&r.right>innerWidth+.5;
    }).slice(0,10).map(e=>({tag:e.tagName,id:e.id,
      right:Math.round(e.getBoundingClientRect().right)}));
    return {ok:document.documentElement.scrollWidth<=innerWidth,
      viewport:innerWidth,scroll:document.documentElement.scrollWidth,offenders};
  });
  assert.equal(f.ok,true,"Viewport "+width+" "+motion+" "+JSON.stringify(f));
}
async function journey(browser,url,width,motion) {
  const ctx=await browser.newContext({
    viewport:{width,height:850},hasTouch:width<=390,reducedMotion:motion
  });
  const page=await ctx.newPage(),errors=[];
  page.on("pageerror",e=>errors.push(e.message));
  for(const route of ["","work.html","method.html","studio.html","privacy.html"]) {
    assert.equal((await page.goto(url+route)).status(),200);
    assert.equal(await page.locator("main h1").count(),1);
    await fit(page,width,motion);
    for(const img of await page.locator("main img").all()){
      await img.waitFor({state:"visible"});
      assert.ok(await img.evaluate(x=>x.complete&&x.naturalWidth>0));
    }
  }
  assert.equal((await page.goto(url+"bench.html")).status(),200);
  const l=id=>page.locator("#"+id),read=id=>l(id).textContent();
  await l("diagram").waitFor({state:"visible"});
  await page.locator("#dashes path").first().waitFor({state:"attached"});
  async function receipt(count,length,covered,coverage,shift,first,last){
    assert.equal(await read("count"),String(count));
    assert.equal(await read("length"),length);
    assert.equal(await read("covered"),covered);
    assert.equal(await read("coverage"),coverage);
    assert.equal(await read("shift"),shift);
    const actual=await page.locator("#dashes path").evaluateAll(es=>es.map(e=>{
      const style=getComputedStyle(e),b=e.ownerSVGElement.getBoundingClientRect();
      return {start:Number(e.dataset.start),end:Number(e.dataset.end),length:e.getTotalLength(),
        d:e.getAttribute("d"),stroke:style.stroke,strokeWidth:parseFloat(style.strokeWidth),
        visible:style.visibility==="visible"&&style.display!=="none"&&Number(style.opacity)>0,
        width:b.width,height:b.height};
    }));
    assert.equal(actual.length,count);
    assert.deepEqual([actual[0].start,actual[0].end,actual[0].d],first);
    assert.deepEqual([actual.at(-1).start,actual.at(-1).end,actual.at(-1).d],last);
    assert.ok(Math.abs(actual.reduce((sum,x)=>sum+x.length,0)-Number(covered))<1e-4);
    for(const [i,x] of actual.entries()){
      assert.ok(x.end>x.start&&Math.abs(x.length-(x.end-x.start))<1e-4);
      assert.ok(x.visible&&x.width>0&&x.height>0&&x.strokeWidth>0&&x.stroke!=="none");
      if(i>0) assert.ok(x.start>actual[i-1].end);
    }
    assert.equal(await l("inspect").locator("option").count(),count);
  }
  const first=[0,20,"M 20 40 L 40 40"],last=[390,410,"M 270 180 L 290 180"];
  await receipt(14,"420.00","280.00","66.67%","0 / 30",first,last);
  assert.equal(await page.locator('#dashes path[data-index="3"]').getAttribute("d"),
    "M 110 40 L 120 40 L 120 50");
  await l("inspect").selectOption("3");
  assert.equal(await page.locator("#dashes .selected").getAttribute("data-index"),"3");
  assert.ok((await read("receipt")).includes("90–110 · 20 toy units"));
  const saved=await l("dashes").innerHTML();
  for(const id of ["dash","gap","phase"]){
    await l(id).focus();
    await page.keyboard.press("End");
  }
  assert.equal(await l("dashes").innerHTML(),saved);
  const apply=page.getByRole("button",{name:"Apply rhythm"});
  if(width<=390) await apply.tap(); else await apply.click();
  await receipt(7,"420.00","265.00","63.10%","60 / 65",
    [5,45,"M 25 40 L 65 40"],[395,420,"M 275 180 L 300 180"]);
  assert.equal(await read("history"),"1");
  await l("undo").click();
  await receipt(14,"420.00","280.00","66.67%","0 / 30",first,last);
  await l("phase").focus();
  await page.keyboard.press("End");
  await apply.click();
  await receipt(14,"420.00","280.00","66.67%","0 / 30",first,last);
  assert.equal(await read("applied"),"stair / 20 / 10 / 60");
  await l("reset").click();
  assert.equal(await l("phase").inputValue(),"0");
  assert.ok(await l("undo").isDisabled());
  await fit(page,width,motion);
  await page.goto(url+"work.html");
  await page.getByRole("link",{name:"Open Diagonal interval ↗"}).click();
  await page.waitForURL("**/bench.html#zig");
  await page.locator("#dashes path").first().waitFor({state:"attached"});
  await receipt(10,"400.00","265.00","66.25%","10 / 45",
    [0,20,"M 20 180 L 32 164"],[395,400,"M 257 176 L 260 180"]);
  assert.equal(await l("phase").inputValue(),"10");
  await fit(page,width,motion);
  assert.equal((await page.goto(url+"absent")).status(),404);
  assert.deepEqual(errors,[]);
  await ctx.close();
}
(async()=>{
  assert.ok(process.env.CHROMIUM_PATH);
  await new Promise(r=>server.listen(0,"127.0.0.1",r));
  const browser=await chromium.launch({
    executablePath:process.env.CHROMIUM_PATH,headless:true,args:["--no-sandbox"]
  });
  try {
    const url="http://127.0.0.1:"+server.address().port+prefix;
    for(const width of [1280,768,390,320]) {
      for(const motion of ["reduce","no-preference"]) await journey(browser,url,width,motion);
    }
  } finally {
    await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
