// node check.cjs : walks through the garden on a phone-sized screen and tries everything in it. Needs Playwright.
// node check.cjs garden.html : the same for the page made by one-file.cjs, which has to manage without any other file
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');

const alone = process.argv[2];
const server = http.createServer((q, r) => fs.readFile(q.url === '/' ? alone || path.join(__dirname, 'index.html') : alone ? '' : path.join(__dirname, q.url), (e, d) => {
  r.writeHead(e ? 404 : 200, {'content-type': q.url === '/' ? 'text/html' : 'audio/mpeg'}); r.end(d);
})).listen(0);

const visit = async (browser, prepare) => {
  const page = await (await browser.newContext({viewport: {width: 390, height: 664}, hasTouch: true, isMobile: true})).newPage();
  page.on('pageerror', e => { throw e; });
  await prepare?.(page);
  const enter = async () => {
    await page.goto(`http://localhost:${server.address().port}/`);
    assert(await page.evaluate(async () => {
      await new Promise(requestAnimationFrame);
      return [far, near].every(({gl}) => gl.getProgramParameter(gl.getParameter(gl.CURRENT_PROGRAM), gl.LINK_STATUS) && !gl.getError());
    }), 'the garden can be drawn');
    await page.evaluate('kept = far; far = null');                                   // that is enough drawing: it is slow without a graphics card, and the rest is about what can be touched
    await page.tap('#intro'); await page.tap('#enter');
  };
  const press = async (id, name) => { await page.locator(`#${id}-open button`, {hasText: name}).tap(); await page.waitForFunction(id => where !== id, id); };   // until the closing is finished
  const isOpen = id => page.locator(`#${id}-open`).evaluate(d => d.open);
  const touch = async (what, id) => { await page.locator(what).first().dispatchEvent('click'); assert(await isOpen(id), `${id} opens`); };
  const room = id => page.locator('#' + id).evaluate(el => {             // how much of it can a finger really reach? 1 is a fingertip, 44 by 44
    const b = el.getBoundingClientRect(); let hit = 0;
    for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) hit += document.elementFromPoint(b.x + b.width * i / 12, b.y + b.height * j / 12)?.closest('button') === el;
    return hit / 121 * b.width * b.height / 44 ** 2;
  });
  await enter();
  return {page, enter, press, isOpen, touch, room};
};

const everything = async browser => {
  const {page, press, isOpen, touch, room} = await visit(browser);
  for (const id of ['moon', 'bench', 'lily', 'pond', 'asleep']) assert(await room(id) > .7, `${id} can be touched`);
  for (const [what, id, leave] of [['#moon', 'moon', 'goodnight'], ['#bench', 'bench', 'get up'], ['#lily', 'lily', 'fold'], ['#asleep', 'asleep', 'okay'], ['.fly', 'firefly', 'okay']]) {
    await touch(what, id);
    assert((await page.locator(`#${id}-open`).innerText()).length > 10, `${id} says something`);
    await press(id, leave); assert(!await isOpen(id), `${id} closes`);
  }
  assert.equal(await page.locator('.fly').count(), await page.locator('#fireflies li').count());
  const bare = await page.evaluate(() => {                               // from any spot on the bank, how far is the nearest blade of grass?
    Object.assign(now, goal); const blades = []; let far = 0; for (let i = thin * 12; i < dry * 12; i += 12) blades.push(px(see(parts[i], 0, parts[i + 2])));
    for (let i = 4; i < W; i += 12) for (let z = 1.05; z < 5; z *= 1.06) {
      const x = (i - W / 2) / (H / 2) * z, [l, t] = px(see(x, 0, z)); if (z < shore(x)) far = Math.max(far, Math.min(...blades.map(b => Math.hypot(b[0] - l, b[1] - t))));
    }
    return far;
  });
  assert(bare < 20, `the bank is green everywhere (${bare}px)`);
  await page.tap('#piano'); assert.equal(await page.getAttribute('#piano', 'aria-pressed'), 'false');
};

