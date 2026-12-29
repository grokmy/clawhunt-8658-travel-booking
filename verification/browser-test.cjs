'use strict';
// Optional browser verification. The website itself has no Node dependency.
const fs = require('fs');
const path = require('path');
const http = require('http');
const net = require('net');
const {spawn} = require('child_process');
const assert = require('assert/strict');
const os = require('os');

let playwright;
try {
  playwright = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');
} catch (e) {
  if (e.code !== 'MODULE_NOT_FOUND') throw e;
  throw new Error('Set PLAYWRIGHT_CORE to the installed playwright-core module. See BUILD.md.');
}
const {chromium} = playwright;
const root = path.resolve(__dirname, '..');
const out = __dirname;
const logs = [];
const observed = {viewport:{width:1440,height:900}, cases:{}, tests:{}, screenshots:[], bookings:{}};
const consoleErrors = [];
let expectedLoadFailure = false;
let browser, server, page;
const stamp = () => new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Chicago',dateStyle:'short',timeStyle:'medium'}).format(new Date()) + ' CT';
function log(s){const line=stamp()+' '+s; logs.push(line); console.log(line);}
const sleep = ms => new Promise(r=>setTimeout(r,ms));

async function freePort(){
 return new Promise((resolve,reject)=>{
   const s=net.createServer();
   s.on('error',reject);
   s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>resolve(p));});
 });
}
function get(url){
 return new Promise((resolve,reject)=>{
   http.get(url,r=>{r.resume();r.on('end',()=>resolve(r.statusCode));}).on('error',reject);
 });
}

async function shot(name, target, fullPage=false){
 if(target){
   await page.locator(target).first().scrollIntoViewIfNeeded();
   await page.locator(target).first().evaluate(el=>window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+window.scrollY-16),behavior:'instant'}));
 }
 await page.mouse.move(0,0);
 await sleep(250);
 const file='verification/'+name+'.png';
 await page.screenshot({path:path.join(root,file),fullPage,animations:'disabled'});
 observed.screenshots.push(file);
 log('SCREENSHOT '+file);
 const layout=await page.evaluate(()=>{
   const issues=[];
   if(document.documentElement.scrollWidth > window.innerWidth+1) issues.push('horizontal overflow');
   const visible=el=>{const r=el.getBoundingClientRect();return r.width>0&&r.height>0&&getComputedStyle(el).visibility!=='hidden';};
   const groups=['.grid > .trip-card','.filters > fieldset','.header-inner > *','.detail-hero > *','.detail-columns > *','.booking-record'];
   for(const g of groups){
     const els=[...document.querySelectorAll(g)].filter(visible);
     for(let i=0;i<els.length;i++)for(let j=i+1;j<els.length;j++){
       const a=els[i].getBoundingClientRect(),b=els[j].getBoundingClientRect();
       if(Math.min(a.right,b.right)-Math.max(a.left,b.left)>1 && Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)>1) issues.push('overlap '+g);
     }
   }
   for(const card of document.querySelectorAll('.trip-card')){
     const a=card.getBoundingClientRect();
     for(const el of card.querySelectorAll('h3,.card-bottom,.card-link,.trip-meta')){
       const b=el.getBoundingClientRect();
       if(b.left<a.left-1||b.right>a.right+1||b.top<a.top-1||b.bottom>a.bottom+1)issues.push('card content outside card');
     }
   }
   const main=document.querySelector('main');
   return {issues,width:window.innerWidth,blank:!main||main.innerText.trim().length<20};
 });
 observed.layout=observed.layout||{};
 observed.layout[name]=layout;
}

async function test(id,fn){
 try{
   await fn();
   observed.tests[id]={passed:true};
   log('PASS '+id);
 }catch(e){
   observed.tests[id]={passed:false,error:String(e.stack||e)};
   log('FAIL '+id+' '+String(e.stack||e));
   throw e;
 }
}

