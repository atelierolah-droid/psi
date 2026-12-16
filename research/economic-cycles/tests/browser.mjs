import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const b=await chromium.launch({channel:'chrome'});
try{
for(const width of [375,1280]){
 const page=await b.newPage({viewport:{width,height:800}});
 page.setDefaultTimeout(5000);
 const errors=[];
 page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(process.env.URL);
 await page.waitForSelector('#target');
 assert.equal(await page.locator('details').count(),10);
 assert((await page.innerText('#pair')).includes('2018-11'));
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await page.selectOption('#mode','wave');
  assert((await page.innerText('#legend')).includes('2020-07'));
  await page.locator('#month').press('Home');
  assert((await page.innerText('#read')).includes('2006-03'));
  for(const mode of ['overlay','spectrum','series'])await page.selectOption('#mode',mode);
 await page.selectOption('#target','4:3');
 assert((await page.innerText('#pair')).includes('2015-09'));
 await page.click('#lang');
 for(const ext of ['json','csv']){
  const event=page.waitForEvent('download');await page.click('#'+ext);
  const s=await readFile(await (await event).path(),'utf8');
  if(ext==='csv')assert.equal(s.split('\n').length,250);
  else assert.equal(JSON.parse(s).results.targets['ψ'].grid.n,10000);
 }
 assert.deepEqual(errors,[]);console.log('ECON UI OK',width);
 await page.close();
}
}finally{await b.close()}
