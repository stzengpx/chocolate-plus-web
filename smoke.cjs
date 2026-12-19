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
await $('connect').onclick();
await $('read').onclick();
assert.equal(original.length,23646);
assert(original.every((x,i)=>x===i%256));
assert.equal(commands.length,186);
assert(commands.every(c=>[17,35].includes(c)));
$('bank').selectedIndex=7;$('key').selectedIndex=3;$('side').selectedIndex=1;$('slot').selectedIndex=15;
assert.equal(offset()+4,13180);
window.corrupt=true;await $('read').onclick();
assert.match($('status').textContent,/校驗失敗/);
assert($('read').disabled);
assert(original.every((x,i)=>x===i%256));
console.log('PASS');
})()`)
