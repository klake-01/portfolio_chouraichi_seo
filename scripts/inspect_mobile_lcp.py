import json

with open('scripts/production_mobile_lh.json', encoding='utf-8') as f:
    d = json.load(f)

for k, v in d['audits'].items():
    if 'largest' in v.get('title', '').lower():
        print(f"Key: {k} | Title: {v.get('title')} | Score: {v.get('score')} | Display: {v.get('displayValue')}")
        if 'details' in v and v['details']:
            print(json.dumps(v['details'], indent=2)[:500])
