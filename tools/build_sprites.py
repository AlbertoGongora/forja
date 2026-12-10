"""Convierte las ilustraciones de /tmp/spr/src en sprites píxel (webp) + manifiesto.
Héroes 64 px (6 variantes de color × 2 sexos), monstruos 40 px, jefes 96 px."""
import re, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = sys.argv[1] if len(sys.argv) > 1 else '/tmp/spr/src'
OUT = os.path.join(ROOT, 'public', 'sprites')
os.makedirs(OUT, exist_ok=True)
code = open(os.path.join(ROOT, 'src', 'sprites.tsx')).read()

def hexrgb(h): h = h.lstrip('#'); return np.array([int(h[i:i+2], 16) for i in (0, 2, 4)], float)
PAL = {n: {k: hexrgb(v) for k, v in re.findall(r"(\w): '(#[0-9a-fA-F]{6})'", body)}
       for n, body in re.findall(r"\n  '?([a-zA-Z0-9_]+)'?: \{( k:[^}]*)\}", code)}
ENTRIES = re.findall(r"'([^']+)': \['([a-z_]+)', '([a-z0-9]+)'\]", code)

# ---------- utilidades de color ----------
def rgb2hsv(rgb):
    r, g, b = [rgb[..., i] / 255 for i in range(3)]
    mx, mn = np.max(rgb / 255, -1), np.min(rgb / 255, -1); d = mx - mn
    h = np.zeros_like(mx)
    m = d > 1e-6
    rr = m & (mx == r); gg = m & (mx == g) & ~rr; bb = m & ~rr & ~gg
    h[rr] = ((g - b)[rr] / d[rr]) % 6; h[gg] = (b - r)[gg] / d[gg] + 2; h[bb] = (r - g)[bb] / d[bb] + 4
    return h / 6, np.where(mx > 0, d / np.maximum(mx, 1e-6), 0), mx
def hdist(a, b): d = np.abs(a - b); return np.minimum(d, 1 - d)
def lum(rgb): return rgb[..., 0] * .299 + rgb[..., 1] * .587 + rgb[..., 2] * .114

def ramp(rgb, mask, stops):
    """Reasigna los píxeles de la máscara a una rampa de colores según su luminosidad relativa."""
    if mask.sum() < 3: return rgb
    L = lum(rgb[mask]); lo, hi = np.percentile(L, 4), np.percentile(L, 97)
    t = np.clip((L - lo) / max(hi - lo, 1), 0, 1)
    xs = np.linspace(0, 1, len(stops)); S = np.array(stops)
    newc = np.stack([np.interp(t, xs, S[:, i]) for i in range(3)], -1)
    out = rgb.copy(); out[mask] = newc; return out

# ---------- recorte y reducción ----------
def load(path, flip=False):
    im = np.array(Image.open(path).convert('RGB')).astype(int)
    bgc = np.median(np.concatenate([im[0], im[-1], im[:, 0], im[:, -1]]), axis=0)
    diff = np.abs(im - bgc).sum(-1); near = diff <= 38
    lab, n = ndimage.label(near)
    border = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    sizes = ndimage.sum(near, lab, range(1, n + 1))
    bgm = np.zeros_like(near)
    for i in range(1, n + 1):
        if i in border or (sizes[i - 1] >= 25 and diff[lab == i].mean() < 22): bgm |= lab == i
    fg = ~bgm
    # quitar motas sueltas (chispas pequeñas separadas)
    lab2, n2 = ndimage.label(fg); s2 = ndimage.sum(fg, lab2, range(1, n2 + 1))
    if n2: keep = np.isin(lab2, [i + 1 for i, s in enumerate(s2) if s >= max(12, s2.max() * 0.004)]); fg &= keep
    ys, xs = np.where(fg); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1
    rgba = np.zeros((y1 - y0, x1 - x0, 4), np.uint8); rgba[..., :3] = im[y0:y1, x0:x1]; rgba[..., 3] = fg[y0:y1, x0:x1] * 255
    img = Image.fromarray(rgba)
    return img.transpose(Image.FLIP_LEFT_RIGHT) if flip else img