const pond = async browser => {
  const {page, enter, press, isOpen, touch, room} = await visit(browser), heavy = 'work & <b>everyone</b> <3', notes = () => page.locator('.note:not(.sunk)').allTextContents();
  await page.waitForLoadState('networkidle');
  const sent = []; page.on('request', r => sent.push(r.url()));
  await touch('#pond', 'pond'); await page.fill('#heavy', heavy); await press('pond', 'let it float');
  assert.deepEqual(await notes(), [heavy], 'her words float, exactly as written');
  await touch('#pond', 'pond'); await page.fill('#heavy', 'never mind'); await press('pond', 'not tonight');
  assert.deepEqual(await notes(), [heavy]); assert.equal(await page.inputValue('#heavy'), '');
  await touch('#pond', 'pond'); await page.fill('#heavy', 'half a thou'); await page.keyboard.press('Escape');
  assert.deepEqual(sent, [], 'nothing she writes leaves the page');
  await enter();
  assert.deepEqual(await notes(), [heavy], 'they are still there when she comes back'); assert.equal(await page.inputValue('#heavy'), 'half a thou');
  await touch('.note', 'note'); await press('note', 'add another'); assert(await isOpen('pond'), 'she can always write again, however full the water is');
  await press('pond', 'let it float'); assert.deepEqual(await notes(), [heavy, 'half a thou']);
  for (const left of [1, 0]) {
    await touch('.note:not(.sunk)', 'note'); await press('note', 'let it sink'); assert.equal((await notes()).length, left);
    await page.evaluate(() => document.querySelector('.sunk').click()); assert(!await isOpen('note'), 'what is sinking cannot take another with it');
  }
  await enter(); assert.deepEqual(await notes(), [], 'what she lets sink is gone');
  const overlap = await page.evaluate(() => {                            // three long ones, twenty seconds later
    for (let i = 0; i < 3; i++) float('i keep thinking i should have said something else, and now it is much too late to say it to anyone', 6);
    const again = requestAnimationFrame; window.requestAnimationFrame = () => 0;
    for (let i = 0; i < 400; i++) frame(last + 50);
    window.requestAnimationFrame = again; last = performance.now();
    const [old, mid, late] = [...document.querySelectorAll('.note b')].map(b => b.getBoundingClientRect());
    return Math.max(old.bottom - mid.top, mid.bottom - late.top);
  });
  assert(overlap < 8, `her words do not pile up (${overlap}px)`); assert(await room('pond') > .7, 'there is always some water left');
};

const voice = async browser => {
  const {page, press, touch} = await visit(browser, p => p.route('**/goodnight.mp3', r => r.fulfill({path: path.join(__dirname, 'piano.mp3'), contentType: 'audio/mpeg'})));
  await page.waitForFunction('voiced && level.music');
  await touch('#moon', 'moon'); await page.waitForFunction('speaking && goal.hum > 0 && goal.hum !== .7');
  await press('moon', 'goodnight'); assert(await page.evaluate('speaking === null && goal.hum === 0'), 'the voice stops when she leaves');
};

const wishes = async browser => {
  const {page} = await visit(browser);
  const {sky, water, darker, moon, came} = await page.evaluate(() => {
    const {gl} = kept, w = gl.drawingBufferWidth, h = gl.drawingBufferHeight, was = {sky: 0, water: 0, darker: 0, moon: 9};
    const picture = () => { const p = new Uint8Array(w * h * 4); kept.light(); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, p); return p; };
    const before = picture(); stars[0] = {x: 0, y: .46, way: -.4, long: 2, born: T - .9}; const after = picture();
    for (let i = 1; i < before.length; i += 4) { const more = after[i] - before[i]; if (more > 40) was[i / 4 / w > h / 2 * (1 + HZ) ? 'sky' : 'water']++; if (more < -5) was.darker++; }
    for (let i = 0; i < 300; i++) { shoot(); for (let a = 0; a < 1; a += .05) { stars[0].born = T - a * stars[0].long; const [x, y] = streaks(); was.moon = Math.min(was.moon, Math.hypot(x - .2, y - .58)); } }
    const again = requestAnimationFrame; window.requestAnimationFrame = () => 0; wish = T; stars.forEach(s => s.born = -99); frame(last + 50); window.requestAnimationFrame = again;
    return {...was, came: stars[0].born === T};
  });
  assert(sky > 30, `a shooting star can be seen (${sky})`); assert(water > 30, `and so can its reflection (${water})`); assert.equal(darker, 0, 'it only ever adds light');
  assert(moon > .14, `it stays clear of the moon (${moon})`); assert(came, 'when it is time, one comes');
};

(async () => {
  const browser = await chromium.launch({args: ['--autoplay-policy=no-user-gesture-required']});
  try { await Promise.all([everything, pond, voice, wishes].map(t => t(browser).then(() => console.log('ok', t.name)))); }
  finally { await browser.close(); server.close(); }
})().catch(e => { console.error(e.message); process.exit(1); });
