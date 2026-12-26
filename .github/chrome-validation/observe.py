"""Preserve completed reports before LHCI clears its directory for desktop."""
import json
from pathlib import Path
import time

output = Path('evidence/reports')
output.mkdir(parents=True, exist_ok=True)
while True:
    for source in Path('.lighthouseci').glob('lhr-*.json'):
        target = output / source.name
        if target.exists():
            continue
        try:
            content = source.read_bytes()
            report = json.loads(content)
            if report.get('lighthouseVersion'):
                target.write_bytes(content)
                print(source.name, report['requestedUrl'], report['environment']['hostUserAgent'], flush=True)
        except (OSError, ValueError):
            continue
    time.sleep(0.5)
