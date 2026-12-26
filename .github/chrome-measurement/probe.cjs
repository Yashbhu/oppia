const puppeteer = require('puppeteer');
const {puppeteerLaunchOptions} = require('../../.lighthouserc-base.js');
const url = process.env.LIGHTHOUSE_URLS_TO_RUN;

async function navigate(mode, round) {
  const browser = await puppeteer.launch({
    ...puppeteerLaunchOptions,
    executablePath: process.env.CHROME_BIN,
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({width: 1350, height: 940});
    const session = await page.target().createCDPSession();
    await session.send('Performance.enable');
    if (mode.includes('debug')) {
      await session.send('Debugger.enable');
      await session.send('Debugger.setSkipAllPauses', {skip: true});
    }
    if (mode.includes('stacks')) {
      await session.send('Debugger.setAsyncCallStackDepth', {maxDepth: 8});
    }
    if (mode.includes('coverage')) {
      await session.send('Profiler.enable');
      await session.send('Profiler.startPreciseCoverage', {detailed: false});
    }
    await page.evaluateOnNewDocument(() => {
      const tasks = [];
      new PerformanceObserver(list => {
        for (const entry of list.getEntries()) tasks.push(entry.duration);
      }).observe({type: 'longtask', buffered: true});
      const observer = new MutationObserver(() => {
        const title = document.querySelector('.e2e-test-terms-page h1');
        if (title && title.textContent.includes('Terms of Use')) {
          window.termsReady = performance.now();
          observer.disconnect();
        }
      });
      observer.observe(document, {childList: true, subtree: true});
      window.startupTasks = tasks;
    });
    const response = await page.goto(url, {waitUntil: 'load'});
    if (!response.ok()) throw Error('Page status ' + response.status());
    await page.waitForFunction(() => window.termsReady > 0);
    const timings = await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      return {ready: window.termsReady, tasks: window.startupTasks,
        scripts: [...document.scripts].map(script => script.src).filter(Boolean)};
    });
    const {metrics} = await session.send('Performance.getMetrics');
    const values = Object.fromEntries(metrics.map(({name, value}) => [name, value]));
    console.log(JSON.stringify({
      round, mode, version: await browser.version(), ...timings,
      scriptMs: 1000 * values.ScriptDuration,
      taskMs: 1000 * values.TaskDuration,
      layoutMs: 1000 * values.LayoutDuration,
    }));
  } finally {
    await browser.close();
  }
}

async function run() {
  const modes = ['plain', 'debug', 'debug-stacks', 'coverage', 'debug-stacks-coverage'];
  await navigate('warmup', -1);
  for (let round = 0; round < modes.length; round++) {
    for (let i = 0; i < modes.length; i++) {
      await navigate(modes[(round + i) % modes.length], round);
    }
  }
}

run().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
