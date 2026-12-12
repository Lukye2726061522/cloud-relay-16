"use strict";
const {readFileSync}=require("node:fs");
const {join}=require("node:path");
const {createContext,runInContext}=require("node:vm");
const assert=require("node:assert/strict");
const text=readFileSync(join(__dirname,"Cloud-Relay-16-Ranked-Preview.html"),"utf8");
const raw=JSON.parse(readFileSync(join(__dirname,"relay-decks.json"),"utf8"));
const elems=new Map();
const el=id=>{if(!elems.has(id))elems.set(id,{textContent:"",style:{},setAttribute(){},replaceChildren(...items){this.items=items;},focus(){}});return elems.get(id);};
const buttons=Array.from({length:3},(_,pick)=>({dataset:{pick}}));
const stored=new Map(),events={};let now=0,tick;
const ctx=createContext({
 document:{getElementById:el,documentElement:{},querySelectorAll:()=>buttons,createElement:()=>({}),addEventListener:(name,fn)=>events[name]=fn},
 localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)},
 performance:{now:()=>now},setInterval:fn=>tick=fn
});
runInContext(text.split("<script>")[1].split("</script>")[0],ctx);
const read=e=>runInContext(e,ctx);
const day=read("relayDay"), sourceDeck=raw[day%16];
assert.equal(read("JSON.stringify(relayDeck)"),JSON.stringify(sourceDeck));
assert.equal(el("time").textContent,"60");
el("start").onclick();
assert.equal(read("s.target"),sourceDeck[0]);
events.keydown({key:String(sourceDeck[0]+1),preventDefault(){}});
assert.equal(read("s.hits"),1);assert.equal(read("s.target"),sourceDeck[1]);
now=160;buttons[sourceDeck[1]].onclick();assert.equal(read("s.hits"),2);
el("language").onclick();assert.equal(ctx.document.documentElement.lang,"vi");
now=60000;tick();assert.equal(read("s.mode"),"result");assert.ok(el("cue").textContent.includes("Tổng điểm"));
assert.equal(stored.size,1);
now=72000;tick();assert.equal(read("s.mode"),"idle");assert.equal(read("s.score"),0);
el("start").onclick();assert.equal(read("s.target"),sourceDeck[0]);
assert.equal(read("s.hits"),0);assert.equal(read("s.combo"),0);assert.equal(el("time").textContent,"60");
for(let i=0;i<375;i++){now=72000+i*160;buttons[sourceDeck[i]].onclick();}
assert.equal(read("s.hits"),375);assert.equal(read("s.target"),sourceDeck[375]);
now=132000;tick();assert.equal(read("s.mode"),"result");assert.equal(stored.size,1);
console.log("Ranked preview: exact generated deck, key/click, locale, score, reset, safe maximum attempt pace, daily storage passed (simulated DOM).");
