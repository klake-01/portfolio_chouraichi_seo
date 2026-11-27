import json

with open('reports/performance/latest/desktop_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

for k, v in d['audits'].items():
    if 'reflow' in k or 'layout' in k or 'style' in k or 'dom' in k:
        print(f"Audit {k}: score={v.get('score')} | display={v.get('displayValue')}")
        items = v.get('details', {}).get('items', [])
        if items:
            for it in items[:3]:
                print("  item:", it)

