'use strict';
// Smoke test for the single-file offline build or a supplied website URL.
const assert = require('assert/strict');
const path = require('path');
const {pathToFileURL} = require('url');
const {chromium} = require(process.env.PLAYWRIGHT_CORE || 'playwright-core');

(async () => {
  const offline = !process.argv[2];
  const url = process.argv[2] || pathToFileURL(path.resolve(__dirname, '..', 'standalone.html')).href;
  const browser = await chromium.launch({executablePath: process.env.CHROME_PATH || undefined, args:['--no-sandbox']});
  try {
    const context = await browser.newContext({viewport:{width:1440,height:900}, offline});
    const page = await context.newPage();
    const errors = [];
    const external = [];
    page.on('pageerror', e => errors.push(String(e)));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('request', r => {
      const u = r.url();
      if (offline && !u.startsWith('file:') && !u.startsWith('data:')) external.push(u);
    });
    await page.goto(url);
    await page.waitForFunction(() => document.querySelector('#result-count')?.textContent === '12');
    console.log('PASS initial list: 12 trips');
    const ids = () => page.locator('.trip-card').evaluateAll(es => es.map(e => e.dataset.tripId));
    await page.selectOption('#destination', '云屿岛');
    for (const [id, value] of [['date-from','2027-03-05'],['date-to','2027-03-31'],['price-min','1000'],['price-max','2680']]) {
      await page.fill('#' + id, value);
    }
    assert.deepEqual(await ids(), ['TR-376-01','TR-376-02']);
    console.log('PASS combined filter: TR-376-01, TR-376-02');
    await page.click('.trip-card[data-trip-id="TR-376-02"] h3 a');
    await page.waitForSelector('#detail-view:not([hidden]) #travelers');
    await page.fill('#travelers','4');
    await page.click('#submit-booking');
    await page.waitForTimeout(200);
    assert.match(await page.locator('#detail-view').innerText(), /余|超过|最多/);
    assert.equal(await page.locator('.nav-count').innerText(), '0');
    console.log('PASS overbooking rejected');
    await page.fill('#travelers','2');
    await page.click('#submit-booking');
    await page.waitForFunction(() => document.querySelector('.nav-count').textContent === '1');
    const bookingText = await page.locator('#booking-list').innerText();
    assert.match(bookingText, /3,960/);
    console.log('PASS two travelers: total 3960');
    await page.reload();
    await page.waitForFunction(() => document.querySelector('.nav-count')?.textContent === '1');
    console.log('PASS booking persists after reload');
    await page.setViewportSize({width:390,height:844});
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
    console.log('PASS mobile width: no horizontal overflow');
    assert.deepEqual(errors, []);
    assert.deepEqual(external, []);
    console.log('PASS no browser errors' + (offline ? ' and no network requests' : ''));
    console.log('7 smoke tests passed');
  } finally {
    await browser.close();
  }
})().catch(e => { console.error(e); process.exit(1); });
