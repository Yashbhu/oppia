const assert = require('assert');
const puppeteer = require('puppeteer');

async function main() {
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME_BIN,
    args: ['--no-sandbox'],
  });
  try {
    for (const [route, width, button, origin] of [
      ['donate', 1440, '.donation-box-iframe button', 'https://donorbox.org'],
      ['donate', 412, '.donate-modal-button', 'https://donorbox.org'],
      ['partnerships', 1440, '.oppia-partners-video button', 'https://www.youtube.com'],
    ]) {
      const context = await browser.createIncognitoBrowserContext();
      const page = await context.newPage();
      const requests = [];
      page.on('request', request => requests.push(request.url()));
      await page.setViewport({width, height: 900});
      await page.goto('http://localhost:8181/' + route);
      await page.waitForSelector(button, {visible: true});
      assert(!requests.some(url => url.startsWith(origin + '/')), route);
      const loaded = page.waitForResponse(response =>
        response.url().startsWith(origin + '/embed/') &&
        response.request().resourceType() === 'document' && response.ok()
      );
      await Promise.all([loaded, page.click(button)]);
      console.log(route, width, 'embed loaded after activation');
      await context.close();
    }
  } finally {
    await browser.close();
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
