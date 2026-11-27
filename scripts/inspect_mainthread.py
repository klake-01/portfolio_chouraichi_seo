import json

with open('reports/performance/latest/desktop_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

# Look at main thread categories
mt = d['audits']['mainthread-work-breakdown']['details']['items']
for it in mt:
    print(f"  {it.get('groupLabel', it.get('group')):30}: {it.get('duration'):.1f} ms")

# Check unused javascript
print("\n--- UNUSED JAVASCRIPT ---")
ujs = d['audits'].get('unused-javascript', {})
for it in ujs.get('details', {}).get('items', []):
    print(f"  {it.get('url')[-50:]:50} | wasted: {it.get('wastedBytes')/1024:.1f} KB | total: {it.get('totalBytes')/1024:.1f} KB")

