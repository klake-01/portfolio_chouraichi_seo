import json

with open('reports/performance/latest/mobile_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

mt = d['audits']['mainthread-work-breakdown']['details']['items']
print("--- MOBILE MAIN THREAD WORK ---")
for it in mt:
    print(f"  {it.get('groupLabel', it.get('group')):30}: {it.get('duration'):.1f} ms")

lt = d['audits'].get('long-tasks', {})
print("\n--- MOBILE LONG TASKS ---")
for it in lt.get('details', {}).get('items', [])[:10]:
    print(f"  duration: {it.get('duration'):.1f}ms | start: {it.get('startTime'):.1f}ms | url: {it.get('url')}")

boot = d['audits'].get('bootup-time', {})
print("\n--- MOBILE BOOTUP TIME ---")
for it in boot.get('details', {}).get('items', [])[:10]:
    print(f"  {it.get('url')[-50:]:50} | exec: {it.get('scripting',0):.1f}ms | total: {it.get('total',0):.1f}ms")