async function snapshot(){
 return page.evaluate(()=>{
   const text=id=>document.getElementById(id)?.textContent.trim()||'';
   return {
     ids:[...document.querySelectorAll('#trip-grid .trip-card')].map(e=>e.dataset.tripId),
     count:Number(text('result-count')),
     seats:Number(text('seat-count')),
     priceSummary:text('price-summary'),
     totalHint:text('total-hint'),
     error:document.getElementById('filter-error').hidden?'':text('filter-error'),
     empty:document.querySelector('#trip-grid .empty')?.innerText||'',
     cards:[...document.querySelectorAll('#trip-grid .trip-card')].map(e=>({
       id:e.dataset.tripId,
       destination:e.querySelector('.location').textContent,
       duration:e.querySelector('.duration').textContent,
       date:e.querySelector('time').getAttribute('datetime'),
       price:e.querySelector('.price strong').textContent,
       seats:e.querySelector('[data-seats]').textContent
     }))
   };
 });
}
async function setFilters(f={}){
 await page.click('#reset-filters');
 if(f.destination)await page.selectOption('#destination',f.destination);
 const map={from:'#date-from',to:'#date-to',min:'#price-min',max:'#price-max'};
 for(const [k,v] of Object.entries(map)) if(f[k]!==undefined)await page.fill(v,String(f[k]));
 if(f.sort)await page.selectOption('#sort',f.sort);
}
async function record(name,f={}){
 await setFilters(f);
 observed.cases[name]={filters:f,...await snapshot()};
 return observed.cases[name];
}
async function openTrip(id){
 await page.locator('[data-trip-id="'+id+'"] .card-link').click();
 await page.waitForSelector('[data-detail-id="'+id+'"]');
}
async function back(){
 await page.click('#back-to-list');
 await page.waitForSelector('#list-view',{state:'visible'});
}
async function bookingState(){
 return page.evaluate(()=>({
   message:document.querySelector('#booking-message')?.textContent.trim()||'',
   seats:document.querySelector('#detail-seats')?.textContent.trim()??null,
   total:document.querySelector('#booking-total')?.textContent.trim()||'',
   stored:JSON.parse(localStorage.getItem('shanhai-travel-00376-bookings-v1')||'[]'),
   records:[...document.querySelectorAll('.booking-record')].map(e=>({
     id:e.dataset.bookingId,
     total:e.querySelector('[data-total]').textContent,
     status:e.querySelector('.status').textContent,
     text:e.innerText
   })),
   navCount:Number(document.querySelector('#nav-count').textContent)
 }));
}
async function submit(value){
 await page.fill('#travelers',String(value));
 await page.click('#submit-booking');
 await page.waitForFunction(()=>document.querySelector('#booking-message').textContent.trim().length>0);
 return bookingState();
}

