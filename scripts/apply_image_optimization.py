import os
import shutil
from PIL import Image

targets = [
    ('silver-laptop-showing-search-console-dashboard.webp', 1024, 85),
    ('silver-laptop-showing-search-console-dashboard-m.webp', 640, 85),
    ('layered-mint-green-organic-blobs.webp', 1024, 85),
    ('layered-mint-green-organic-blobs-m.webp', 640, 85),
    ('own_image_profial.webp', 1024, 85),
    ('own_image_profial-m.webp', 640, 85)
]

backup_dir = 'public/.image_backups'
os.makedirs(backup_dir, exist_ok=True)

for fname, max_w, quality in targets:
    src = os.path.join('public', fname)
    backup_file = os.path.join(backup_dir, fname)
    if not os.path.exists(backup_file):
        shutil.copy2(src, backup_file)
        print(f"Backed up {fname}")
    
    with Image.open(backup_file) as img:
        target = img.copy()
        if max_w and img.size[0] > max_w:
            ratio = max_w / img.size[0]
            new_size = (int(max_w), int(img.size[1] * ratio))
            target = target.resize(new_size, Image.Resampling.LANCZOS)
        
        target.save(src, 'WEBP', quality=quality, method=6)
        print(f"Optimized {fname}: {os.path.getsize(src)/1024:.1f} KB (dims {target.size})")

print("All images optimized successfully.")

