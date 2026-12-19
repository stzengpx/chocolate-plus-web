const fs=require('node:fs'),assert=require('node:assert/strict');
const elements={};
global.document={getElementById:id=>elements[id]??={selectedIndex:0,add(){},append(){},textContent:''},createElement:()=>({append(){},add(){}})};
global.Option=class {};
global.window=global;
global.confirm=()=>true;
if(!global.navigator) global.navigator={};
const src=fs.readFileSync('index.html','utf8').split('<script>')[1].split('</script>')[0];
const mock=fs.readFileSync('test.py','utf8').split('page.evaluate("""()=>{')[1].split('}""")')[0];
eval(src+'\n'+mock+`
(async()=>{
assert.deepEqual([...frame(17)],[0,89,17,0,0,0,255]);
assert.equal(modes.length,13);
assert.equal(edited[15],6);
$('add').onclick();
assert.equal(edited[18],1);
$('mode').selectedIndex=3;
$('mode').onchange();
assert.equal($('editor').hidden,false);
$('reset').onclick();
assert.deepEqual(edited,original);
await $('connect').onclick();
assert(live());assert(!$('auto').disabled);assert(!$('writeAll').disabled);assert($('writeDiff').disabled);
assert.equal(original.length,23646);
assert(original.every((x,i)=>x===i%256));
assert.equal(commands.length,186);
assert(commands.every(c=>[17,35].includes(c)));
assert.equal(switchBase(3,7,3)+416,13436);
assert.equal(switchBase(10,5,3)+2,13508);
assert.equal(switchBase(11,5,3)+421,23636);
for(const v of [2,3,10,11]){
 const snapshot=edited.slice();viewMode(v);draw();assert.deepEqual(edited,snapshot);
}
const dispatch=ch.writeValue;
let badAddress=false;
ch.writeValue=async p=>{
 if(p[2]!==35)return dispatch(p);
 const addr=p[7]+256*p[8];
 const header=Array.from(p.slice(6,14));
 if(badAddress && addr===128)header[1]=0;
 const payload=Array.from({length:p[11]},(_,i)=>(addr+i+7)%256);
 const reply=frame(35,header.concat(payload));
 for(let i=0;i<reply.length;i+=17){
   ch.value=new DataView(reply.buffer,i,Math.min(17,reply.length-i));
   ch.dispatchEvent(new Event('characteristicvaluechanged'));
 }
};
await $('read').onclick();
assert.equal(original.length,23646);
assert(original.every((x,i)=>x===(i+7)%256));
badAddress=true;
await $('read').onclick();
assert.match($('status').textContent,/128.*標頭不符/);
assert(original.every((x,i)=>x===(i+7)%256));
ch.writeValue=dispatch;
window.corrupt=true;
await $('connect').onclick();

assert.match($('status').textContent,/校驗失敗/);
assert($('read').disabled);
assert(original.every((x,i)=>x===(i+7)%256));
window.corrupt=false;
const memory=Array(N).fill(0);
let writes=0,ignore=false,rejectWrite=false;
ch.writeValue=async p=>{
 if(p[2]===17)return dispatch(p);
 assert.equal(p[6],4);
 const addr=p[7]+256*p[8],n=p[11],header=Array.from(p.slice(6,14));
 assert(addr+n<=N);
 if(p[2]===34){
   assert.equal(p.length,15+n);
   assert.equal(p[p.length-1],sum(p.slice(6,-1)));
   writes+=n;
   if(!ignore&&!rejectWrite)memory.splice(addr,n,...p.slice(14,-1));
 }else assert.equal(p[2],35);
 const reply=p[2]===35?frame(35,header.concat(memory.slice(addr,addr+n))):Uint8Array.of(0,89,0,1,0,0,rejectWrite?1:0,rejectWrite?254:255);
 ch.value=new DataView(reply.buffer);ch.dispatchEvent(new Event('characteristicvaluechanged'));
};
await $('connect').onclick();
assert.equal(writes,0);
assert(live());assert(!$('auto').disabled);
assert(!$('writeAll').disabled);
$('trs').selectedIndex=1;$('trs').onchange();assert(!$('writeDiff').disabled);edited[23645]=5;dirty();
heartbeatTask=Promise.resolve();pending={};queueMicrotask(()=>{pending=null;heartbeatTask=null});
await $('writeDiff').onclick();
assert.equal(writes,2);assert.deepEqual(memory,original);assert.equal(backup[1],0);
edited[2]=2;dirty();await $('writeAll').onclick();
assert.equal(writes,N+2);assert.deepEqual(memory,edited);
$('auto').checked=true;$('auto').onchange();
edited[2]=3;dirty();edited[2]=4;dirty();
await new Promise(resolve=>setTimeout(resolve,1050));
assert.equal(writes,N+3);assert.equal(memory[2],4);
$('auto').checked=false;$('auto').onchange();
memory[2]=5;edited[2]=6;dirty();await $('writeDiff').onclick();
assert.equal(writes,N+3);assert(!live());
await $('connect').onclick();await $('read').onclick();
ignore=true;edited[2]=7;dirty();await $('writeDiff').onclick();
assert(!live());assert.equal(original[2],5);assert.match($('status').textContent,/寫入失敗/);
await $('connect').onclick();await $('read').onclick();
preview();await $('writeAll').onclick();assert.equal(writes,N+4);
await $('read').onclick();
rejectWrite=true;edited[2]=1;dirty();await $('writeDiff').onclick();
assert.match($('status').textContent,/踏板拒絕寫入/);
assert(!live());
console.log('PASS: read, diff, full, auto, conflict, mismatch, demo lock');
})()`)
