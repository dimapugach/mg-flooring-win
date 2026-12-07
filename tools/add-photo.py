"""Add a photo:  python3 tools/add-photo.py photo.jpg my-new-floor-photo   (needs: pip install pillow)
Then use the name 'my-new-floor-photo' in src/content.ts and rebuild."""
import json, sys, re
from PIL import Image, ImageOps
src, slug = sys.argv[1], sys.argv[2]
if not re.fullmatch(r'[a-z0-9-]+', slug): sys.exit('Use lowercase letters, numbers and dashes for the name.')
im = ImageOps.exif_transpose(Image.open(src)).convert('RGB')   # re-saving also drops GPS data
w, h = im.size; sizes = []
for t in (480, 960, 1600):
    tw = min(t, w)
    if tw in sizes: continue
    im.resize((tw, round(h * tw / w)), Image.LANCZOS).save(f'public/img/{slug}-{tw}.webp', 'WEBP', quality=80); sizes.append(tw)
meta = json.load(open('src/images.json'))
meta[slug] = {'w': w, 'h': h, 'sizes': sizes}
json.dump(meta, open('src/images.json', 'w'), indent=1)
print('Added', slug)
