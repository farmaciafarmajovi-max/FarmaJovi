'use strict';
// Optional real Chromium smoke test. Uses Playwright (or playwright-core) already
// installed by the developer; never installs packages or contacts live services.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const {chromium}=require(process.env.FARMAJOVI_PLAYWRIGHT||'playwright');
(async()=>{
  const browser=await chromium.launch({headless:true,...(process.env.FARMAJOVI_BROWSER?{executablePath:process.env.FARMAJOVI_BROWSER}:{})});
  try{
    const context=await browser.newContext({serviceWorkers:'block'});
    const page=await context.newPage();
    const errors=[],requests=[];
    page.on('pageerror',error=>errors.push(error.message));
    // Every request is intercepted. No visit, metric or query reaches production.
    await page.route('**/*',async route=>{
      const req=route.request();requests.push({url:req.url(),method:req.method(),body:req.postData()});
      assert.equal(req.method(),'GET','No external messages or mutations');
      if(req.url().includes('/rest/v1/news?')||req.url().includes('/getLocalesTurnos.php'))return route.fulfill({json:[]});
      return route.fulfill({status:200,contentType:'text/plain',body:''});
    });
    const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script\b[^>]*src=[^>]*><\/script>/g,'');
    await page.setContent(html,{waitUntil:'domcontentloaded'});
    await page.addScriptTag({content:fs.readFileSync(path.join(root,'website.js'),'utf8')});
    await page.locator('#chatBtn').click();
    assert.equal(await page.locator('#chatBtn').getAttribute('aria-expanded'),'true');
    async function submit(value){await page.locator('#chatInput').fill(value);await page.locator('#chatForm button').click();return page.locator('#messages .msg').last();}
    for(const value of ['Mi hijo tiene fiebre, ¿qué le puedo dar?','¿Qué producto puedo administrar a un niño con fiebre?']){
      const reply=await submit(value);assert.match(await reply.textContent(),/no es un chat para consultas médicas/);
      assert.equal(await reply.locator('a').getAttribute('href'),'https://wa.me/56942748056');
      assert.equal(await reply.locator('a').getAttribute('rel'),'noopener noreferrer');
      assert.equal(await page.locator('#chatInput').inputValue(),'');
    }
    const urgent=await submit('Me duele el pecho');
    assert.match(await urgent.textContent(),/urgencia de inmediato/);
    assert.equal(await urgent.locator('a').getAttribute('href'),'tel:131');
    const commercial=await submit('precio del paracetamol 500 mg');
    assert.match(await commercial.textContent(),/ejemplos ficticios/);
    await commercial.locator('a').click();
    assert.equal(await page.locator('#chatBtn').getAttribute('aria-expanded'),'false');
    assert.equal(await page.evaluate(()=>document.activeElement.id),'precios');
    assert.match(await page.locator('#estado-proyecto').textContent(),/en pausa/);
    assert.deepEqual(errors,[]);
    for(const req of requests)assert.equal(req.body,null);
    console.log('PASS: actual index + complete website.js in Chromium; three reported cases, WhatsApp link, emergency link, commercial anchor/focus, pause, no JS errors, no external mutations.');
  }finally{await browser.close();}
})().catch(error=>{console.error(error);process.exitCode=1;});
