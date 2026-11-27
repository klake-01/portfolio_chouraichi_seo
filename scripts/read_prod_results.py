import json

def inspect_report(file_path, label):
    with open(file_path, encoding='utf-8') as f:
        d = json.load(f)
    print(f"================== {label} ==================")
    cats = d.get('categories', {})
    for k, v in cats.items():
        print(f"  Category [{v.get('title')}]: {int(v.get('score', 0) * 100)}")
    audits = d.get('audits', {})
    print("\n  --- Core Metrics ---")
    for m in ['first-contentful-paint', 'largest-contentful-paint', 'speed-index', 'total-blocking-time', 'cumulative-layout-shift']:
        if m in audits:
            a = audits[m]
            print(f"    {m:26}: score={str(a.get('score')):4} | display={a.get('displayValue')} | numeric={a.get('numericValue')}")
    print("\n  --- Failed Audits (score < 0.9) ---")
    for k, a in audits.items():
        score = a.get('score')
        if score is not None and score < 0.9:
            print(f"    [{'FAIL' if score == 0 else 'WARN'}] {k:30}: score={score} | {a.get('displayValue', '')} | {a.get('title')}")

inspect_report('scripts/production_desktop_lh.json', 'PRODUCTION DESKTOP')
print()
inspect_report('scripts/production_mobile_lh.json', 'PRODUCTION MOBILE')
