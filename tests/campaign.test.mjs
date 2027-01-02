import test from "node:test";
import assert from "node:assert/strict";
import {playCampaign} from "./support/campaign.mjs";
import {campaignComplete} from "../src/progression.mjs";
import {restore,serialize} from "../src/session.mjs";
const show=(t,r)=>{for(const e of r.report)t.diagnostic(`${e.era}: ${e.seconds}s ${e.metres}m morsures=${e.bites} morts=${e.deaths}`)};
test("the shortest full campaign can be finished and is not trivially short",t=>{
  const r=playCampaign();show(t,r);
  assert.ok(campaignComplete(r.bot.state));
  for(const e of r.report){assert.ok(e.metres>220,e.era+" trop court");assert.ok(e.seconds>60,e.era+" trop rapide")}
  assert.deepEqual(restore(serialize(r.bot.state)),JSON.parse(serialize(r.bot.state)));
});
test("a curious player leaves every peaceful trace, and is changed by it",t=>{
  const r=playCampaign({traces:true});show(t,r);
  assert.deepEqual([...r.bot.state.echoes].sort(),["cairn","cave-fire","seed-cache","seeded-marsh"]);
  assert.equal(r.bot.state.colonies.neolithic.plots,1);
  assert.ok(campaignComplete(r.bot.state));
});
test("ignoring the torch hurts, using it well does not",t=>{
  const careless=playCampaign({torch:false}),careful=playCampaign();show(t,careless);
  assert.ok(careless.bot.bites>=4);assert.ok(careful.bot.bites<careless.bot.bites);
});
