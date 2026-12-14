const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');

const site = new URL(process.env.ALIS_SITE_URL || 'http://127.0.0.1:4000');
const directory = new URL('/community/channels/', site);

function visibleChannels(page) {
  return page.locator('[data-channel-list] > li:visible').evaluateAll((rows) => rows.map((row) => row.id));
}

test('official channels on a running Jekyll site', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  async function openDirectory({ javaScriptEnabled, fragment = '' }) {
    const context = await browser.newContext({ javaScriptEnabled });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      return url.origin === site.origin ? route.continue() : route.abort();
    });
    const page = await context.newPage();
    const response = await page.goto(`${directory}${fragment}`);
    assert.equal(response.status(), 200);
    return page;
  }

  await t.test('renders permanent references and account links without JavaScript', async () => {
    const page = await openDirectory({ javaScriptEnabled: false, fragment: '#misskey' });
    assert.equal(await page.locator('#main h1').count(), 1);
    assert.equal((await page.locator('#main h1').textContent()).trim(), 'Official ALIS channels');
    const accounts = await page.locator('.alis-channels__destination').evaluateAll((links) => links.map((link) => link.href));
    assert.equal((await visibleChannels(page)).length, accounts.length);
    assert.ok(accounts.every((url) => new URL(url).protocol === 'https:'));
    const rowLinkCounts = await page.locator('[data-channel-list] > li').evaluateAll((rows) => (
      rows.map((row) => row.querySelectorAll('a[href]').length)
    ));
    assert.ok(rowLinkCounts.every((count) => count === 1));
    const row = page.locator('#site');
    const name = await row.getByText('Website', { exact: true }).boundingBox();
    const label = await row.getByText('Official game site', { exact: true }).boundingBox();
    assert.ok(label.x >= name.x + name.width);
    assert.ok(label.y < name.y + name.height && name.y < label.y + label.height);
    assert.equal(await page.locator('#site').getAttribute('data-network'), null);
    assert.equal(await page.locator('#misskey:target').count(), 1);
    assert.equal(await page.locator('#paragraph').count(), 0);
    assert.equal(await page.locator('[data-channel-controls]').isVisible(), false);

    await page.getByRole('navigation', { name: 'Community', exact: true }).getByRole('link', { name: 'Overview' }).click();
    await page.waitForURL(new URL('/community/', site).href);
    assert.equal(await page.locator('#main h1').count(), 1);
    assert.equal((await page.locator('#main h1').textContent()).trim(), 'Community');
    await page.context().close();
  });

  await t.test('shows applied filters and clears them without changing the search', async () => {
    const page = await openDirectory({ javaScriptEnabled: true });
    const search = page.getByRole('searchbox', { name: 'Search platforms' });
    const toggle = page.getByRole('button', { name: /^Filters/ });
    await toggle.click();
    await search.fill('video');
    await page.getByLabel('Channel type', { exact: true }).selectOption('Video updates');
    await page.getByLabel('Network', { exact: true }).selectOption('open');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.getByText('Video updates · Open networks', { exact: true }).count(), 1);
    assert.deepEqual(await visibleChannels(page), ['peertube']);
    await page.getByRole('button', { name: 'Clear filters', exact: true }).click();
    assert.equal(await search.inputValue(), 'video');
    assert.deepEqual(await visibleChannels(page), ['youtube', 'peertube', 'odysee']);
    await page.context().close();
  });

  await t.test('combines filters, preserves priority, and reveals a linked channel', async () => {
    const page = await openDirectory({ javaScriptEnabled: true });
    const search = page.getByRole('searchbox', { name: 'Search platforms' });
    const sort = page.getByRole('combobox', { name: 'Sort channels' });
    await search.waitFor();
    const priority = await visibleChannels(page);
    const filters = page.getByRole('button', { name: /^Filters/ });
    const channelType = page.getByLabel('Channel type', { exact: true });
    const network = page.getByLabel('Network', { exact: true });
    assert.equal(await filters.getAttribute('aria-expanded'), 'false');
    assert.equal(await channelType.isVisible(), false);
    await filters.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await channelType.evaluate((field) => field === document.activeElement), true);
    const rowLabels = await page.locator('.alis-channels__description').allTextContents();
    const types = [...new Set(rowLabels)].sort((a, b) => a.localeCompare(b, 'en-US'));
    assert.deepEqual(await channelType.locator('option').allTextContents(), ['All types', ...types]);
    assert.deepEqual(await network.locator('option').allTextContents(), [
      'All networks', 'Open networks', 'Centralized', 'Federated', 'Relay-based', 'Blockchain-based',
    ]);

    await search.fill('  VIDEO UPDATES  ');
    assert.deepEqual(await visibleChannels(page), ['youtube', 'peertube']);
    await search.fill('  GAME LISTING  ');
    assert.deepEqual(await visibleChannels(page), ['indiedb', 'checkpoint-zero', 'levelport', 'moddb', 'igdb']);
    await search.fill('');
    await channelType.selectOption('Game listing');
    assert.deepEqual(await visibleChannels(page), ['indiedb', 'checkpoint-zero', 'levelport', 'moddb', 'igdb']);
    await channelType.selectOption('Video updates');
    assert.deepEqual(await visibleChannels(page), ['youtube', 'peertube']);
    await search.fill('zzz');
    assert.equal(await page.getByRole('status').textContent(), '0 channels');
    await page.getByRole('button', { name: 'Clear search' }).click();
    assert.deepEqual(await visibleChannels(page), ['youtube', 'peertube']);
    await page.getByRole('button', { name: 'Clear filters' }).click();
    assert.deepEqual(await visibleChannels(page), priority);
    assert.equal(await channelType.inputValue(), '');

    await search.fill('programming.dev');
    assert.equal(await page.getByRole('status').textContent(), '0 channels');
    await search.fill('Sprig');
    assert.deepEqual(await visibleChannels(page), ['sprig']);
    await channelType.selectOption('Game listing');
    assert.deepEqual(await visibleChannels(page), []);
    await page.getByRole('button', { name: 'Clear filters' }).click();
    assert.deepEqual(await visibleChannels(page), ['sprig']);
    await search.fill('');

    for (const [type, example] of Object.entries({ centralized: 'github', federated: 'peertube', relay: 'nostr', blockchain: 'hive' })) {
      await network.selectOption(type);
      assert.ok((await visibleChannels(page)).includes(example));
      const visibleTypes = await page.locator('[data-channel-list] > li:visible').evaluateAll((rows) => (
        rows.map((row) => row.dataset.network)
      ));
      assert.ok(visibleTypes.every((value) => value === type));
    }

    await network.selectOption('open');
    const openPriority = await visibleChannels(page);
    assert.ok(openPriority.includes('hive'));
    assert.ok(openPriority.includes('nostr'));
    assert.ok(openPriority.includes('peertube'));
    assert.ok(!openPriority.includes('github'));
    assert.ok(!openPriority.includes('site'));
    await channelType.selectOption('Video updates');
    assert.deepEqual(await visibleChannels(page), ['peertube']);
    assert.match(await filters.textContent(), /2/);
    await channelType.selectOption('');
    await network.focus();
    await page.keyboard.press('Escape');
    assert.equal(await filters.getAttribute('aria-expanded'), 'false');
    assert.equal(await filters.evaluate((button) => button === document.activeElement), true);
    assert.match(await filters.textContent(), /1/);
    assert.equal(await network.isVisible(), false);
    await sort.selectOption('name');
    const sortedNames = await page.locator('[data-channel-list] > li:visible .alis-channels__name').allTextContents();
    assert.deepEqual(sortedNames, [...sortedNames].sort((a, b) => a.localeCompare(b, 'en-US')));
    await sort.selectOption('priority');
    assert.deepEqual(await visibleChannels(page), openPriority);

    await page.evaluate(() => { window.location.hash = '#hive'; });
    await page.locator('#hive:target').waitFor();
    await page.evaluate(() => { window.location.hash = '#github'; });
    await page.locator('#github:target').waitFor();
    assert.deepEqual(await visibleChannels(page), priority);
    assert.equal(await network.inputValue(), '');
    assert.equal(await filters.locator('[data-channel-filter-count]').isVisible(), false);
    await page.context().close();
  });
});
