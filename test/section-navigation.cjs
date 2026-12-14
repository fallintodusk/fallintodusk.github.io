const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');

const site = new URL(process.env.ALIS_SITE_URL || 'http://127.0.0.1:4000');
const url = (path) => new URL(path, site).href;

test('main section navigation on a running Jekyll site', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  async function createPage(javaScriptEnabled) {
    const context = await browser.newContext({ javaScriptEnabled });
    await context.route('**/*', (route) => new URL(route.request().url()).origin === site.origin
      ? route.continue()
      : route.abort());
    return context.newPage();
  }

  await t.test('renders one heading and functional section links without JavaScript', async () => {
    const page = await createPage(false);
    for (const [path, name, count] of [
      ['/play/', 'Play', 3],
      ['/vision/', 'Vision', 4],
      ['/systems/', 'Systems', 3],
      ['/status/', 'Project status', 4],
      ['/trust/', 'Trust', 4],
      ['/community/', 'Community', 3],
    ]) {
      const response = await page.goto(url(path));
      assert.equal(response.status(), 200);
      const title = page.getByRole('heading', { level: 1 });
      assert.equal(await title.count(), 1);
      assert.equal(await title.evaluate((heading) => getComputedStyle(heading).clipPath), 'inset(50%)', path);
      assert.equal(await page.locator('[data-section-panel]:visible').count(), count);
      const nav = page.getByRole('navigation', { name, exact: true });
      for (const href of await nav.getByRole('link').evaluateAll((links) => links.map((link) => link.href))) {
        const target = new URL(href);
        const dest = target.hash && await page.locator(target.hash).count();
        if (target.pathname === path && target.hash) assert.equal(dest, 1, href);
      }
    }

    await page.getByRole('navigation', { name: 'Community', exact: true })
      .getByRole('link', { name: 'Official channels' }).click();
    await page.waitForURL(url('/community/channels/'));
    const directoryTitle = page.getByRole('heading', { name: 'Official ALIS channels', level: 1 });
    assert.equal(await directoryTitle.evaluate((heading) => getComputedStyle(heading).clipPath), 'none');
    assert.equal(await page.locator('[data-channel-list] > #misskey:visible').count(), 1);
    await page.context().close();
  });

  await t.test('gives each canonical tag a unique archive anchor', async () => {
    const page = await createPage(false);
    try {
      assert.equal((await page.goto(url('/tags/'))).status(), 200);
      const tags = await page.locator('section.taxonomy__section').evaluateAll((sections) => (
        sections.map((section) => ({ id: section.id, tag: section.querySelector('h2').textContent.trim() }))
      ));
      assert.ok(tags.length > 0);
      assert.equal(new Set(tags.map(({ id }) => id)).size, tags.length, 'Duplicate tag archive anchors');
      for (const { id, tag } of tags) {
        assert.match(tag, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.equal(id, tag);
      }
    } finally {
      await page.context().close();
    }
  });

  await t.test('renders one document heading at every footer policy destination', async () => {
    const page = await createPage(false);
    try {
      await page.setViewportSize({ width: 320, height: 780 });
      await page.goto(site.href);
      const policies = page.getByRole('navigation', { name: 'Footer policies' });
      assert.ok(await policies.evaluate((nav) => Array.from(nav.querySelectorAll('a')).every((link) => {
        const { left, right } = link.getBoundingClientRect();
        return left >= 0 && right <= innerWidth;
      })));
      const links = await page.locator('.footer-policy-links a, .page__footer-copyright a')
        .evaluateAll((anchors) => anchors.map((anchor) => anchor.href));
      assert.equal(links.length, 6);
      for (const address of [...links, url('/data-deletion/')]) {
        assert.equal((await page.goto(address)).status(), 200, address);
        assert.ok(await page.title(), address);
        assert.equal(await page.locator('#main h1').count(), 1, address);
        assert.ok(await page.locator('.page__content h1').isVisible(), address);
        assert.equal(await page.locator('#page-title').count(), 1, address);
      }
    } finally {
      await page.context().close();
    }
  });

  await t.test('switches panels with the keyboard, restores history, and opens old deep links', async () => {
    const page = await createPage(true);
    await page.goto(url('/play/'));
    const play = page.getByRole('tablist', { name: 'Play' });
    const download = play.getByRole('tab', { name: 'Download' });
    const build = play.getByRole('tab', { name: 'Build' });
    assert.equal(await download.getAttribute('aria-selected'), 'true');
    assert.equal(await page.getByRole('tabpanel').count(), 1);
    await download.focus();
    await page.keyboard.press('ArrowRight');
    await page.waitForURL(url('/play/#build-with-alis'));
    assert.equal(await build.getAttribute('aria-selected'), 'true');
    assert.equal(await build.evaluate((link) => link === document.activeElement), true);
    assert.equal(await page.getByRole('tabpanel', { name: 'Build' }).isVisible(), true);
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('[role="tabpanel"]:focus').count(), 1);
    assert.equal(await page.locator('#page-title').evaluate((heading) => getComputedStyle(heading).clipPath), 'inset(50%)');
    await page.goBack();
    await page.waitForURL(url('/play/'));
    await page.getByRole('tabpanel', { name: 'Download' }).waitFor();

    await page.goto(url('/systems/#inventory'));
    assert.equal(await page.getByRole('tabpanel', { name: 'Gameplay' }).isVisible(), true);
    assert.equal(await page.locator('#inventory').isVisible(), true);

    await page.goto(url('/trust/#signed-project-messages'));
    await page.getByRole('tabpanel', { name: 'Signed messages' }).getByRole('link', { name: 'key fingerprint' }).click();
    await page.waitForURL(url('/trust/#public-key'));
    await page.getByRole('tabpanel', { name: 'Release verification' }).waitFor();
    assert.equal(await page.locator('#public-key').isVisible(), true);
    await page.context().close();
  });

  await t.test('leads Status with the release and links Governance to future milestones', async () => {
    const page = await createPage(true);
    await page.goto(url('/status/'));
    const latest = page.getByRole('tabpanel', { name: 'Latest release' });
    assert.ok((await latest.getByRole('link', { name: /release notes/ }).getAttribute('href')).includes('/releases/tag/'));
    assert.equal(await page.getByRole('tabpanel', { name: 'Future milestones' }).count(), 0);

    await page.goto(url('/community/channels/'));
    assert.equal(await page.locator('#site-nav a.active[href="/community/"]').getAttribute('aria-current', { timeout: 1000 }), 'location');
    await page.getByRole('navigation', { name: 'Community', exact: true })
      .getByRole('link', { name: 'Governance', exact: true }).click();
    await page.waitForURL(url('/community/#hosting-and-governance'));
    assert.equal(await page.getByRole('heading', { name: 'Hosting and Governance' }).isVisible(), true);
    await page.getByRole('link', { name: 'future milestones', exact: true }).click();
    await page.waitForURL(url('/status/#long-term'));
    const future = page.getByRole('tabpanel', { name: 'Future milestones' });
    assert.match(await future.textContent(), /community-hosting/);
    assert.equal(await future.getByRole('link', { name: 'ALIS Pact' }).getAttribute('href'), '/pact/');
    await page.context().close();
  });
});
