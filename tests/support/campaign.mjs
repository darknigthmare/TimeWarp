import {newSession} from "../../src/session.mjs";
import {layoutOf} from "../../src/layouts.mjs";
import {enterEra,spawnBody,eraOf,bag} from "../../src/simulation.mjs";
import {foundColony,recruitResident,recruitCost,nextSite} from "../../src/progression.mjs";
import {Bot} from "./bot.mjs";
// Plays the intended route. Returns per-era seconds and metres so pacing is measured rather than guessed.
export function playCampaign({traces=false,sprint=true,torch=true}={}){
  const s=enterEra(newSession()),bot=new Bot(s,spawnBody(s),{sprint,torch}),report=[];
  const camp=()=>layoutOf(eraOf(bot.state)).camp,site=()=>bot.go(nextSite(bot.state),4.2).do("use");
  const deed=id=>{const d=layoutOf(eraOf(bot.state)).deeds.find(d=>d.id===id);for(const [k,n] of Object.entries(d.cost))bot.gather(k,(k==="food"?2:0)+n);bot.go(d,4.2).do("use")};
  const settle=()=>{bot.gather("wood",5).gather("fiber",2);if(!bag(bot.state).tools.some(t=>t.kind==="torch"))bot.do("make-torch");bot.go(camp(),5).do("build")};
  const era=fn=>{const id=eraOf(bot.state),t=bot.state.played,w=bot.walked,b=bot.bites,d=bot.deaths;fn();
    report.push({era:id,seconds:Math.round(bot.state.played-t),metres:Math.round(bot.walked-w),bites:bot.bites-b,deaths:bot.deaths-d})};
  era(()=>{site();settle();site();if(traces)deed("seeded-marsh");site();if(traces)deed("cairn");if(traces)bot.go(layoutOf("permian").sites.at(-1),5);bot.do("forward")});
  era(()=>{settle();site();bot.gather("stone",2);bot.go(nextSite(bot.state),4.2);if(!bot.state.torch)bot.do("torch");site();
    if(traces)deed("cave-fire");if((bag(bot.state).counts.stone??0)<2)bot.gather("stone",2);bot.go(layoutOf("jurassic").sites.at(-1),5).do("forward")});
  era(()=>{settle();site();bot.gather("food",4);if(traces)deed("seed-cache");
    bot.gather("food",2+recruitCost({...bot.state,colonies:{}}));bot.go(camp(),5);
    bot.state=recruitResident(foundColony(bot.state),"scout");bot.gather("wood",3);site();bot.gather("food",2);bot.go(camp(),5).do("forward")});
  era(()=>{settle();bot.gather("food",4);bot.go(camp(),5);bot.state=foundColony(bot.state);
    bot.state=recruitResident(recruitResident(bot.state,"scout"),"keeper");bot.gather("wood",2);site();bot.gather("stone",6);site()});
  return {bot,report};
}
