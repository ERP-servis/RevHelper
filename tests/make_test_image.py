# Vytvoří /tmp/big.jpg (3000x2000) pro test nahrávání fotek.
from PIL import Image
im = Image.new('RGB', (3000, 2000)); px = im.load()
for x in range(3000):
    for y in range(2000):
        px[x, y] = (x * 255 // 3000, y * 255 // 2000, (x + y) % 256)
im.save('/tmp/big.jpg', quality=90)
