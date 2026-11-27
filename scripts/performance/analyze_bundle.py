import os
import gzip

dist_dir = 'dist'
if not os.path.exists(dist_dir):
    print("dist directory not found. Run 'npm run build' first.")
    exit(1)

total_uncompressed = 0
total_gzip = 0

print(f"{'FILE':<50} | {'RAW SIZE':<12} | {'GZIP SIZE':<12}")
print("-" * 80)

for root, _, files in os.walk(dist_dir):
    for f in sorted(files):
        if f.endswith(('.js', '.css', '.html')):
            fp = os.path.join(root, f)
            rel = os.path.relpath(fp, dist_dir)
            raw = os.path.getsize(fp)
            with open(fp, 'rb') as orig:
                gz = len(gzip.compress(orig.read()))
            total_uncompressed += raw
            total_gzip += gz
            print(f"{rel:<50} | {raw/1024:>9.2f} KB | {gz/1024:>9.2f} KB")

print("-" * 80)
print(f"{'TOTAL INITIAL BUNDLE':<50} | {total_uncompressed/1024:>9.2f} KB | {total_gzip/1024:>9.2f} KB")

