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
  const first=p.locator('#grid button').first();
  const remaining=async n=>{
    assert.equal(await p.locator('#grid .unassigned').count(),n);
    assert.equal(await p.isDisabled('#done'),n>0);
    if(n)assert((await p.innerText('#status')).includes('· '+n+' '));
  };
  await remaining(36);
  const marker=()=>first.evaluate(b=>getComputedStyle(b,'::after').backgroundColor);
  const blue=await marker();
  assert.equal(blue,'rgb(22, 116, 172)');
  await first.click();await remaining(35);
  assert.notEqual(await marker(),blue);
  await first.click();await remaining(36);
  assert.equal(await marker(),blue);
  await first.click();await p.click('#clear');await remaining(36);
  await first.click();await p.click('#add');await remaining(35);
  assert.notEqual(await marker(),blue);
  console.log('MARKERS OK',width);
  await p.evaluate(()=>[...document.querySelectorAll('#grid button')].slice(1).forEach(b=>b.click()));
  await remaining(0);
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
