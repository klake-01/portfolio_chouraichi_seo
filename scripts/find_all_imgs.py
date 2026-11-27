import re
import glob

files = glob.glob('src/**/*.tsx', recursive=True) + glob.glob('*.html')

for f in files:
    with open(f, 'r', encoding='utf-8') as fp:
        content = fp.read()
    imgs = re.findall(r'<img[^>]*>', content)
    if imgs:
        print(f"\n--- FILE: {f} ---")
        for img in imgs:
            print(" ", img.strip())