def shrink(img, H):
    w = max(1, round(img.width * H / img.height))
    a = np.array(img.resize((w, H), Image.BOX)).astype(float); al = a[..., 3] / 255
    rgb = np.where(al[..., None] > 0, a[..., :3] / np.maximum(al[..., None], 1e-6), 0).clip(0, 255)
    return rgb, al > 0.45

def finish(rgb, alpha, path, colors=32, edge_dark=0.4):
    q = Image.fromarray(np.uint8(rgb.clip(0, 255))).quantize(colors=colors, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    o = np.zeros(alpha.shape + (4,), np.uint8); o[..., :3] = np.array(q); o[..., 3] = alpha * 255
    pad = np.pad(alpha, 1)
    edge = alpha & ~(pad[:-2, 1:-1] & pad[2:, 1:-1] & pad[1:-1, :-2] & pad[1:-1, 2:])
    o[edge, :3] = (o[edge, :3] * edge_dark).astype(np.uint8)
    Image.fromarray(o).save(path, 'WEBP', lossless=True, quality=100, method=6)
    return o.shape[1], o.shape[0]

# ---------- héroes ----------
CLOTH = {'guerrero': 'h1', 'caballero': 'h1', 'maga': 'h2', 'monje': 'h3', 'arquera': 'h3', 'picaro': 'h4'}
def hero_variant(rgb, alpha, cls, sex, v):
    P = PAL[v]; h, s, val = rgb2hsv(rgb); H = rgb.shape[0]; yy = np.arange(H)[:, None] / H
    top = yy < 0.42
    skin = alpha & (h > 0.02) & (h < 0.11) & (s > 0.12) & (s < 0.62) & (val > 0.6)
    if cls == 'maga' and sex == 'm':
        hair = alpha & top & (((h > 0.6) & (h < 0.9) & (s < 0.38)) | (s < 0.12)) & (val > 0.45) & ~skin
    else:
        hair = alpha & top & (h > 0.0) & (h < 0.12) & (s > 0.28) & (val > 0.18) & (val <= 0.62)
    nat = PAL[CLOTH[cls]]['a']; nh, ns, nv = rgb2hsv(nat[None, None, :]); nh = nh[0, 0]
    cloth = alpha & (hdist(h, nh) < 0.075) & (s > 0.3) & (val > 0.15) & ~skin & ~hair
    if cls == 'caballero' or cls == 'guerrero':  # rojo: no tocar la piel rosada
        cloth &= s > 0.45
    if cls == 'arquera':  # verde bosque, más apagado
        cloth = alpha & (hdist(h, nh) < 0.11) & (s > 0.16) & (val > 0.1) & ~skin & ~hair
    out = rgb.copy()
    if v != 'h1' or cls in ('maga', 'monje', 'arquera', 'picaro'):
        out = ramp(out, skin, [P['S'] * 0.8, P['S'], P['s'], np.minimum(P['s'] * 1.08, 255)])
        if v != 'h1' or (cls == 'maga' and sex == 'm'):
            out = ramp(out, hair, [P['H'] * 0.7, P['H'], P['h'], np.minimum(P['h'] * 1.25 + 20, 255)])
        if CLOTH[cls] != v:
            out = ramp(out, cloth, [P['A'] * 0.65, P['A'], P['a'], P['c']])
    if v == 'h1' and cls == 'maga' and sex == 'm': pass
    return out

# ---------- monstruos ----------
TPL = {  # plantilla → (archivo, paleta nativa, girar)
    'slime': ('slime', 'verde', 0), 'bat': ('bat', 'morado', 0), 'rat': ('rat', 'gris', 0), 'imp': ('imp', 'rojo', 0),
    'mushroom': ('mushroom', 'seta', 0), 'snail': ('snail', 'caracol', 0), 'goblin': ('goblin', 'goblin', 0), 'wolf': ('wolf', 'lobo', 0),
    'skeleton': ('skeleton', 'hueso', 1), 'bird': ('bird', 'arpia', 0), 'worm': ('worm', 'rosa', 0), 'spider': ('spider', 'negro', 0),
    'snake': ('snake', 'serpiente', 0), 'chest': ('chest', 'cofre', 0), 'tornado': ('tornado', 'viento', 0), 'knight': ('knight', 'acero', 0),
    'golem': ('golem', 'piedra', 0), 'octopus': ('octopus', 'kraken', 0), 'brute': ('brute', 'troll', 0), 'horned': ('horned', 'minotauro', 0),
    'cyclops': ('cyclops', 'ciclope', 0), 'zombie': ('zombie', 'zombi', 0), 'treant': ('treant', 'arbol', 0), 'mandrake': ('mandrake', 'mandragora', 0),
    'wisp': ('wisp', 'fuegofatuo', 0), 'crab': ('crab', 'cangrejo', 0), 'eye': ('eye', 'ojo', 0), 'ghost': ('ghost', 'espectro', 0),
    'lich': ('lich', 'liche', 0), 'hydra': ('hydra', 'hidra', 0), 'dragon': ('dragon', 'dragonrojo', 0),
}
BOSS_FILE = {  # jefes con ilustración propia
    'Rey Gólem de la Pereza': 'boss_golemrey', 'Behemot del Cansancio': 'boss_behemot', 'Titán del Sofá': 'boss_titan',
    'Leviatán del Mañana': 'boss_leviatan', 'Hidra del Azúcar': 'hydra', 'Liche del Estancamiento': 'lich',
    'Espectro de la Excusa': 'ghost', 'Dragón del Atracón': 'dragon',
}
BOSSES = set(BOSS_FILE) | {'Tiamat del Exceso', 'Minotauro del Laberinto', 'Kraken Abisal', 'Grifo de la Tormenta'}

def recolor_monster(rgb, alpha, native, target):
    if native == target: return rgb
    T = PAL[target]
    h, s, v = rgb2hsv(rgb)
    sat = alpha & (s > 0.22) & (v > 0.12)
    # tono dominante del propio sprite (no el de la paleta antigua)
    if sat.sum() > alpha.sum() * 0.35:
        hist, edges = np.histogram(h[sat], bins=36, range=(0, 1), weights=s[sat])
        k = hist.argmax(); nh = (edges[k] + edges[k + 1]) / 2
        body = alpha & (hdist(h, nh) < 0.1) & (s > 0.12) & (v > 0.08)
    else:
        body = alpha & (s < 0.35) & (v > 0.1)
    return ramp(rgb, body, [T['b'] * 0.55, T['b'], T['a'], T['c']])

def slug(s):
    import unicodedata
    s = unicodedata.normalize('NFD', s.lower()); s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

manifest = {}
def have(name): return os.path.exists(os.path.join(SRC, name + '.png'))

# héroes
for cls in ['guerrero', 'maga', 'monje', 'arquera', 'caballero', 'picaro']:
    for sex in ['h', 'm']:
        if not have(f'{cls}-{sex}'): continue
        rgb, al = shrink(load(os.path.join(SRC, f'{cls}-{sex}.png')), 64)
        for v in ['h1', 'h2', 'h3', 'h4', 'h5', 'h6']:
            f = f'av-{cls}-{v}-{sex}.webp'
            w, H = finish(hero_variant(rgb, al, cls, sex, v), al, os.path.join(OUT, f))
            manifest[f'av-{cls}-{v}-{sex}'] = [f, w, H]
# bestiario
cache = {}
for name, tpl, pal in ENTRIES:
    if name.startswith('av-'): continue
    boss = name in BOSSES
    H = 96 if boss else 40
    src, native, flip = TPL[tpl]
    if boss and name in BOSS_FILE and have(BOSS_FILE[name]): src, native = BOSS_FILE[name], pal
    if not have(src): continue
    key = (src, H, flip)
    if key not in cache: cache[key] = shrink(load(os.path.join(SRC, src + '.png'), bool(flip)), H)
    rgb, al = cache[key]
    f = slug(name) + '.webp'
    # los jefes (96 px) usan 64 colores y un contorno más suave: si no, se pierden detalles finos del borde (coronas, cuernos, capas)
    w, hh = finish(recolor_monster(rgb, al, native, pal), al, os.path.join(OUT, f), 64 if boss else 32, 0.7 if boss else 0.4)
    manifest[name] = [f, w, hh]

json.dump(manifest, open(os.path.join(ROOT, 'src', 'sprite-manifest.json'), 'w'), ensure_ascii=False, indent=0)
print(len(manifest), 'sprites;', sum(os.path.getsize(os.path.join(OUT, v[0])) for v in manifest.values()) // 1024, 'KB')
