import json

with open('c:/Users/HP/Downloads/desktop perfprmance.json', encoding='utf-8') as f:
    data = json.load(f)

print('DESKTOP Performance score:', data['categories']['performance']['score'])
audits = data['audits']
for m in ['first-contentful-paint', 'largest-contentful-paint', 'speed-index', 'total-blocking-time', 'cumulative-layout-shift']:
    a = audits[m]
    print(f"  {m:26}: score={str(a.get('score')):4} | display={a.get('displayValue')} | numeric={a.get('numericValue')}")

print("\nDesktop Failed audits:")
for k, a in audits.items():
    score = a.get('score')
    if score is not None and score < 0.9:
        print(f"  [{'FAIL' if score == 0 else 'WARN'}] {k:30}: score={score} | {a.get('displayValue', '')} | {a.get('title')}")