(async()=>{
 let failed=false;
 try{
   const port=process.env.PORT?Number(process.env.PORT):await freePort();
   const args=['-m','http.server',String(port),'--bind','127.0.0.1'];
   log('Package root: '+path.basename(root));
   log('Start command: python3 '+args.join(' '));
   server=spawn('python3',args,{cwd:root,stdio:['ignore','pipe','pipe']});
   server.stdout.on('data',d=>log('SERVER '+d.toString().trim()));
   server.stderr.on('data',d=>log('SERVER '+d.toString().trim()));
   const base='http://127.0.0.1:'+port;
   for(let i=0;i<50;i++){try{if(await get(base+'/app/index.html')===200)break;}catch{}await sleep(100);}
   const exe=process.env.CHROME_PATH||['/usr/bin/google-chrome','/usr/bin/chromium','/usr/bin/chromium-browser'].find(p=>fs.existsSync(p));
   browser=await chromium.launch({executablePath:exe,args:['--no-sandbox']});
   log('Browser: Chrome '+browser.version()+'; fresh isolated browser context');
   const context=await browser.newContext({viewport:{width:1440,height:900},deviceScaleFactor:1,locale:'zh-CN'});
   page=await context.newPage();
   page.setDefaultTimeout(8000);
   observed.requests=[];
   page.on('request',r=>observed.requests.push(r.url().replace(base,'')));
   page.on('console',m=>{
     if(['error','warning'].includes(m.type())){
       const entry={type:m.type(),text:m.text(),expected:expectedLoadFailure};
       consoleErrors.push(entry);
       log('BROWSER '+m.type().toUpperCase()+(expectedLoadFailure?' (expected test) ':' ')+m.text());
     }else log('BROWSER '+m.type()+' '+m.text());
   });
   page.on('pageerror',e=>{consoleErrors.push({type:'pageerror',text:e.message,expected:false});log('BROWSER PAGEERROR '+e.message);});

   await test('initial',async()=>{
     await page.goto(base+'/app/index.html');
     await page.waitForSelector('.trip-card');
     await page.evaluate(()=>document.fonts.ready);
     observed.cases.initial={filters:{},...await snapshot()};
     observed.destinations=await page.$$eval('#destination option',els=>els.map(e=>e.value).filter(Boolean));
     observed.visual=await page.evaluate(()=>({
       brand:document.querySelector('.brand strong').textContent,
       nav:[...document.querySelectorAll('nav a')].map(e=>e.firstChild.textContent.trim()),
       background:getComputedStyle(document.body).backgroundColor,
       hero:getComputedStyle(document.querySelector('.hero')).backgroundColor,
       columns:getComputedStyle(document.querySelector('.grid')).gridTemplateColumns.split(' ').length,
       svgs:[...document.querySelectorAll('svg')].length,
       svgErrors:[...document.querySelectorAll('svg')].filter(s=>!s.querySelector('path')).length
     }));
     assert.deepEqual(observed.visual.nav,['探索线路','预订须知','我的预订']);
     assert.equal(observed.visual.columns,3);
     assert(observed.requests.includes('/assets/trips.json'));
     await page.evaluate(()=>scrollTo(0,0));
     await shot('01-initial');
     await shot('02-trip-list','#trips');
     if(process.env.CAPTURE_REFERENCE==='1'){
       await page.screenshot({path:path.join(root,'assets','reference.png'),clip:undefined,fullPage:false});
       // Capture a taller reference showing both the hero and the first row of trips.
       await page.setViewportSize({width:1440,height:1400});
       await page.evaluate(()=>scrollTo(0,0));
       await page.screenshot({path:path.join(root,'assets','reference.png'),animations:'disabled'});
       await page.setViewportSize({width:1440,height:900});
     }
   });

   await test('destination',async()=>{
     await record('destination',{destination:'云屿岛'});
     await shot('03-filter-destination','#trips');
     await record('destination-other',{destination:'赤砂原'});
   });
   await test('date',async()=>{
     await record('date',{from:'2027-03-05',to:'2027-03-12'});
     await shot('04-filter-date','#trips');
     await record('date-from-only',{from:'2027-03-31'});
     await record('date-to-only',{to:'2027-03-08'});
   });
   await test('price',async()=>{
     await record('price',{min:2280,max:2480});
     await shot('05-filter-price','#trips');
     await record('price-min-only',{min:2680});
     await record('price-max-only',{max:980});
   });
   const A={destination:'云屿岛',from:'2027-03-05',to:'2027-03-31',min:1000,max:2680};
   const B={destination:'青溪镇',from:'2027-03-01',to:'2027-04-01',min:980,max:1680};
   await test('combined',async()=>{
     await record('combo-a',A);
     await shot('06-filter-combined-a','#trips');
     await record('combo-b',B);
     await shot('07-filter-combined-b','#trips');
   });
   await test('detail',async()=>{
     await setFilters({...A,sort:'price-desc'});
     await openTrip('TR-376-01');
     observed.detail=await page.evaluate(()=>({
       id:document.querySelector('[data-detail-id]').dataset.detailId,
       title:document.querySelector('#detail-title').textContent,
       facts:[...document.querySelectorAll('.facts dd')].map(e=>e.textContent.trim()),
       days:[...document.querySelectorAll('.timeline li')].map(e=>({date:e.querySelector('.day-date').textContent,description:e.querySelector('p').textContent})),
       context:document.querySelector('#detail-context').textContent,
       listHidden:document.querySelector('#list-view').hidden
     }));
     assert(observed.detail.context.includes('云屿岛'));
     assert(observed.detail.context.includes('2027-03-05'));
     assert(observed.detail.context.includes('2,680'));
     await shot('08-itinerary-detail','.detail-view');
   });
   await test('return-state',async()=>{
     async function check(){
       await page.waitForSelector('#list-view',{state:'visible'});
       for(const [id,v] of Object.entries({'destination':A.destination,'date-from':A.from,'date-to':A.to,'price-min':'1000','price-max':'2680','sort':'price-desc'})){
         assert.equal(await page.inputValue('#'+id),v);
       }
     }
     await back();await check();
     await openTrip('TR-376-02');
     await page.goBack();await check();
     await openTrip('TR-376-02');
     await page.keyboard.press('Escape');await check();
     await shot('09-return-preserved','#trips');
   });
   const A2='TR-376-02';
   await test('over-capacity',async()=>{
     await openTrip(A2);
     observed.bookings.rejected=await submit(4);
     assert(observed.bookings.rejected.message.includes('超过剩余名额'));
     assert.equal(observed.bookings.rejected.stored.length,0);
     await shot('10-booking-rejected','.booking-panel');
   });
   await test('invalid-travelers',async()=>{
     observed.invalidTravelers=[];
     for(const value of ['', '0','-1','1.5']){
       const s=await submit(value);
       assert(s.message.includes('正')||s.message.includes('整数'));
       assert.equal(s.stored.length,0);
       observed.invalidTravelers.push({value,message:s.message,count:s.stored.length});
     }
     await shot('11-booking-invalid','.booking-panel');
   });
   await test('booking-success',async()=>{
     await page.fill('#travelers','2');
     observed.previewTotal=await page.textContent('#booking-total');
     await shot('12-booking-preview','.booking-panel');
     observed.bookings.success=await submit(2);
     assert(observed.bookings.success.message.includes('已提交'));
     await shot('13-booking-success','.booking-panel');
   });
   await test('remaining-capacity',async()=>{
     observed.bookings.rejectedAgain=await submit(2);
     assert(observed.bookings.rejectedAgain.message.includes('超过剩余名额'));
     await shot('14-booking-remaining-rejected','.booking-panel');
     observed.bookings.exact=await submit(1);
     assert(observed.bookings.exact.message.includes('已提交'));
     assert(await page.isDisabled('#submit-booking'));
     await shot('15-booking-last-seat','.booking-panel');
   });
   await test('persistence',async()=>{
     await page.reload();
     await page.waitForSelector('[data-detail-id="TR-376-02"]');
     observed.bookings.reloaded=await bookingState();
     assert.equal(observed.bookings.reloaded.stored.length,2);
     assert.equal(observed.bookings.reloaded.records.length,2);
     await page.click('#nav-bookings');
     await page.waitForSelector('#list-view',{state:'visible'});
     await shot('16-my-bookings','#bookings');
   });
   await test('cancel',async()=>{
     await page.click('[data-cancel="BK-0001"]');
     await page.waitForSelector('[data-booking-id="BK-0001"].cancelled');
     observed.bookings.cancelled=await bookingState();
     observed.bookings.cancelled.notice=await page.textContent('#booking-notice');
     observed.bookings.cancelled.cardSeats=await page.textContent('[data-trip-id="TR-376-02"] [data-seats]');
     await shot('17-booking-cancelled','#bookings');
   });
   await test('sold-out',async()=>{
     await setFilters({destination:'松岭谷'});
     const label=await page.textContent('[data-trip-id="TR-376-05"] [data-seats]');
     assert.equal(label,'已满员');
     await openTrip('TR-376-05');
     assert(await page.isDisabled('#submit-booking'));
     // Dispatch a submit event as well to verify the logic itself rejects sold-out trips.
     await page.locator('#booking-form').evaluate(f=>f.requestSubmit());
     await page.waitForFunction(()=>document.querySelector('#booking-message').textContent.includes('满员'));
     assert.equal((await bookingState()).stored.length,2);
     await shot('18-sold-out','.booking-panel');
     await back();
   });
   await test('empty-invalid-filters',async()=>{
     const empty=await record('empty',{destination:'云屿岛',min:0,max:100});
     assert.equal(empty.count,0);assert(empty.empty.includes('没有找到'));
     await shot('19-empty-results','#trips');
     observed.invalidFilters=[];
     for(const f of [{from:'2027-04-01',to:'2027-03-01'},{min:3000,max:1000},{min:-1}]){
       await setFilters(f);
       const s=await snapshot();
       assert(s.error.length>0);assert.equal(s.ids.length,0);
       observed.invalidFilters.push({filters:f,error:s.error});
     }
     await shot('20-invalid-filters','#trips');
   });
   await test('reset-sort',async()=>{
     await page.click('#reset-filters');
     observed.cases.reset={filters:{},...await snapshot()};
     for(const sort of ['date','price-asc','price-desc'])await record('sort-'+sort,{sort});
     await shot('21-sort-price-desc','#trips');
     await page.click('#reset-filters');
   });
   await test('mobile',async()=>{
     await page.setViewportSize({width:390,height:844});
     await page.evaluate(()=>scrollTo(0,0));
     await shot('22-mobile-home');
     observed.mobileColumns=await page.$eval('.grid',e=>getComputedStyle(e).gridTemplateColumns.split(' ').length);
     assert.equal(observed.mobileColumns,1);
     await shot('23-mobile-list','#trip-grid');
     await openTrip('TR-376-09');
     await page.evaluate(()=>scrollTo(0,0));
     await shot('24-mobile-detail','.detail-view');
     await shot('25-mobile-booking','.booking-panel');
   });
   await test('data-driven-and-recovery',async()=>{
     const ctx=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-CN'});
     const original=page;page=await ctx.newPage();
     try{
       const replacement=[{trip_id:'TEST-ALT-01',destination:'测试海湾',start_date:'2028-02-28',days:2,price:1234,seats:4,
         itinerary:[{day:1,description:'测试行程第一天'},{day:2,description:'测试行程第二天'}]}];
       await page.route('**/assets/trips.json',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify(replacement)}));
       await page.goto(base+'/app/index.html');
       await page.waitForSelector('.trip-card');
       observed.replacement=await snapshot();
       observed.replacement.destinations=await page.$$eval('#destination option',els=>els.map(e=>e.value).filter(Boolean));
       assert.deepEqual(observed.replacement.ids,['TEST-ALT-01']);
       assert.deepEqual(observed.replacement.destinations,['测试海湾']);
       await openTrip('TEST-ALT-01');
       assert((await page.textContent('.facts')).includes('2028.02.29'));
       await shot('26-alternate-data');
       await page.unroute('**/assets/trips.json');
     }finally{await ctx.close();page=original;}

     const ctx2=await browser.newContext({viewport:{width:1440,height:900},locale:'zh-CN'});
     page=await ctx2.newPage();
     try{
       expectedLoadFailure=true;
       await page.route('**/assets/trips.json',r=>r.fulfill({status:503,body:'unavailable'}));
       await page.goto(base+'/app/index.html');
       await page.waitForSelector('[data-action="retry"]');
       assert((await page.textContent('#trip-grid')).includes('加载失败'));
       await shot('27-load-error','#trips');
       await page.unroute('**/assets/trips.json');
       await page.click('[data-action="retry"]');
       await page.waitForSelector('.trip-card');
       expectedLoadFailure=false;
     }finally{await ctx2.close();page=original;expectedLoadFailure=false;}
   });
   await test('local-resources',async()=>{
     const external=observed.requests.filter(u=>/^https?:/i.test(u)||u.startsWith('//'));
     assert.deepEqual(external,[]);
     assert.deepEqual(consoleErrors.filter(e=>!e.expected),[]);
   });
   await test('layout',async()=>{
     for(const [name,l] of Object.entries(observed.layout)){
       assert(!l.blank,name+' is blank');
       assert.deepEqual(l.issues,[],name+' layout issues');
     }
   });
 }catch(e){
   failed=true;
   log('VERIFICATION FAILED: '+String(e.message||e));
 }finally{
   observed.consoleErrors=consoleErrors;
   observed.screenshots=[...new Set(observed.screenshots)];
   observed.requests=[...new Set(observed.requests||[])];
   fs.writeFileSync(path.join(out,'observed.json'),JSON.stringify(observed,null,2)+'\n');
   if(browser)await browser.close();
   if(server)server.kill('SIGTERM');
   log(failed?'Browser verification: FAIL':'Browser verification: PASS');
   fs.writeFileSync(path.join(out,'run.log'),logs.join('\n')+'\n');
   process.exitCode=failed?1:0;
 }
})();
