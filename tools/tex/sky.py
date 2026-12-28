"""a/clouds.webp from two photographed skies (Poly Haven, CC0): kloofendal_48d_partly_cloudy_puresky for the day, kloppenheim_06_puresky for the evening.
   python3 -I tools/tex/sky.py day.png evening.png out.webp
   Only what the clouds do is kept, the game paints the blue and the colours of the hour itself: red = how bright the cloud is, green = how thick.
   Upper half of the picture: day, lower half: evening. Each covers all round and from the horizon up to EL of the way to the zenith; the photographed sun is turned to where the game has its own."""
import sys, numpy as np
from PIL import Image
from scipy import ndimage as N
Image.MAX_IMAGE_PIXELS = None
W, H, EL = 3072, 352, .45
def ss(a, b, x): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)
def wide(x, pc, size, sg):  # a percentile of the surroundings, all round the horizon, softly
    k = 60; s = np.pad(x[::4, ::8], ((0, 0), (k, k)), 'wrap'); s = N.gaussian_filter(N.percentile_filter(s, pc, size, mode='nearest'), sg, mode='nearest')[:, k:-k]
    return np.asarray(Image.fromarray(s.astype('f4')).resize((W, H), Image.BICUBIC))
def one(f, u, at, lo, hi, cut):
    m = Image.open(f).convert('RGB'); w, h = m.size
    m = np.asarray(m.crop((0, int(h / 2 * (1 - EL)), w, h // 2)).resize((W, H), Image.LANCZOS)).astype(float) / 255
    m = np.roll(m, int((at - u) * W), 1); L = m @ [.3, .59, .11]; r = m[..., 0] / np.maximum(m[..., 2], .05)
    # the free sky around: the bluest tenth of a wide neighbourhood
    b = wide(r, 12, (31, 45), 7)
    a = ss(cut[0], cut[1], (r - b) / np.maximum(1.02 - b, .12))
    if cut[2]:  # evening: dark clouds before a bright sky
        a = np.maximum(a, ss(.05, .20, wide(L, 70, (21, 45), 6) - L))
    l = np.clip((L - lo) / (hi - lo), 0, 1)
    return np.stack([l, a, l], -1)
AZ = float(sys.argv[4]) if len(sys.argv) > 4 else .0945
d = one(sys.argv[1], .594, AZ, .42, .97, (.22, .78, 0)); e = one(sys.argv[2], .606, AZ, .28, .92, (.20, .72, 1))
o = np.concatenate([d, e]); Image.fromarray((o * 255).round().astype('uint8')).save(sys.argv[3], quality=86, method=6)
