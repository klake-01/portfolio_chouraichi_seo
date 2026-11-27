import json

with open('reports/performance/latest/mobile_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

audits = d['audits']

print("--- MAIN THREAD BREAKDOWN ---")
mt = audits.get('mainthread-work-breakdown', {})
for it in mt.get('details', {}).get('items', []):
    print(f"  {it.get('groupLabel', it.get('group')):30}: {it.get('duration', 0):.1f} ms")

print("\n--- TOP SCRIPTS BY EXECUTION TIME ---")
boot = audits.get('bootup-time', {})
for it in boot.get('details', {}).get('items', []):
    print(f"  {it.get('url')[-60:]:60} | exec: {it.get('scripting',0):.1f}ms | parse: {it.get('scriptParseCompile',0):.1f}ms | total: {it.get('total',0):.1f}ms")

print("\n--- LONG TASKS ---")
lt = audits.get('long-tasks', {})
for it in lt.get('details', {}).get('items', []):
    print(f"  duration: {it.get('duration'):.1f}ms | start: {it.get('startTime'):.1f}ms | url: {it.get('url', '')[-60:]}")

