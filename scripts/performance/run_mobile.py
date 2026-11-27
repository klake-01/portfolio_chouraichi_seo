import subprocess
import sys
import os

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/fr/'
output_path = os.path.abspath('reports/performance/latest/mobile_performance_latest.json')
os.makedirs(os.path.dirname(output_path), exist_ok=True)

print(f"Running Lighthouse Mobile (Standard simulated 4G + 4x CPU slowdown) on {url}...")
cmd = [
    'npx',
    'lighthouse',
    url,
    '--form-factor=mobile',
    '--screenEmulation.mobile=true',
    '--screenEmulation.width=390',
    '--screenEmulation.height=844',
    '--screenEmulation.deviceScaleFactor=3',
    '--throttlingMethod=simulate',
    '--output=json',
    f'--output-path={output_path}',
    '--chrome-flags=--headless=new --no-sandbox',
    '--quiet'
]

result = subprocess.run(' '.join(cmd), shell=True, capture_output=True, text=True)
if result.returncode != 0:
    print(f"Lighthouse failed with code {result.returncode}")
    print(result.stderr)
    sys.exit(result.returncode)

print(f"Lighthouse Mobile finished. Output saved to: {output_path}")

