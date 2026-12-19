const fs=require('node:fs'),assert=require('node:assert/strict');
const elements={};
global.document={getElementById:id=>elements[id]??={selectedIndex:0,add(){},append(){},textContent:''},createElement:()=>({append(){}})};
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
await $('read').onclick();
assert.equal(original.length,23646);
assert(original.every((x,i)=>x===i%256));
assert.equal(commands.length,186);
assert(commands.every(c=>[17,35].includes(c)));
$('bank').selectedIndex=7;$('key').selectedIndex=3;$('side').selectedIndex=1;$('slot').selectedIndex=15;
assert.equal(offset()+4,13180);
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
await $('connect').onclick();
window.corrupt=true;await $('read').onclick();
assert.match($('status').textContent,/校驗失敗/);
assert($('read').disabled);
assert(original.every((x,i)=>x===(i+7)%256));
console.log('PASS');
})()`)
