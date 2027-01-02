// Real browser, real keys. Run with `npm run test:browser` (needs Playwright and Chromium).
import assert from "node:assert/strict";
import {createRequire} from "node:module";
import {serve} from "../../scripts/serve.mjs";
import {LAYOUTS} from "../../src/layouts.mjs";
import {newSession,serialize} from "../../src/session.mjs";
let chromium;
try{({chromium}=await import("playwright"))}catch{({chromium}=createRequire("/opt/")("playwright"))}
const server=await serve(0),origin=`http://localhost:${server.address().port}`;
const browser=await chromium.launch({args:["--use-gl=swiftshader","--enable-unsafe-swiftshader"]});
async function open(seed,viewport={width:960,height:540}){
  const context=await browser.newContext({viewport}),page=await context.newPage(),problems=[];
  page.on("pageerror",e=>problems.push(e.message));page.on("console",m=>{if(m.type()==="error")problems.push(m.text())});
  page.on("request",r=>{if(!r.url().startsWith(origin)&&!r.url().startsWith("data:"))problems.push("requête externe "+r.url())});
  page.on("dialog",d=>d.accept());
  await page.goto(origin);
  if(seed){await page.evaluate(s=>{localStorage.clear();for(const [k,v] of Object.entries(s))localStorage.setItem(k,v);window.onpagehide=null},seed);await page.goto("about:blank");await page.goto(origin+"/?test")}
  else await page.goto(origin+"/?test");
  return {page,problems,context,get:f=>page.evaluate(f),enter:async()=>{await page.click("#start");await page.waitForFunction(()=>!!document.pointerLockElement)},
    stand:p=>page.evaluate(p=>timewarp.place(p.x,p.z,0),p),text:id=>page.textContent("#"+id)};
}
const until=(g,f,arg)=>g.page.waitForFunction(f,arg,{timeout:15000});
const scenarios={
  async "première époque au clavier, sauvegarde et reprise"(){
    const g=await open(),l=LAYOUTS.permian;await g.enter();
    const z=await g.get(()=>timewarp.body.z);await g.page.keyboard.down("w");await until(g,z=>Math.abs(timewarp.body.z-z)>1.5,z);await g.page.keyboard.up("w");
    await g.stand(l.sites[0]);await until(g,()=>/Ouvrir/.test(document.querySelector("#prompt").textContent));await g.page.keyboard.press("e");
    await until(g,()=>timewarp.state.sites.permian?.includes("crate"));assert.match(await g.text("eva"),/hache est usée/);
    const node=await g.get(()=>timewarp.state.ecosystems.permian.nodes.find(n=>n.kind==="wood"));await g.stand(node);
    for(let i=0;i<3;i++)await g.page.keyboard.press("e");await until(g,()=>timewarp.state.inventories.permian.counts.wood>=5);
    await g.stand({x:l.camp.x-4,z:l.camp.z});await g.page.keyboard.press("b");await until(g,()=>timewarp.state.temporal.worlds.permian.buildings.length===1);
    await g.page.keyboard.press("l");await until(g,()=>!!timewarp.state.torch);
    await g.page.evaluate(()=>document.exitPointerLock());await g.page.waitForSelector("#menu:not([hidden])");
    await g.page.reload();assert.match(await g.text("start"),/Reprendre, Permien/);
    assert.deepEqual(await g.get(()=>[timewarp.state.temporal.worlds.permian.buildings.length,timewarp.state.sites.permian]),[1,["crate"]]);
    return g;
  },
  async "chaque époque s'affiche, trace visible et saut"(){
    const s=newSession();s.sites={permian:["crate","relay","wreck"]};s.temporal.worlds.permian.buildings=[{id:"first-shelter"}];s.echoes=["cairn","cave-fire"];s.divergence=30;
    const g=await open({"timewarp-save-v2":serialize(s)});await g.enter();
    await g.stand({x:LAYOUTS.permian.camp.x-4,z:LAYOUTS.permian.camp.z});await g.page.keyboard.press("t");
    await until(g,()=>timewarp.state.temporal.active==="jurassic");assert.equal(await g.get(()=>timewarp.state.survivor.health<=89),true);
    for(const era of ["ice-age","neolithic"]){
      await g.page.evaluate(era=>{const s=structuredClone(timewarp.state);s.temporal.unlocked.push(era);s.temporal.active=era;s.temporal.worlds[era]={resources:{},buildings:[{id:"first-shelter"}],entities:[]};s.inventories[era]={capacity:30,counts:{food:4},tools:[]};s.sites[era]=["hearth"];timewarp.set(s)},era);
      await g.page.waitForTimeout(300);const {calls,triangles}=await g.get(()=>timewarp.info());
      assert.ok(calls>10&&calls<400,`${era}: ${calls} appels`);assert.ok(triangles<700000,`${era}: ${triangles} triangles`);
    }
    await g.stand({x:LAYOUTS.neolithic.camp.x-4,z:LAYOUTS.neolithic.camp.z});await g.page.keyboard.press("v");await g.page.waitForSelector("#colony[open]");
    await g.page.click("text=Fonder le camp");await g.page.click("text=Accueillir Nara");assert.equal(await g.get(()=>timewarp.state.colonies.neolithic.residents.length),1);
    await g.page.click("text=Accueillir Tovan");await g.page.click("#close-colony");await g.page.waitForTimeout(1300);
    if(!await g.get(()=>!!document.pointerLockElement))await g.enter();
    await g.page.evaluate(()=>{const s=structuredClone(timewarp.state);s.sites.neolithic=["spring"];s.inventories.neolithic.counts.stone=6;timewarp.set(s)});
    await g.stand(LAYOUTS.neolithic.sites[1]);await g.page.keyboard.press("e");await g.page.waitForSelector("#finale[open]");
    assert.equal(await g.text("finale-title"),"Passeur");assert.equal(await g.get(()=>document.querySelectorAll("#finale-traces li").length),2);
    return g;
  },
  async "mort, sauvegarde abîmée, réglages et petit écran"(){
    const g=await open({"timewarp-save-v2":"{abîmé","timewarp-settings":"{\"quality\":\"low\",\"volume\":9}"},{width:700,height:520});
    assert.match(await g.text("status"),/invalide/);assert.equal(await g.get(()=>localStorage.getItem("timewarp-save-v2-illisible")),"{abîmé");
    assert.equal(await g.get(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await g.enter();await g.page.evaluate(()=>{const s=structuredClone(timewarp.state);s.survivor.health=.01;s.survivor.thirst=0;timewarp.set(s)});
    await until(g,()=>timewarp.state.deaths===1&&timewarp.state.survivor.health>=59);
    const walks=async()=>{const from=await g.get(()=>({x:timewarp.body.x,z:timewarp.body.z}));await g.page.keyboard.down("w");await until(g,p=>Math.hypot(timewarp.body.x-p.x,timewarp.body.z-p.z)>1.5,from);await g.page.keyboard.up("w")};
    await walks();
    // Leaving during the death fade must neither hide the menu nor lock the save.
    await g.page.evaluate(()=>{const s=structuredClone(timewarp.state);s.survivor.health=.01;s.survivor.thirst=0;timewarp.set(s)});
    await until(g,()=>timewarp.state.survivor.health===0);await g.page.evaluate(()=>document.exitPointerLock());await g.page.waitForSelector("#menu:not([hidden])");
    assert.equal(await g.get(()=>!!document.elementFromPoint(innerWidth/2,innerHeight/2)?.closest("#menu")&&+getComputedStyle(document.querySelector("#fade")).zIndex<+getComputedStyle(document.querySelector("#menu")).zIndex),true);
    await g.page.reload();assert.equal(await g.get(()=>timewarp.state.deaths),2);await g.page.waitForTimeout(1300);await g.enter();await walks();
    return g;
  }
};
let failed=0;
// One at a time: parallel software rendering starves every page on small CI machines.
for(const [name,run] of Object.entries(scenarios)){
  try{const g=await run();assert.deepEqual(g.problems,[]);await g.context.close();console.log("ok   "+name)}
  catch(e){failed++;console.error("ÉCHEC "+name+"\n"+e.stack)}
}
await browser.close();server.close();process.exitCode=failed?1:0;
