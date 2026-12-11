"""Build a schema-2 character pack (parts/*.png + rig.json) from Gemini / Nano Banana 3 layer sheets.

Usage:  python scripts/rig_from_sheets.py <work_dir> <pack_id> [--female] [--hair-from-master]
Needs:  Pillow, numpy.

<work_dir> holds master.png (864x1152) and raw/*.jpg sheets on a #00FF00 background:
  back_hair, body, arms, face_clean, features, expr_happy, expr_star   (required)
  bangs, sides                                                         (optional)
--hair-from-master cuts bangs and side locks out of the master by hair colour instead
(for characters whose bangs sheet the generator refused).
"""
import json, os, sys
import numpy as np
from PIL import Image

W, H = 864, 1152
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))


# ---------- io / keying ----------
def key_green(rgb):
    """Chroma-key #00FF00 to RGBA (float32 0..255). Soft edge + despill."""
    a = rgb.astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    greenness = g - np.maximum(r, b)
    alpha = np.clip((75 - greenness) / 45, 0, 1) * 255
    g2 = np.where(greenness > 0, np.minimum(g, np.maximum(r, b) + 8), g)
    out = np.dstack([r, g2, b, alpha])
    out[alpha < 20] = 0
    return out


def load_rgb(path):
    return np.asarray(Image.open(path).convert('RGB').resize((W, H), Image.LANCZOS))


def load_sheet(work, name):
    p = os.path.join(work, 'raw', f'{name}.jpg')
    return key_green(load_rgb(p)) if os.path.exists(p) else None


def empty():
    return np.zeros((H, W, 4), np.float32)


def lum(img):
    return 0.299 * img[..., 0] + 0.587 * img[..., 1] + 0.114 * img[..., 2]


def sat(img):
    return img[..., :3].max(-1) - img[..., :3].min(-1)


def bbox(mask):
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return None
    return int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())


def masked(img, mask):
    out = img.copy()
    out[~mask] = 0
    return out


def match_colors(layer, ref_rgb, layer_mask, ref_mask):
    """Per-channel mean/std transfer so a regenerated layer matches the master's colours."""
    if layer_mask.sum() < 200 or ref_mask.sum() < 200:
        return layer
    out = layer.copy()
    for c in range(3):
        src = layer[..., c][layer_mask]
        dst = ref_rgb[..., c][ref_mask].astype(np.float32)
        s_sd = max(src.std(), 1.0)
        out[..., c] = np.clip((layer[..., c] - src.mean()) / s_sd * dst.std() + dst.mean(), 0, 255)
    out[layer[..., 3] == 0] = 0
    return out


def row_clusters(mask, min_gap=4):
    """Split a mask into vertical bands of rows separated by >= min_gap empty rows."""
    rows = np.where(mask.any(1))[0]
    if len(rows) == 0:
        return []
    groups, start, prev = [], rows[0], rows[0]
    for r in rows[1:]:
        if r - prev > min_gap:
            groups.append((start, prev))
            start = r
        prev = r
    groups.append((start, prev))
    out = []
    for y0, y1 in groups:
        m = np.zeros_like(mask)
        m[y0:y1 + 1] = mask[y0:y1 + 1]
        out.append(m)
    return out


# ---------- face analysis ----------
def eye_boxes(feat, mid):
    """Eye box per side from the white sclera pixels of the features sheet."""
    a = feat[..., 3] > 200
    white = a & (lum(feat) > 205) & (sat(feat) < 40)
    boxes = {}
    for side, xs in (('R', slice(0, mid)), ('L', slice(mid, W))):
        m = np.zeros_like(white)
        m[:, xs] = white[:, xs]
        # largest horizontal band of white = the eye (highlights sit inside it anyway)
        bands = row_clusters(m, 6)
        if not bands:
            raise SystemExit(f'no sclera found for eye {side}')
        band = max(bands, key=lambda b: b.sum())
        x0, y0, x1, y1 = bbox(band)
        # top = top of the ink band that touches the sclera (lashes), so a brow sitting close above stays out
        ink = np.zeros_like(white)
        ink[max(0, y0 - 30):y1 + 1, x0 - 10:x1 + 11] = feat[max(0, y0 - 30):y1 + 1, x0 - 10:x1 + 11, 3] > 60
        top = y0 - 14
        for c in row_clusters(ink, 1):
            cb = bbox(c)
            if cb[1] <= y0 + 2 and cb[3] >= y0 - 2:
                top = max(top, cb[1] - 2)
        boxes[side] = (x0 - 10, top, x1 + 10, y1 + 9)
    return boxes


