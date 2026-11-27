import json

with open('reports/performance/latest/desktop_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

auds = d['audits']
lt = auds.get('long-tasks', {})
print("--- DESKTOP LONG TASKS ---")
for it in lt.get('details', {}).get('items', []):
    print(f"  duration: {it.get('duration'):.1f}ms | start: {it.get('startTime'):.1f}ms | url: {it.get('url')}")

boot = auds.get('bootup-time', {})
print("\n--- BOOTUP TIME ---")
for it in boot.get('details', {}).get('items', []):
    print(f"  {it.get('url')[-50:]:50} | exec: {it.get('scripting',0):.1f}ms | total: {it.get('total',0):.1f}ms")

