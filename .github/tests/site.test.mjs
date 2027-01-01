import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright-core';

test('site loads under a Pages subdirectory with only local assets', async t => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || '/usr/bin/google-chrome'
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('requestfailed', request => problems.push(request.url()));
  page.on('console', msg => {
    if (['warning', 'error'].includes(msg.type())) problems.push(msg.text());
  });

  const base = 'https://example.test/project/';
  const files = new Set(['index.html', 'style.css', 'game.js', 'favicon.svg',
    'fonts/dm-sans-latin-wght-normal.woff2', 'fonts/fredoka-latin-wght-normal.woff2']);
  const loaded = new Set();
  await page.route('**/*', async route => {
    const url = route.request().url();
    const file = url.slice(base.length) || 'index.html';
    if (!url.startsWith(base) || !files.has(file)) {
      problems.push(url);
      return route.abort();
    }
    await route.fulfill({ path: new URL('../../' + file, import.meta.url).pathname });
    loaded.add(file);
  });
  await page.goto(base);
  const faces = await page.evaluate(async () => {
    const icon = new Image();
    icon.src = document.querySelector('link[rel=icon]').href;
    await icon.decode();
    const fonts = await Promise.all(['700 24px Fredoka', '400 16px "DM Sans"']
      .map(font => document.fonts.load(font)));
    return fonts.map(group => group.map(face => face.status));
  });
  assert.deepEqual(faces, [['loaded'], ['loaded']]);
  await page.click('#twoMode');
  assert.equal(await page.locator('#twoMode.selected').count(), 1);
  await page.click('#startBtn');
  assert.match(await page.textContent('#startBtn'), /ROUND IN PROGRESS/);
  assert.deepEqual(problems, []);
  assert.deepEqual(loaded, files);

  for (const family of ['dm-sans', 'fredoka']) {
    const license = new URL('../../fonts/' + family + '-LICENSE.txt', import.meta.url);
    assert.match(await readFile(license, 'utf8'), /SIL OPEN FONT LICENSE/i);
  }
});
