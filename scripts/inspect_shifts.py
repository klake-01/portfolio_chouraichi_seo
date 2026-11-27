import json

with open(r'C:\Users\HP\Downloads\desktop perfprmance.json', 'r', encoding='utf-8') as f:
    desk = json.load(f)

shifts = desk['audits']['layout-shifts']['details']['items']
print("ALL LAYOUT SHIFTS IN DESKTOP:")
for s in shifts:
    print(json.dumps(s, indent=2))