def split_eye(feat, box):
    x0, y0, x1, y1 = box
    region = np.zeros((H, W), bool)
    region[y0:y1 + 1, x0:x1 + 1] = True
    a = (feat[..., 3] > 40) & region
    L, S = lum(feat), sat(feat)
    colored = a & (S > 40) & (L > 45) & (L < 235)
    ys, xs = np.where(colored)
    if len(xs) < 20:
        raise SystemExit('iris not found')
    cx, cy = float(np.median(xs)), float(np.median(ys))
    rx = max(8.0, (np.percentile(xs, 97) - np.percentile(xs, 3)) / 2)
    ry = max(8.0, (np.percentile(ys, 97) - np.percentile(ys, 3)) / 2)
    yy, xx = np.mgrid[0:H, 0:W]
    d = np.hypot((xx - cx) / rx, (yy - cy) / ry)

    lash = a & (L < 105) & ((d > 1.0) | (yy < cy - ry * 0.85))
    upper = lash & (yy < cy + ry * 0.45)
    lower = lash & ~upper
    in_iris = a & (d <= 1.06) & ~lash
    hl = in_iris & (L > 222) & (S < 45)

    iris = masked(feat, in_iris)
    if hl.any():  # paint the iris colour under the highlight so it can move on its own
        base = feat[in_iris & ~hl][:, :3].mean(0)
        iris[hl, :3] = base
    # sclera: fill every column between the top-most and bottom-most non-lash pixel
    sclera = empty()
    interior = a & ~lash
    for x in range(x0, x1 + 1):
        col = np.where(interior[:, x])[0]
        if len(col) < 2:
            continue
        t, b = col.min(), col.max()
        for y in range(t, b + 1):
            shade = max(0.0, 1 - (y - t) / max(1, (b - t) * 0.4))
            sclera[y, x] = (252 - shade * 30, 253 - shade * 22, 255 - shade * 8, 255)
    return {
        'sclera': sclera, 'iris': iris, 'highlight_main': masked(feat, hl),
        'lashes_upper': masked(feat, upper), 'lashes_lower': masked(feat, lower),
        'center': (round(cx, 1), round(cy, 1)), 'radius': (rx, ry),
    }


def lower_face(sheet, eye_bottom, mid, face_box):
    """Clusters below the eyes inside the face, top to bottom (nose, mouth)."""
    m = (sheet[..., 3] > 60)
    m[:eye_bottom + 4] = False
    m[:, :face_box[0]] = False
    m[:, face_box[2]:] = False
    m[face_box[3]:] = False
    return [c for c in row_clusters(m, 3) if c.sum() > 6]


def master_mouth(master_rgb, face_box, eye_bottom, mid):
    """Fallback: lineart below the eyes cut from the master (dark strokes on skin)."""
    L = lum(master_rgb.astype(np.float32))
    x0, x1 = mid - 45, mid + 45
    y0, y1 = eye_bottom + 12, face_box[3] - 12
    skin = np.median(L[y0:y1, x0:x1])
    out = empty()
    dark = np.zeros((H, W), bool)
    keyed = key_green(master_rgb)[..., 3] > 230  # never pick the green background beside the jaw
    dark[y0:y1, x0:x1] = (L[y0:y1, x0:x1] < skin - 28) & keyed[y0:y1, x0:x1]
    out[dark, :3] = master_rgb[dark]
    out[dark, 3] = np.clip((skin - L[dark] - 20) * 6, 0, 255)
    return [c for c in row_clusters(dark, 3) if c.sum() > 6], out


