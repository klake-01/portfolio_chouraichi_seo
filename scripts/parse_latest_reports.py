import json
import os

files = [
    r'C:\Users\HP\Downloads\mobile performance.json',
    r'C:\Users\HP\Downloads\desktop perfprmance.json'
]

for path in files:
    print('=' * 60)
    print('FILE:', path)
    if not os.path.exists(path):
        print('FILE NOT FOUND!')
        continue
    with open(path, 'r', encoding='utf-8') as f:
        data = json.load(f)
    print('Fetch Time:', data.get('fetchTime'))
    print('Requested URL:', data.get('requestedUrl'))
    print('Final URL:', data.get('finalDisplayedUrl'))
    print('Lighthouse Version:', data.get('lighthouseVersion'))
    print('Config Settings Form Factor:', data.get('configSettings', {}).get('formFactor'))
    print('Config Settings Throttling Method:', data.get('configSettings', {}).get('throttlingMethod'))
    print('Benchmark Index:', data.get('environment', {}).get('benchmarkIndex'))
    
    print('\n--- CATEGORIES ---')
    for cat_id, cat in data.get('categories', {}).items():
        print(f"Category {cat_id}: {cat.get('score', 0) * 100:.0f}")
    
    print('\n--- CORE METRICS ---')
    audits = data.get('audits', {})
    for metric in ['first-contentful-paint', 'largest-contentful-paint', 'total-blocking-time', 'cumulative-layout-shift', 'speed-index', 'interactive']:
        m = audits.get(metric, {})
        print(f"{metric:25}: score={m.get('score')} | display={m.get('displayValue')} | numeric={m.get('numericValue')}")

    print('\n--- DIAGNOSTICS & OPPORTUNITIES ---')
    diag_keys = [
        'mainthread-work-breakdown',
        'bootup-time',
        'network-requests',
        'total-byte-weight',
        'render-blocking-resources',
        'unused-javascript',
        'duplicated-javascript',
        'dom-size',
        'critical-request-chains',
        'user-timings',
        'largest-contentful-paint-element',
        'layout-shifts'
    ]
    for k in diag_keys:
        if k in audits:
            a = audits[k]
            print(f"{k:32}: score={a.get('score')} | display={a.get('displayValue')}")

