const assert = require('node:assert/strict');
const test = require('node:test');
const { chromium } = require('playwright');

const site = new URL(process.env.ALIS_SITE_URL || 'http://127.0.0.1:4000');

function luminance(color) {
  const [red, green, blue] = color.match(/\d+/g).slice(0, 3).map((value) => {
    const channel = Number(value) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return red * 0.2126 + green * 0.7152 + blue * 0.0722;
}

test('homepage review checks on a running Jekyll site', async (t) => {
  const browser = await chromium.launch();
  t.after(() => browser.close());

  async function openHome(options = {}) {
    const context = await browser.newContext(options);
    await context.route('**/*', (route) => new URL(route.request().url()).origin === site.origin
      ? route.continue()
      : route.abort());
    const page = await context.newPage();
    assert.equal((await page.goto(site.href)).status(), 200);
    return { page, context };
  }

  await t.test('avoids Google Analytics, ad trackers, and tracking cookies', async () => {
    const context = await browser.newContext();
    try {
      const trackingRequests = [];
      const trackingHosts = /(^|\.)(google-analytics\.com|googletagmanager\.com|doubleclick\.net|googleadservices\.com|googlesyndication\.com)$/;
      const trackingCookies = /^(_ga($|_)|_gid$|_gat($|_)|_gac_|_gcl_|_fb[cp]$|IDE$|test_cookie$)/;
      context.on('request', (request) => {
        const { hostname, pathname } = new URL(request.url());
        const metaPixel = hostname === 'connect.facebook.net' && pathname.endsWith('/fbevents.js')
          || hostname === 'www.facebook.com' && /^\/tr\/?$/.test(pathname);
        if (trackingHosts.test(hostname) || metaPixel) trackingRequests.push(hostname + pathname);
      });

      const page = await context.newPage();
      assert.equal((await page.goto(site.href)).status(), 200);
      const cookieNames = (await context.cookies()).map(({ name }) => name);
      assert.deepEqual(trackingRequests, [], 'Tracking requests');
      assert.deepEqual(cookieNames.filter((name) => trackingCookies.test(name)), [], 'Tracking cookies');
    } finally {
      await context.close();
    }
  });

  await t.test('presents accessible footer links', async () => {
    const { page, context } = await openHome();
    const colors = await page.locator('.footer-policy-links a, .page__footer-copyright a').evaluateAll((links) => (
      links.map((link) => ({
        text: link.textContent,
        foreground: getComputedStyle(link).color,
        background: getComputedStyle(link.closest('.page__footer')).backgroundColor,
      }))
    ));
    assert.ok(colors.length > 0);
    for (const { text, foreground, background } of colors) {
      const [dark, light] = [luminance(foreground), luminance(background)].sort((a, b) => a - b);
      assert.ok((light + 0.05) / (dark + 0.05) >= 4.5, text);
    }
    await context.close();
  });

  await t.test('covers the whole catalog before repeating a starting clip', async () => {
    const { page, context } = await openHome();
    const sources = await page.locator('.alis-trailer-dot').evaluateAll(dots => dots.map(dot => dot.dataset.src));
    // A repeated draw must still visit every clip, including a newly added one.
    await page.addInitScript(() => { Math.random = () => 0.99999; });
    await page.evaluate(() => sessionStorage.clear());
    const starts = [];
    for (let i = 0; i <= sources.length; i++) {
      await page.reload();
      starts.push(await page.locator('.alis-trailer-video').getAttribute('src'));
    }
    assert.equal(starts[0], sources.at(-1));
    assert.deepEqual(starts.slice(0, -1).sort(), [...sources].sort());
    if (sources.length > 1) assert.notEqual(starts.at(-1), starts.at(-2));
    await context.close();
  });

  await t.test('keeps captions and links with the selected clip', async () => {
    const { page, context } = await openHome({ viewport: { width: 320, height: 844 } });
    const caption = page.locator('[data-trailer-caption]');
    const headline = page.locator('[data-trailer-headline]');
    const trailer = page.locator('.alis-trailer-card a');
    const video = page.locator('.alis-trailer-video');
    await page.getByRole('button', { name: /ALIS 1\.0\.0 trailer/ }).click();
    assert.match(await caption.textContent(), /real locations and ALIS footage/);
    const defaultHeadline = await headline.textContent();
    assert.match(await trailer.getAttribute('href'), /eIJHYsPgNnM/);
    const description = await caption.boundingBox();
    const controls = await page.locator('.alis-trailer-dots').boundingBox();
    assert.ok(description.y + description.height <= controls.y);
    await video.dispatchEvent('ended');
    assert.match(await caption.textContent(), /ALIS reconstruction/);
    assert.equal(await headline.textContent(), defaultHeadline);
    assert.match(await trailer.getAttribute('href'), /zZOI2uBskSA/);
    await video.dispatchEvent('ended');
    assert.equal(await caption.textContent(), 'Real-world sunlight · procedural sound and visuals');
    assert.equal(await headline.textContent(), 'The World Breathes.');
    const daylightCaption = await caption.boundingBox();
    assert.ok(daylightCaption.y + daylightCaption.height <= (await page.locator('.alis-trailer-dots').boundingBox()).y);
    assert.equal(await video.getAttribute('src'), '/assets/media/alis-daylight-loop.mp4');
    assert.equal(await trailer.getAttribute('href'), 'https://youtu.be/QWI4DgoSbkM');
    await page.locator('.alis-trailer-dot').last().click();
    await video.dispatchEvent('ended');
    assert.equal(await headline.textContent(), defaultHeadline);
    assert.equal(await page.getByRole('link', { name: 'Play ALIS', exact: true }).getAttribute('href'), '/play/');
    assert.equal(await page.getByRole('link', { name: 'Explore the systems', exact: true }).getAttribute('href'), '/systems/');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    await context.close();
  });

  await t.test('renders the default caption and both actions without JavaScript', async () => {
    const { page, context } = await openHome({ javaScriptEnabled: false });
    assert.match(await page.locator('[data-trailer-caption]').textContent({ timeout: 1000 }), /real locations and ALIS footage/);
    assert.equal(await page.locator('.alis-trailer-video').getAttribute('src'), '/assets/media/alis-trailer-loop.mp4');
    assert.equal(await page.getByRole('link', { name: 'Play ALIS', exact: true }).isVisible(), true);
    assert.equal(await page.getByRole('link', { name: 'Explore the systems', exact: true }).isVisible(), true);
    await context.close();
  });
});
