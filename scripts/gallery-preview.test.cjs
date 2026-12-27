const {test} = require('node:test');
const assert = require('node:assert/strict');
const {chromium} = require('playwright');

test('polished filmstrip keeps the selected thumbnail visible without moving the page', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({viewport: {width: 390, height: 1000}, reducedMotion: 'reduce'});
    await page.goto('http://localhost:8000/?screen=case&project=mobile-apps&gallery-preview=filmstrip');
    await page.locator('.og21-gallery').scrollIntoViewIfNeeded();
    const before = await page.evaluate(() => scrollY);
    await page.locator('.og21-gallery').evaluate(root => {
      for (let i = 0; i < 5; i++) root.querySelector('[data-next]').click();
    });
    assert.equal(await page.locator('[data-thumb="5"]').getAttribute('aria-current'), 'true');
    const visible = await page.locator('[data-thumb="5"]').evaluate(thumb => {
      const item = thumb.getBoundingClientRect();
      const rail = thumb.parentElement.getBoundingClientRect();
      return item.left >= rail.left && item.right <= rail.right;
    });
    assert.equal(visible, true, 'active thumbnail should stay fully inside the mobile rail');
    assert.equal(await page.evaluate(() => scrollY), before);
    assert.equal(await page.locator('.gallery-preview-switcher-compact').count(), 1);
    assert.equal(await page.locator('.og21-slide[aria-hidden="false"]').count(), 1);
  } finally {
    await browser.close();
  }
});

test('21st gallery previews use each project’s real images directly inside the app', async () => {
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const variant of ['flip', 'filmstrip']) {
      await page.goto(`http://localhost:8000/?screen=case&project=mobile-apps&gallery-preview=${variant}`, {waitUntil: 'domcontentloaded'});
      const gallery = page.locator('.og21-gallery');
      await gallery.waitFor();
      assert.equal(await page.locator('iframe').count(), 0);
      assert.equal(await gallery.locator('[data-gallery-image]').count(), 6);
      await page.waitForFunction(() => [...document.querySelectorAll('[data-gallery-image]')].every(image => image.complete && image.naturalWidth));
      assert.equal(await gallery.locator('img').evaluateAll(images => images.every(image => new URL(image.src).pathname.startsWith('/assets/'))), true);
      await gallery.locator('[data-next]').click();
      assert.equal(await gallery.getAttribute('data-index'), '1');
      await gallery.evaluate(root => { for (let i = 0; i < 17; i++) root.querySelector('[data-next]').click(); });
      assert.equal(await gallery.getAttribute('data-index'), '0');
      if (variant === 'filmstrip') {
        await gallery.locator('[data-thumb="3"]').click();
        assert.equal(await gallery.getAttribute('data-index'), '3');
      }
      await gallery.focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await gallery.getAttribute('data-index'), variant === 'filmstrip' ? '4' : '1');
      for (const width of [390, 1440]) {
        await page.setViewportSize({width, height: 1000});
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
      }
      await page.emulateMedia({reducedMotion: 'reduce'});
      await gallery.locator('[data-next]').click();
      await page.emulateMedia({reducedMotion: 'no-preference'});
      await page.locator('.explorer a[href*="buff-scout-saas"]').click();
      assert.match(page.url(), new RegExp(`gallery-preview=${variant}`));
      assert.equal(await gallery.locator('[data-gallery-image]').count(), 2);
      assert.equal(await gallery.locator('[data-gallery-image]').first().getAttribute('src'), '/assets/buff-home.webp');
    }
    await page.goto('http://localhost:8000/gallery-preview.html?variant=flip', {waitUntil: 'networkidle'});
    assert.equal(await page.locator('.og21-gallery').count(), 1);
    await page.goto('http://localhost:8000/?screen=case&project=mobile-apps');
    assert.equal(await page.locator('.gallery-image').count(), 1);
    assert.equal(await page.locator('.og21-gallery').count(), 0);
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
});
