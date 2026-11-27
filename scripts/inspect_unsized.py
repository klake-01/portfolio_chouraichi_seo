import json

with open(r'C:\Users\HP\Downloads\desktop perfprmance.json', 'r', encoding='utf-8') as f:
    desk = json.load(f)

for k, v in desk['audits'].items():
    if 'unsized-images' in k or 'image' in k or 'cls' in k:
        print(f"\nAudit: {k} (score={v.get('score')})")
        items = v.get('details', {}).get('items', [])
        if items:
            for it in items[:5]:
                print("  item:", it)

