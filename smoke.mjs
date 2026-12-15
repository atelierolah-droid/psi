import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const width of [375,1280]){
  const p=await browser.newPage({viewport:{width,height:800},locale:width===375?'ro-RO':'en-US'});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  await p.goto('http://127.0.0.1:8090/study.html');
  await p.waitForSelector('#grid button');
  assert.equal(await p.locator('#grid button').count(),36);
  assert(await p.isDisabled('#done'));
  assert(!/ψ|4:3|1\.324/.test(await p.innerText('body')));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.click('#lang');
  await p.locator('#grid button').first().click();
  await p.click('#add');
  await p.evaluate(()=>[...document.querySelectorAll('#grid button')].slice(1).forEach(b=>b.click()));
  await p.click('#done');
  assert.equal(await p.locator('tr').count(),6);
  const download=p.waitForEvent('download');
  await p.click('#export');
  assert.match((await download).suggestedFilename(),/json$/);
  assert.deepEqual(errors,[]);
  console.log('UI OK',width);
  await p.close();
 }
}finally{await browser.close()}
