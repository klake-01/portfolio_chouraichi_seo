import os
from PIL import Image

def test_compress(filename, max_width=None, quality=82):
    src = os.path.join('public', filename)
    if not os.path.exists(src):
        print(f"File {src} not found")
        return
    with Image.open(src) as img:
        orig_size = os.path.getsize(src) / 1024
        orig_dims = img.size
        
        target = img.copy()
        if max_width and img.size[0] > max_width:
            ratio = max_width / img.size[0]
            new_size = (int(max_width), int(img.size[1] * ratio))
            target = target.resize(new_size, Image.Resampling.LANCZOS)
        
        out_name = f"public/test_{filename}"
        target.save(out_name, 'WEBP', quality=quality, method=6)
        new_size_kb = os.path.getsize(out_name) / 1024
        print(f"{filename:50}: {orig_dims} ({orig_size:.1f} KB) -> {target.size} ({new_size_kb:.1f} KB) | saved {orig_size - new_size_kb:.1f} KB ({(1 - new_size_kb/orig_size)*100:.1f}%)")
        os.remove(out_name)

test_compress('silver-laptop-showing-search-console-dashboard.webp', max_width=1024, quality=85)
test_compress('silver-laptop-showing-search-console-dashboard-m.webp', max_width=640, quality=85)
test_compress('layered-mint-green-organic-blobs.webp', max_width=1024, quality=85)
test_compress('layered-mint-green-organic-blobs-m.webp', max_width=640, quality=85)
test_compress('own_image_profial.webp', max_width=1024, quality=85)
test_compress('own_image_profial-m.webp', max_width=640, quality=85)

