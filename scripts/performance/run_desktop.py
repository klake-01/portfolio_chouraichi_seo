import subprocess
import sys
import os

url = sys.argv[1] if len(sys.argv) > 1 else 'http://127.0.0.1:4173/fr/'
output_path = os.path.abspath('reports/performance/latest/desktop_performance_latest.json')
os.makedirs(os.path.dirname(output_path), exist_ok=True)

print(f"Running Lighthouse Desktop on {url}...")
cmd = [
    'npx',
    'lighthouse',
    url,
    '--preset=desktop',
    '--output=json',
    f'--output-path={output_path}',
    '--chrome-flags=--headless=new --no-sandbox',
    '--quiet'
]

# Run command via shell on Windows
result = subprocess.run(' '.join(cmd), shell=True, capture_output=True, text=True)
if result.returncode != 0:
    print(f"Lighthouse failed with code {result.returncode}")
    print(result.stderr)
    sys.exit(result.returncode)

print(f"Lighthouse Desktop finished. Output saved to: {output_path}")

