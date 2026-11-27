import json

with open('reports/performance/latest/mobile_performance_latest.json', 'r', encoding='utf-8') as f:
    d = json.load(f)

print("--- ALL LONG TASKS ON MOBILE ---")
for it in d['audits']['long-tasks']['details']['items']:
    print(f"  duration: {it['duration']:6.1f}ms | start: {it['startTime']:6.1f}ms | url: {it.get('url', '')}")

