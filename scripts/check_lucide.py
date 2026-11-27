import os
import re

for root, _, files in os.walk('src'):
    for f in files:
        if f.endswith('.tsx') or f.endswith('.ts'):
            p = os.path.join(root, f)
            with open(p, encoding='utf-8') as file:
                content = file.read()
            m = re.findall(r'import\s+\{([^}]+)\}\s+from\s+[\'\"]lucide-react[\'\"]', content)
            if m:
                print(f"{p}:")
                for imp in m:
                    icons = [i.strip() for i in imp.split(',') if i.strip()]
                    print("   Icons:", icons)