def split_open_mouth(mouth):
    a = mouth[..., 3] > 40
    L, S = lum(mouth), sat(mouth)
    outline = a & (L < 110)
    teeth = a & ~outline & (L > 200) & (S < 50)
    ys = np.where(a)[0]
    cy = ys.mean() if len(ys) else 0
    tongue = a & ~outline & ~teeth & (mouth[..., 0] > 150) & (mouth[..., 0] - mouth[..., 1] > 35) & (np.mgrid[0:H, 0:W][0] >= cy)
    cavity = masked(mouth, a)
    cavity[outline, :3] = (135, 52, 66)
    cavity[teeth | tongue, :3] = (148, 56, 72)
    return {'cavity': cavity, 'teeth': masked(mouth, teeth), 'tongue': masked(mouth, tongue), 'lip_open': masked(mouth, outline)}


def grow(cluster, sheet, pad=4):
    """Cluster box grown by pad px, keeping the soft anti-aliased edge pixels of the stroke."""
    x0, y0, x1, y1 = bbox(cluster)
    m = np.zeros_like(cluster)
    m[max(0, y0 - pad):y1 + pad + 1, max(0, x0 - pad):x1 + pad + 1] = True
    return m & (sheet[..., 3] > 8)


def shift(img, dx, dy):
    return np.roll(np.roll(img, int(round(dy)), 0), int(round(dx)), 1)


def center_of(img):
    b = bbox(img[..., 3] > 60)
    return ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2) if b else None


