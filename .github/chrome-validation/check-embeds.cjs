const assert = require('assert');
const puppeteer = require('puppeteer');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_BIN,
    args: ['--no-sandbox'],
  });
  try {
    for (const [route, width, button, origin, frame] of [
      ['donate', 1440, '.e2e-test-show-inline-donation-box', 'https://donorbox.org', '.donation-box-iframe iframe'],
      ['donate', 412, '.donate-modal-button', 'https://donorbox.org', '.donation-box-modal iframe'],
      ['partnerships', 1440, '.e2e-test-show-partnership-video', 'https://www.youtube.com', '.oppia-partners-video iframe'],
    ]) {
      const context = await browser.createIncognitoBrowserContext();
      const page = await context.newPage();
      console.log('Checking', route, width);
      const requests = [];
      page.on('request', request => requests.push(request.url()));
      page.on('requestfailed', request => {
        if (request.url().startsWith(origin + '/embed/')) {
          console.error('Embed request failed', request.failure()?.errorText);
        }
      });
      await page.setViewport({width, height: 900});
      await page.goto('http://localhost:8181/' + route);
      await page.waitForSelector(button, {visible: true});
      assert(!requests.some(url => url.startsWith(origin + '/')), route);
      const acknowledge = await page.$('.e2e-test-oppia-cookie-banner-accept-button');
      if (acknowledge && await acknowledge.boundingBox()) {
        await acknowledge.click();
        await page.waitForSelector('.oppia-cookie-banner-container', {hidden: true});
      }
      assert(!requests.some(url => url.startsWith(origin + '/')), route);
      const loaded = page.waitForResponse(response =>
        response.url().startsWith(origin + '/embed/') &&
        response.request().resourceType() === 'document' &&
        (response.status() < 300 || response.status() >= 400)
      );
      const [response] = await Promise.all([
        loaded,
        (async () => {
          await page.click(button);
          const iframe = await page.waitForSelector(frame, {visible: true});
          const src = await iframe.evaluate(element => element.src);
          assert(src.startsWith(origin + '/embed/'), `${route} ${width}: ${src}`);
          console.log(route, width, 'embed iframe mounted');
        })(),
      ]);
      assert(response.ok(), `${route} ${width}: embed returned HTTP ${response.status()}`);
      console.log(route, width, 'embed loaded after activation');
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
