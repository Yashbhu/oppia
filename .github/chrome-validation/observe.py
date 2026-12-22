"""Preserve LHCI reports across config runs; record actual browser processes."""
import hashlib
import json
from pathlib import Path
import time

output = Path('evidence/reports')
output.mkdir(parents=True, exist_ok=True)
seen = set()
processes = set()
while True:
    for source in Path('.lighthouseci').glob('*.json'):
        try:
            content = source.read_bytes()
            parsed = json.loads(content)
            digest = hashlib.sha256(content).hexdigest()
            if digest not in seen:
                (output / (digest + '.json')).write_bytes(content)
                seen.add(digest)
                if isinstance(parsed, dict) and 'lighthouseVersion' in parsed:
                    print(json.dumps({key: parsed.get(key) for key in (
                        'requestedUrl', 'finalUrl', 'lighthouseVersion',
                        'userAgent', 'environment', 'runtimeError', 'configSettings')}), flush=True)
        except (OSError, ValueError):
            pass
    for source in Path('/proc').glob('[0-9]*/cmdline'):
        try:
            command = source.read_bytes().replace(b'\0', b' ').decode(errors='replace')
            if ('/chrome' in command or 'google-chrome' in command) and str(source) not in processes:
                processes.add(str(source))
                print(str(source), "exe=" + str(source.parent.joinpath("exe").resolve()), command, flush=True)
        except OSError:
            pass
    time.sleep(0.5)
