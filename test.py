from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--no-sandbox'])
    page = browser.new_page(viewport={'width': 390, 'height': 800})
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(Path('index.html').resolve().as_uri())
    page.click('#demo')
    assert page.locator('#mode option').count() == 13
    page.click('#add')
    assert page.locator('.line').count() == 2
    page.locator('.line button').last.click()
    page.select_option('#mode', index=3)
    assert page.locator('article').count() == 4
    page.locator('article').first.get_by_text('+ CC', exact=True).click()
    assert page.evaluate('edited[99] === 1')
    page.select_option('#mode', index=10)
    assert page.locator('.keyrow').count() == 4
    page.select_option('#mode', index=11)
    page.locator('article select').first.select_option(index=2)
    assert page.evaluate('edited[13509] === 2')
    assert page.evaluate('document.body.scrollWidth<=390')
    page.evaluate('window.confirm=()=>true')
    page.click('#reset')
    page.evaluate("""()=>{
    const d=new EventTarget(),ch=new EventTarget();
    d.name='FootCtrlPlus';
    d.gatt={connect:async()=>({getPrimaryService:async()=>({getCharacteristic:async()=>ch})}),disconnect:()=>{}};
    ch.startNotifications=async()=>{};
    window.commands=[];
    ch.writeValue=async p=>{
      commands.push(p[2]);
      const a=p[7]+256*p[8];
      const data=p[2]===17?[...new TextEncoder().encode('FootCtrlPlus_016')]:Array.from({length:p[11]},(_,i)=>(a+i)%256);
      const reply=frame(p[2],data);
      if(window.corrupt)reply[reply.length-1]^=1;
      for(let i=0;i<reply.length;i+=20){
        const v=reply.slice(i,i+20);
        ch.value=new DataView(v.buffer);ch.dispatchEvent(new Event('characteristicvaluechanged'));
      }
    };
    Object.defineProperty(navigator,'bluetooth',{value:{requestDevice:async()=>d}});
    }""")
    page.click('#connect')
    page.wait_for_function("!document.getElementById('writeAll').disabled")
    assert page.is_enabled('#auto')
    assert page.is_disabled('#writeDiff')
    page.select_option('#channel', index=3)
    assert page.is_enabled('#writeDiff')
    page.select_option('#channel', index=2)
    assert page.evaluate('original.every((x,i)=>x===i%256)')
    assert page.evaluate('commands.length===186&&commands.every(c=>[17,35].includes(c))')
    with page.expect_download() as event:
        page.click('#save')
    page.set_input_files('#load', event.value.path())
    page.wait_for_function("document.getElementById('log').textContent.includes('已匯入草稿')")
    page.evaluate('window.corrupt=true')
    page.click('#read')
    assert '校驗失敗' in page.inner_text('#status')
    assert page.is_disabled('#read')
    assert not errors, errors
    print('PASS')
    browser.close()
