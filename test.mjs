import puppeteer from '/home/hatch/workspace/starlight-video/node_modules/puppeteer-core/lib/puppeteer/puppeteer-core.js';
const exe = process.env.HOME + '/.cache/ms-playwright/chromium-1260/chrome-linux64/chrome';
const browser = await puppeteer.launch({ executablePath: exe, headless: 'new', args: ['--no-sandbox'] });
const errors = [];
async function page(w, h, mobile) {
  const p = await browser.newPage();
  await p.setViewport({ width: w, height: h, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 2 : 1 });
  p.on('pageerror', e => errors.push(String(e)));
  await p.goto('http://127.0.0.1:8795/index.html', { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 600));
  return p;
}
let p = await page(1280, 800, false);
await p.click('#sampleBtn');
await new Promise(r => setTimeout(r, 800));
console.log('STATUS sample:', await p.$eval('#status', e => e.textContent));
await p.click('#stackBtn');
await p.waitForFunction(() => window.__emptyStreet.state.result, { timeout: 30000 });
const check = await p.evaluate(() => {
  const count = id => {
    const cv = document.querySelector(id), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data;
    let red = 0, skin = 0;
    for (let i = 0; i < d.length; i += 4) {
      if (Math.abs(d[i]-194)<16 && Math.abs(d[i+1]-46)<16 && Math.abs(d[i+2]-46)<16) red++; // car paint
      if (Math.abs(d[i]-242) < 14 && Math.abs(d[i+1]-199) < 14 && Math.abs(d[i+2]-155) < 14) skin++; // heads
    }
    return { red, skin, w: cv.width, h: cv.height };
  };
  return { before: count('#beforeCv'), after: count('#afterCv'), status: document.querySelector('#status').textContent };
});
console.log('VERIFY:', JSON.stringify(check));
await new Promise(r => setTimeout(r, 400));
await p.screenshot({ path: 'desktop.png' });
// mean mode too
await p.evaluate(() => { document.querySelector('[data-mode="mean"]').click(); window.__emptyStreet.state.result = null; });
await p.click('#stackBtn');
await p.waitForFunction(() => window.__emptyStreet.state.result && window.__emptyStreet.state.result.mode === 'mean', { timeout: 30000 });
console.log('MEAN ok:', await p.$eval('#status', e => e.textContent));
await p.evaluate(() => document.querySelector('[data-mode="median"]').click());
await p.close();
p = await page(390, 844, true);
await p.click('#sampleBtn'); await new Promise(r => setTimeout(r, 700));
await p.click('#stackBtn');
await p.waitForFunction(() => window.__emptyStreet.state.result, { timeout: 30000 });
await p.evaluate(() => { const s = document.querySelector('#compareSlider'); s.value = 38; s.dispatchEvent(new Event('input')); });
await new Promise(r => setTimeout(r, 400));
await p.screenshot({ path: 'phone.png' });
await p.click('#menuBtn'); await new Promise(r => setTimeout(r, 400));
await p.screenshot({ path: 'phone-panel.png' });
console.log('ERRORS:', JSON.stringify(errors));
await browser.close();
