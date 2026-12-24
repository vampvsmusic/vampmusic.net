"""Draws the edge of the speech boxes: python3 tools/bub.py. art/bub.png is cut in 9 pieces of 9px, art/bub-tip.png is the point."""
from PIL import Image
K, W, S = (10, 10, 12, 255), (255, 255, 255, 255), (216, 205, 212, 255)
A = ["..kkkkk..", ".kwwwwwk.", "kwwwwwwwk", "kwwwwwwwk", "kwwwwwwwk", "kwwwwwwwk", "kwwwwwwwk", ".ksssssk.", "..kkkkk.."]
T = ["kwwk", ".kwk", "..kk"]
def make(rows, name):
    im = Image.new("RGBA", (len(rows[0]), len(rows)))
    for y, r in enumerate(rows):
        for x, c in enumerate(r):
            if c != ".": im.putpixel((x, y), {"k": K, "w": W, "s": S}[c])
    im.resize((im.width * 3, im.height * 3), 0).save("art/" + name)
make(A, "bub.png")
make(T, "bub-tip.png")
