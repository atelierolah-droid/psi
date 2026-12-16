import {chromium} from 'playwright';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'chrome'});
try{
 for(const width of [375,1280]){
  const p=await browser.newPage({viewport:{width,height:800},locale:width===375?'ro-RO':'en-US'});
  p.setDefaultTimeout(4000);
  const errors=[];
  p.on('pageerror',e=>errors.push(String(e)));
  await p.goto((process.env.SITE||'http://127.0.0.1:8090/')+'study.html');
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
  const file=await download;
  const data=JSON.parse((await import('node:fs')).readFileSync(await file.path(),'utf8'));
  assert.equal(data.version,'0.3.3');
  assert([4,5,6].includes(data.span));
  assert.equal(data.geometry.layoutCSS.length,36);
  assert(data.geometry.layoutCSS.every((w,i)=>w>0&&Math.abs(w-data.d[i])<0.02));
  assert.equal(data.labels.length,36);
  assert.equal(typeof data.rounding.changed,'boolean');
  assert.deepEqual(errors,[]);
  console.log('UI OK',width);
  await p.goto((process.env.SITE||'http://127.0.0.1:8090/')+'compare.html');
  await p.click('#start');
  assert(!/ψ|4:3|1\.324/.test(await p.innerText('body')));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.clock.install();
  for(let n=0;n<96;n++){
    await p.locator('#left i').waitFor({state:'visible'});
    await p.keyboard.press(n%2?'ArrowLeft':'ArrowRight');
    await p.clock.fastForward(250);
  }
  await p.waitForSelector('#save');
  const saved=p.waitForEvent('download');
  await p.click('#save');
  const record=JSON.parse((await import('node:fs')).readFileSync(await (await saved).path(),'utf8'));
  assert.equal(record.rows.length,96);
  assert.equal(record.summary.flagged,false);
  assert.equal(record.summary.hits.length,6);
  assert.deepEqual(errors,[]);
  console.log('VISION OK',width);
  await p.close();
 }
}finally{await browser.close()}
