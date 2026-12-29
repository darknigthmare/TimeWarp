import test from "node:test";import assert from "node:assert/strict";import {heightAt,terrainGrid,moveBody} from "../src/terrain.mjs";
test("grid dimensions",()=>{const g=terrainGrid(10,4);assert.equal(g.vertices.length,75);assert.equal(g.indices.length,96)});
test("deterministic terrain",()=>assert.equal(heightAt(5,8),heightAt(5,8)));
test("obstacle blocks motion",()=>{const b={x:0,z:0,y:heightAt(0,0)+1.7};assert.equal(moveBody(b,{x:1,z:0},.1,{obstacles:[{x:.4,z:0,radius:.2}]}).x,0)});
test("jump lifts body",()=>{const b={x:0,z:0,y:heightAt(0,0)+1.7};assert.ok(moveBody(b,{x:0,z:0,jump:true},.1).y>b.y)});
