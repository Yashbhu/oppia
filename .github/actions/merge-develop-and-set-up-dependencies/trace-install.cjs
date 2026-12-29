// Temporary diagnostics for #28930. Yarn buffers lifecycle output until exit.
// Only record package metadata and known hosts, never URLs or headers.
const fs = require('node:fs');
const diagnostics = require('node:diagnostics_channel');
const {errorMonitor} = require('node:events');

const name = process.env.npm_package_name || '';
const stage = process.env.npm_lifecycle_event;
const trace = process.env.OPPIA_INSTALL_TRACE;
const knownHosts = new Set([
  'github.com',
  'release-assets.githubusercontent.com',
  'nodejs.org',
  'storage.googleapis.com',
  'registry.npmjs.org',
  'registry.yarnpkg.com',
]);

if (
  trace &&
  ['preinstall', 'install', 'postinstall'].includes(stage) &&
  /^(?:@[a-z0-9_.-]+\/)?[a-z0-9_.-]+$/i.test(name)
) {
  function record(event, fields = {}) {
    try {
      const entry = {
        time: Date.now(),
        pid: process.pid,
        name,
        stage,
        event,
        ...fields,
      };
      fs.appendFileSync(trace, JSON.stringify(entry) + '\n');
    } catch {
      // A diagnostic write must not change the install result.
    }
  }

  record('start');
  process.once('exit', code => record('exit', {code}));
  const requests = new WeakMap();
  let sequence = 0;
  diagnostics.channel('http.client.request.start').subscribe(({request}) => {
    const id = ++sequence;
    requests.set(request, id);
    const host = knownHosts.has(request.host) ? request.host : 'other';
    record('request', {id, host});
    request.once(errorMonitor, () => record('request-error', {id}));
    request.once('close', () => record('request-closed', {id}));
  });
  diagnostics
    .channel('http.client.response.finish')
    .subscribe(({request, response}) => {
      const id = requests.get(request);
      record('headers', {id, status: response.statusCode});
      response.once('end', () => record('body-end', {id}));
      response.once('close', () =>
        record('body-closed', {id, complete: response.complete})
      );
    });
}
