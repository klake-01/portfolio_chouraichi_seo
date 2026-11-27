import os
from PIL import Image

pub = 'public'
for f in os.listdir(pub):
    if f.lower().endswith(('.webp', '.png', '.jpg', '.jpeg', '.svg')):
        fp = os.path.join(pub, f)
        try:
            with Image.open(fp) as img:
                print(f"{f:55}: size={img.size} format={img.format} bytes={os.path.getsize(fp)/1024:.1f} KB")
        except Exception as e:
            print(f"{f:55}: {e}")

