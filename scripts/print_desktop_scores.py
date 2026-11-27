import json

with open('reports/performance/latest/desktop_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

print("--- DESKTOP LATEST METRICS ---")
for k, v in d['categories'].items():
    s = v.get('score')
    score_str = f"{s*100:.0f}" if s is not None else "N/A"
    print(f"  {k:20}: {score_str}")

auds = d['audits']
for m in ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index']:
    print(f"  {m:25}: {auds[m].get('displayValue')}")