# ---------- main ----------
def main():
    work, pack_id = sys.argv[1], sys.argv[2]
    female = '--female' in sys.argv
    hair_from_master = '--hair-from-master' in sys.argv
    out_dir = os.path.join(REPO, 'public', 'characters', pack_id)
    parts_dir = os.path.join(out_dir, 'parts')
    os.makedirs(parts_dir, exist_ok=True)
    for f in os.listdir(parts_dir):
        os.remove(os.path.join(parts_dir, f))

    master_rgb = load_rgb(os.path.join(work, 'master.png'))
    master = key_green(master_rgb)
    mid = int(round(np.mean([bbox(master[..., 3] > 128)[i] for i in (0, 2)])))

    sheets = {n: load_sheet(work, n) for n in
              ['back_hair', 'body', 'arms', 'face_clean', 'features', 'expr_happy', 'expr_star', 'bangs', 'sides']}
    for need in ['back_hair', 'body', 'arms', 'face_clean', 'features', 'expr_happy', 'expr_star']:
        if sheets[need] is None:
            raise SystemExit(f'missing raw/{need}.jpg')

    face = sheets['face_clean']
    face_box = bbox(face[..., 3] > 128)
    chin = face_box[3]
    feat = sheets['features']
    boxes = eye_boxes(feat, mid)
    eyes = {s: split_eye(feat, boxes[s]) for s in 'RL'}
    eye_y = (eyes['R']['center'][1] + eyes['L']['center'][1]) / 2
    eye_bottom = max(boxes['R'][3], boxes['L'][3])
    layers = {}

    # hair
    if hair_from_master:
        hsv = np.asarray(Image.fromarray(master_rgb).convert('HSV')).astype(np.float32)
        hair_hue = np.median(hsv[..., 0][sheets['back_hair'][..., 3] > 200])
        hair = (master[..., 3] > 128) & (np.abs(hsv[..., 0] - hair_hue) < 18) & (hsv[..., 1] > 40)
        # keep small bright accessories (hair pins) that touch the hair mask
        near = np.zeros_like(hair)
        for dy in range(-6, 7, 3):
            for dx in range(-6, 7, 3):
                near |= np.roll(np.roll(hair, dy, 0), dx, 1)
        pin = near & (master[..., 3] > 128) & (lum(master) > 200) & (np.mgrid[0:H, 0:W][0] < eye_y - 20)
        cut = int(eye_y + 6)
        top = (hair | pin).copy(); top[cut:] = False
        low = hair.copy(); low[:cut] = False
        low[:, face_box[0] + 18:face_box[2] - 18] = False  # side locks only, not the chin area
        bangs, sides = masked(master, top), masked(master, low)
    else:
        bangs = sheets['bangs']
        sides = sheets['sides']
        own = (master[..., 3] > 200)
        bangs = match_colors(bangs, master_rgb, bangs[..., 3] > 200, own & (bangs[..., 3] > 200))
        if sides is not None:
            sides = match_colors(sides, master_rgb, sides[..., 3] > 200, own & (sides[..., 3] > 200))
    hair_ref = bangs[..., 3] > 200
    back = match_colors(sheets['back_hair'], master_rgb, sheets['back_hair'][..., 3] > 200, hair_ref & (master[..., 3] > 200))
    layers['back_hair'] = back
    layers['hair_bangs'] = bangs
    if sides is not None and (sides[..., 3] > 128).sum() > 300:
        xs = np.mgrid[0:H, 0:W][1]
        layers['hair_side_R'] = masked(sides, xs < mid)
        layers['hair_side_L'] = masked(sides, xs >= mid)

    # body / arms / face
    xs = np.mgrid[0:H, 0:W][1]
    layers['arm_R'] = masked(sheets['arms'], xs < mid)
    layers['arm_L'] = masked(sheets['arms'], xs >= mid)
    layers['body_inner'] = sheets['body']
    layers['face_base'] = face
    ns = empty()
    yy, xx = np.mgrid[0:H, 0:W]
    rx, ry = (face_box[2] - face_box[0]) * 0.28, 16
    d = np.hypot((xx - mid) / rx, (yy - (chin + 6)) / ry)
    body = sheets['body']
    skin = (body[..., 3] > 120) & (body[..., 0] > 170) & (body[..., 0] > body[..., 2] + 10)
    m = (d < 1) & skin
    ns[m, :3] = (115, 82, 118)
    ns[m, 3] = (1 - d[m]) ** 1.55 * 118
    layers['neck_shadow'] = ns

    # eyes
    for s in 'RL':
        e = eyes[s]
        for k in ('sclera', 'iris', 'highlight_main', 'lashes_upper', 'lashes_lower'):
            layers[f'eye_{s}_{k}'] = e[k]
        x0, y0, x1, y1 = boxes[s]
        reg = np.zeros((H, W), bool)
        reg[y0 - 8:y1 + 7, x0:x1 + 1] = True
        layers[f'eye_{s}_closed'] = masked(sheets['expr_happy'], reg & (sheets['expr_happy'][..., 3] > 40))
        cx, cy = e['center']; erx, ery = e['radius']
        dd = np.hypot((xx - cx) / erx, (yy - cy) / ery)
        star = sheets['expr_star']
        layers[f'eye_{s}_starry'] = masked(star, (dd < 1.0) & (star[..., 3] > 60) & (lum(star) > 190))
        brow_reg = np.zeros((H, W), bool)
        brow_reg[max(0, y0 - 60):y0 - 2, x0 - 15:x1 + 16] = True
        layers[f'brow_{s}'] = masked(feat, brow_reg & (feat[..., 3] > 40))

    # nose + mouths
    clusters = lower_face(feat, eye_bottom, mid, face_box)
    mouth_src = feat
    lb_ = bbox(clusters[-1]) if clusters else None
    if lb_ is None or lb_[2] - lb_[0] < 14 or lb_[3] - lb_[1] < 3:  # missing or hairline-thin smile
        clusters, mouth_src = master_mouth(master_rgb, face_box, eye_bottom, mid)
    mouth_closed = masked(mouth_src, grow(clusters[-1], mouth_src)) if clusters else empty()
    layers['mouth_closed'] = mouth_closed
    if len(clusters) >= 2:
        layers['nose'] = masked(mouth_src, grow(clusters[-2], mouth_src, 2))
    mc = center_of(mouth_closed) or (mid, chin - 40)

    def mouth_from(sheet):
        cl = lower_face(sheet, eye_bottom, mid, face_box)
        if not cl:
            return empty()
        m = masked(sheet, grow(cl[-1], sheet))
        c = center_of(m)
        return shift(m, mc[0] - c[0], 0)  # align horizontally with the neutral mouth

    om = split_open_mouth(mouth_from(sheets['expr_happy']))
    for k, v in om.items():
        layers[f'mouth_{k}'] = v
    layers['mouth_pout'] = mouth_from(sheets['expr_star'])

    # ---------- save ----------
    head_pivot = [mid, chin - 5]
    neck_pivot = [mid, chin + 21]

    def save(pid, pad=8):
        img = layers[pid]
        b = bbox(img[..., 3] > 6)
        if b is None:
            return None
        x0, y0 = max(0, b[0] - pad), max(0, b[1] - pad)
        x1, y1 = min(W - 1, b[2] + pad), min(H - 1, b[3] + pad)
        crop = np.clip(img[y0:y1 + 1, x0:x1 + 1], 0, 255).astype(np.uint8)
        Image.fromarray(crop, 'RGBA').save(os.path.join(parts_dir, f'{pid}.png'), optimize=True)
        return {'x': x0, 'y': y0, 'w': x1 - x0 + 1, 'h': y1 - y0 + 1}

    def bounds_center(pid):
        b = bbox(layers[pid][..., 3] > 60)
        return [round((b[0] + b[2]) / 2, 1), round((b[1] + b[3]) / 2, 1)]

    spec = []  # (id, name, nameZh, group, pivot, cols, rows, clipBy)
    ab = bbox(layers['arm_R'][..., 3] > 60); lb = bbox(layers['arm_L'][..., 3] > 60)
    bb = bbox(layers['hair_bangs'][..., 3] > 60)
    spec += [
        ('back_hair', 'Back Hair', '后发', 'hair', [mid, round(eye_y + 14)], 16, 14, None),
        ('arm_R', 'Right Arm & Sleeve', '右臂', 'body', [ab[2] - 30, ab[1] + 45], 10, 14, None),
        ('arm_L', 'Left Arm & Sleeve', '左臂', 'body', [lb[0] + 30, lb[1] + 45], 10, 14, None),
        ('body_inner', 'Body', '躯干', 'body', neck_pivot, 16, 36, None),
        ('neck_shadow', 'Chin Shadow', '下颌颈影', 'body', [mid, chin + 6], 6, 4, 'body_inner'),
        ('face_base', 'Face', '脸部底模', 'head', head_pivot, 14, 14, None),
    ]
    if 'nose' in layers:
        spec.append(('nose', 'Nose', '鼻尖', 'face', bounds_center('nose'), 2, 2, None))
    for s, side in (('R', 'Right'), ('L', 'Left')):
        c = list(eyes[s]['center'])
        clip = f'eye_{s}_sclera'
        spec += [
            (f'eye_{s}_sclera', f'{side} Sclera (Mask)', '眼白（蒙版）', 'face', c, 8, 4, None),
            (f'eye_{s}_iris', f'{side} Iris', '虹膜', 'face', c, 6, 6, clip),
            (f'eye_{s}_highlight_main', f'{side} Highlight', '主高光', 'face', c, 4, 4, clip),
            (f'eye_{s}_starry', f'{side} Starry Eye', '星星眼', 'face', c, 4, 4, clip),
            (f'eye_{s}_lashes_lower', f'{side} Lower Lash', '下睫毛', 'face', c, 6, 2, None),
            (f'eye_{s}_lashes_upper', f'{side} Upper Lash', '上睫毛', 'face', c, 8, 4, None),
            (f'eye_{s}_closed', f'{side} Closed Smile', '微笑闭眼', 'face', c, 8, 4, None),
        ]
    mcp = [round(mc[0], 1), round(mc[1], 1)]
    spec += [
        ('mouth_cavity', 'Mouth Cavity (Mask)', '口腔（蒙版）', 'face', mcp, 8, 6, None),
        ('mouth_tongue', 'Tongue', '舌头', 'face', mcp, 6, 4, 'mouth_cavity'),
        ('mouth_teeth', 'Upper Teeth', '上牙', 'face', mcp, 6, 2, 'mouth_cavity'),
        ('mouth_lip_open', 'Open Lips', '张口唇线', 'face', mcp, 8, 6, None),
        ('mouth_pout', 'Pout O/U', '嘟嘴', 'face', mcp, 6, 6, None),
        ('mouth_closed', 'Closed Lips', '闭口唇线', 'face', mcp, 8, 4, None),
        ('brow_R', 'Right Eyebrow', '右眉', 'face', None, 8, 2, None),
        ('brow_L', 'Left Eyebrow', '左眉', 'face', None, 8, 2, None),
    ]
    for s, side in (('R', 'Right'), ('L', 'Left')):
        pid = f'hair_side_{s}'
        if pid in layers:
            sb = bbox(layers[pid][..., 3] > 60)
            spec.append((pid, f'{side} Side Hair', '侧发', 'hair', [round((sb[0] + sb[2]) / 2), sb[1]], 10, 14, None))
    spec.append(('hair_bangs', 'Bangs & Crown', '刘海与发冠', 'hair', [mid, round(bb[1] + (bb[3] - bb[1]) * 0.25)], 14, 12, None))

    parts = []
    for z, (pid, name, name_zh, group, pivot, cols, rows, clip) in enumerate(spec):
        bnd = save(pid)
        if bnd is None:
            print('skip empty', pid)
            continue
        if pivot is None:
            pivot = bounds_center(pid)
        p = {'id': pid, 'name': name, 'nameZh': name_zh, 'group': group, 'zIndex': z,
             'pivot': [float(pivot[0]), float(pivot[1])], 'meshCols': cols, 'meshRows': rows,
             'src': f'./characters/{pack_id}/parts/{pid}.png', 'bounds': bnd, 'visible': True, 'opacity': 1}
        if clip:
            p['clipBy'] = clip
        parts.append(p)
    for i, p in enumerate(parts):
        p['zIndex'] = i

    chest_y = round(chin + 1.78 * (chin - eye_y))
    rig = {
        'schema': 2, 'modelName': pack_id, 'version': '1.0.0-gemini-nb3',
        'canvasWidth': W, 'canvasHeight': H,
        'headPivot': head_pivot, 'neckPivot': neck_pivot,
        'eyeLCenter': list(eyes['L']['center']), 'eyeRCenter': list(eyes['R']['center']),
        'mouthCenter': mcp,
        'bust': {'left': [mid + 49, chest_y], 'right': [mid - 49, chest_y], 'radius': [52, 58], 'amount': 0.6} if female else False,
        'parts': parts,
    }
    with open(os.path.join(out_dir, 'rig.json'), 'w', encoding='utf-8') as f:
        json.dump(rig, f, ensure_ascii=False, indent=2)

    # avatar + neutral composite for visual QA
    side = int((face_box[2] - face_box[0]) * 1.5)
    cx, cy = mid, (face_box[1] + chin) // 2
    av = Image.fromarray(master.astype(np.uint8), 'RGBA').crop((cx - side // 2, cy - side // 2, cx + side // 2, cy + side // 2))
    av.resize((256, 256), Image.LANCZOS).save(os.path.join(out_dir, 'avatar.png'))
    comp = Image.new('RGBA', (W, H), (235, 235, 240, 255))
    hidden = {'eye_R_closed', 'eye_L_closed', 'eye_R_starry', 'eye_L_starry', 'mouth_cavity', 'mouth_tongue',
              'mouth_teeth', 'mouth_lip_open', 'mouth_pout'}
    for p in parts:
        if p['id'] in hidden:
            continue
        im = Image.open(os.path.join(parts_dir, p['id'] + '.png'))
        comp.alpha_composite(im, (p['bounds']['x'], p['bounds']['y']))
    comp.convert('RGB').save(os.path.join(work, '_composite.png'))
    print(f'{pack_id}: {len(parts)} parts, mid={mid}, chin={chin}, eyeY={eye_y:.0f}, mouth={mcp}')


if __name__ == '__main__':
    main()
