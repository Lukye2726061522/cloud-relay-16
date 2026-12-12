"use strict";
const fs = require("node:fs");
const path = require("node:path");
const inDir=__dirname;
const data=JSON.parse(fs.readFileSync(path.join(inDir,"relay-decks.json"),"utf8"));
if(!Array.isArray(data)||data.length!==16||new Set(data.map(a=>JSON.stringify(a))).size!==16)throw Error("Expected 16 unique decks");
for(const d of data){
  if(!Array.isArray(d)||d.length!==384)throw Error("Expected 384 beacons per deck");
  for(let i=0;i<d.length;i+=3){
    if(d.slice(i,i+3).sort().join(",")!=="0,1,2" || (i>0 && d[i-1]===d[i]))throw Error("Bad deck at "+i);
  }
}
let source=fs.readFileSync(path.join(inDir,"Cloud-Relay-16.html"),"utf8");
function replace(a,b){
 if(source.split(a).length!==2)throw Error("Unexpected source anchor: "+a);
 source=source.replace(a,b);
}
replace('const CloudRelay = (() => {','const relayDecks = '+JSON.stringify(data)+';\nconst relayDay = Math.floor(Date.now()/86400000);\nconst relayDeck = relayDecks[relayDay % relayDecks.length];\nconst CloudRelay = (() => {');
replace('since:0, end:0, next:0','since:0, end:0, next:0, unlock:0, index:0');
replace('target:targetExcept(-1,random)','target:relayDeck[0]');
replace('target:targetExcept(s.target,random),since:now','target:relayDeck[s.index+1],index:s.index+1,since:now');
replace('storageKey="cloud-relay-16-preview"','storageKey="cloud-relay-16-ranked-"+relayDay');
replace('Saved on this device only. No names or sign-in.','Today’s course is the same for everyone. Scores stay on this device.');
replace('Chỉ lưu trên thiết bị này. Không cần tên hay tài khoản.','Mọi người chơi cùng chuỗi hình hôm nay. Điểm chỉ lưu trên thiết bị này.');
const out=path.join(inDir,"Cloud-Relay-16-Ranked-Preview.html");
fs.writeFileSync(out,source,"utf8");
console.log("Private preview built with "+data.length+" balanced challenge decks.");
