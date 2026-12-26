"""Fork-only measurements for a single public route on one production build."""
import contextlib
import json
import os
from pathlib import Path
import subprocess

from scripts import run_lighthouse_tests as lh

binaries = {
    '102': '/opt/google/chrome/chrome',
    '159': '/opt/google/chrome-for-testing/159.0.8154.112/chrome',
}
order = sorted(binaries, key=lambda version: version != os.environ['FIRST'])
lh.set_lighthouse_url_environment_variables('terms', {})
os.environ['LIGHTHOUSE_SKIP_LOGIN'] = '1'
lh._patch_lighthouse_target_manager()
lh.common.modify_constants(prod_env=True, emulator_mode=True)
failed = []
with contextlib.ExitStack() as stack:
    stack.enter_context(lh.servers.managed_redis_server())
    if lh.constants.EMULATOR_MODE:
        stack.enter_context(lh.servers.managed_firebase_auth_emulator())
        stack.enter_context(lh.servers.managed_cloud_datastore_emulator(clear_datastore=True))
    stack.enter_context(lh.managed_lighthouse_appserver(lh.SERVER_MODE_PROD))
    for major in order:
        binary = binaries[major]
        os.environ.update(CHROME_BIN=binary, CHROME_PATH=binary, PUPPETEER_EXECUTABLE_PATH=binary)
        out = Path('evidence', major)
        out.mkdir()
        subprocess.run(['sha256sum', '--quiet', '-c', 'evidence/scripts.txt'], check=True)
        with (out / 'probe.jsonl').open('w') as log:
            result = subprocess.run([lh.common.LIGHTHOUSE_NODE_BIN_PATH,
                '.github/chrome-measurement/probe.cjs'], env=lh._get_lighthouse_environment(),
                stdout=log)
            if result.returncode:
                failed.append(major + '-probe')
        for form, name in [('mobile', lh.LIGHTHOUSE_CONFIG_FILENAME),
                           ('desktop', lh.LIGHTHOUSE_DESKTOP_CONFIG_FILENAME)]:
            dest = out / form
            dest.mkdir()
            config = Path(name)
            original = config.read_text()
            config.write_text(original + """
module.exports.ci.collect.settings.saveAssets = true;
module.exports.ci.collect.puppeteerLaunchOptions.executablePath = process.env.CHROME_BIN;
""")
            try:
                lh._run_lighthouse_checks_for_config(name)
            except SystemExit as exc:
                failed.append(major + '-' + form)
                print('Audit returned', exc.code)
            finally:
                config.write_text(original)
                for pattern in ('*.trace.json', '*.devtoolslog.json'):
                    for file in Path('.').glob(pattern):
                        file.rename(dest / file.name)
                if Path('.lighthouseci').exists():
                    Path('.lighthouseci').rename(dest / 'reports')
            reports = sorted((dest / 'reports').glob('lhr*.json'))
            if len(reports) != 3:
                failed.append(major + '-' + form + '-count')
            for report in reports:
                data = json.loads(report.read_text())
                host = data['environment']['hostUserAgent']
                if 'Chrome/' + major + '.' not in host:
                    failed.append(major + '-identity')
                print(host, form, data['environment']['benchmarkIndex'],
                      data['audits']['total-blocking-time'].get('numericValue'))
if failed:
    raise SystemExit('Failed checks: ' + ', '.join(failed))
