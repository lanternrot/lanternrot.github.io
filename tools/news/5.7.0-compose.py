#!/usr/bin/env python3
"""Composed art for the Dorf 5.7.0 news post (Fellgarth, with 5.6.1's new Shasha).

Patrick's rule (2026-11-16): art composed, never clean. Every picture here is baked into a composition: the paintings
overlap each other or a painted ground, cut by the frame, under a vignette; the idle loops stand on a baked backdrop.

Run AFTER tools/news_art.py (which wipes the version folder):
    python3 compose.py --spec ~/code/lanternrot-site/tools/news/5.7.0.json [--preview]

It reads every source from the spec's `release` commit in ~/code/dorf (git show, never the working tree), checks each
one is in the spec (so news_art.py has vetted that it shipped in the release), writes the composed webp files into
assets/img/news/<version>/, removes every other file news_art.py left there (the clean intermediates), and rewrites
that folder's entries in _data/news_art.json.
"""
import argparse
import io
import json
import subprocess
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter

DORF = Path.home() / "code/dorf"
SITE = Path.home() / "code/lanternrot-site"
RNG = np.random.default_rng(1219)  # fixed, so a rerun at release time makes identical files


def read(spec, src):
    if src not in {a["src"] for a in spec["art"]}:
        raise SystemExit(f"compose: {src} is not in the spec, so news_art.py hasn't checked it shipped")
    data = subprocess.run(["git", "-C", str(DORF), "show", f"{spec['release']}:{src}"],
                          capture_output=True, check=True).stdout
    im = Image.open(io.BytesIO(data))
    im.load()
    return im.convert("RGBA")


# ---------- the ground: a dark, cold, textured night ----------

def fbm(w, h, octaves=6, base=4, seed_rng=RNG):
    """Fractal noise in 0..1, w x h."""
    out = np.zeros((h, w), np.float32)
    amp, total = 1.0, 0.0
    for o in range(octaves):
        cells = base * (2 ** o)
        grid = seed_rng.random((cells + 1, int(cells * w / h) + 2)).astype(np.float32)
        layer = Image.fromarray((grid * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)
        out += np.asarray(layer, np.float32) / 255 * amp
        total += amp
        amp *= 0.55
    out /= total
    return (out - out.min()) / (out.max() - out.min() + 1e-6)


def ground(w, h, dark=(12, 14, 20), light=(40, 46, 60), glows=(), snow=True):
    n = fbm(w, h)
    grain = RNG.random((h, w)).astype(np.float32)
    t = np.clip(n * 0.85 + grain * 0.15, 0, 1)[..., None]
    rgb = np.array(dark, np.float32) * (1 - t) + np.array(light, np.float32) * t
    im = Image.fromarray(rgb.astype(np.uint8), "RGB").convert("RGBA")
    for (cx, cy, r, color, alpha) in glows:  # soft coloured light: cold frost, warm gold
        glow = Image.new("L", (w, h), 0)
        ImageDraw.Draw(glow).ellipse((cx - r, cy - r, cx + r, cy + r), fill=int(255 * alpha))
        glow = glow.filter(ImageFilter.GaussianBlur(r * 0.45))
        im = Image.composite(Image.new("RGBA", (w, h), color + (255,)), im, glow)
    if snow:
        im = add_snow(im, count=int(w * h / 2600))
    return im


def add_snow(im, count, max_r=3.2, alpha_max=150):
    w, h = im.size
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for _ in range(count):
        x, y = RNG.random() * w, RNG.random() * h
        r = 0.6 + RNG.random() ** 3 * max_r
        a = int(40 + RNG.random() * (alpha_max - 40))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(225, 236, 248, a))
    layer = layer.filter(ImageFilter.GaussianBlur(0.8))
    return Image.alpha_composite(im, layer)


def vignette(im, strength=0.78, inner=0.42):
    w, h = im.size
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = np.sqrt(((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2) / np.sqrt(2)
    k = np.clip((d - inner) / (1 - inner), 0, 1) ** 1.6 * strength
    arr = np.asarray(im.convert("RGBA"), np.float32)
    arr[..., :3] *= (1 - k)[..., None]
    return Image.fromarray(arr.astype(np.uint8), "RGBA")


def mist(w, h, top, color=(150, 170, 200), alpha=0.55):
    """A band of low mist from `top` to the bottom edge, thickest at the bottom."""
    n = fbm(w, h, octaves=4, base=3)
    yy = np.mgrid[0:h, 0:w][0].astype(np.float32)
    ramp = np.clip((yy - top) / max(1, h - top), 0, 1) ** 1.3
    a = np.clip(ramp * (0.45 + 0.75 * n) * alpha, 0, 1)
    arr = np.zeros((h, w, 4), np.uint8)
    arr[..., :3] = color
    arr[..., 3] = (a * 255).astype(np.uint8)
    return Image.fromarray(arr, "RGBA")


# ---------- figures ----------

def scaled(im, height):
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)


def shade(fig, brightness=1.0, tint=None, tint_amount=0.0):
    """Darken a cut-out figure (alpha kept), optionally washing it toward a colour, for depth."""
    a = fig.getchannel("A")
    rgb = ImageEnhance.Brightness(fig.convert("RGB")).enhance(brightness)
    if tint:
        rgb = Image.blend(rgb, Image.new("RGB", fig.size, tint), tint_amount)
    out = rgb.convert("RGBA")
    out.putalpha(a)
    return out


def fade_down(fig, start, end):
    """Fade a figure's alpha out from row `start` to row `end` (rows of the figure)."""
    w, h = fig.size
    ramp = np.ones(h, np.float32)
    ramp[start:end] = np.linspace(1, 0, max(0, end - start))
    ramp[end:] = 0
    a = np.asarray(fig.getchannel("A"), np.float32) * ramp[:, None]
    out = fig.copy()
    out.putalpha(Image.fromarray(a.astype(np.uint8), "L"))
    return out


def rim_shadow(fig, radius=18, alpha=0.65):
    """A soft dark halo under a figure, so it lifts off whatever it overlaps."""
    a = fig.getchannel("A").filter(ImageFilter.GaussianBlur(radius))
    a = a.point(lambda v: int(v * alpha))
    sh = Image.new("RGBA", fig.size, (4, 5, 8, 0))
    sh.putalpha(a)
    return sh


def place(canvas, fig, x, y, shadow=True):
    if shadow:
        paste_clipped(canvas, rim_shadow(fig), x, y)
    paste_clipped(canvas, fig, x, y)


def paste_clipped(canvas, fig, x, y):
    layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
    layer.paste(fig, (x, y), fig)
    canvas.alpha_composite(layer)


# ---------- the pictures ----------

T = "src/assets/heroes/tales/{}.avif"
A = "src/assets/heroes/tales/attack/{}.avif"
COLD, GOLD, EMBER = (80, 120, 165), (165, 130, 60), (185, 85, 28)


def embers(im, count, alpha_max=150):
    """Sparks off the hearth: small warm specks, a few with a soft glow, low in the frame."""
    w, h = im.size
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    for _ in range(count):
        x, y = RNG.random() * w, h * (0.35 + 0.65 * RNG.random())
        r = 0.6 + RNG.random() ** 3 * 2.4
        a = int(60 + RNG.random() * (alpha_max - 60))
        d.ellipse((x - r, y - r, x + r, y + r), fill=(255, 150 + int(RNG.random() * 60), 60, a))
    glow = layer.filter(ImageFilter.GaussianBlur(3))
    return Image.alpha_composite(Image.alpha_composite(im, glow), layer.filter(ImageFilter.GaussianBlur(0.5)))


def painted_ground(spec, src, size, crop, brightness=0.62):
    """A painting cut to `crop` (x, y, w, h of the source), fitted to `size`, dimmed so figures stand off it."""
    W, H = size
    im = read(spec, src).crop((crop[0], crop[1], crop[0] + crop[2], crop[1] + crop[3])).resize((W, H), Image.LANCZOS)
    return shade(im, brightness)


def banner(spec):
    W, H = 1400, 760
    # the hall's door, red-lit, in the middle; the walker and the log-hauler to its left, the gleed-keeper to its right
    c = painted_ground(spec, "src/assets/seasons/fellgarth_hall.webp", (W, H), (0, 230, 2400, 1303), 0.6)
    penfold = shade(scaled(read(spec, T.format("night_walker")), 980), 0.72, (40, 55, 80), 0.16)
    avice = shade(scaled(read(spec, T.format("gleed_keeper")), 1080), 0.8, (50, 40, 35), 0.1)
    thurstan = scaled(read(spec, T.format("log_hauler")), 1160)
    place(c, penfold, -110, 120)
    place(c, avice, W - avice.width + 60, 60)
    place(c, thurstan, 150, 30)
    c = Image.alpha_composite(c, mist(W, H, top=int(H * 0.62), alpha=0.45))
    c = embers(c, 50)
    c = add_snow(c, count=240, max_r=2.6, alpha_max=170)
    return vignette(c, 0.82, 0.36).convert("RGB")


def downs(spec):
    """Most of the season's map, under snow and a vignette: the lane down to the hall, the hanger across the valley."""
    W, H = 1400, 880
    c = painted_ground(spec, "src/assets/maps/fellgarth.webp", (W, H), (183, 122, 2202, 1384), 0.9)
    c = add_snow(c, count=420, max_r=2.6, alpha_max=150)
    return vignette(c, 0.78, 0.4).convert("RGB")


def poster(spec, hero_id, size, tale_h, tale_xy, attack_h, attack_xy, glows, tint, fade=(0.48, 0.80),
           mirror_tale=False, sparks=0):
    """A hero's section picture: the tale painting large and dim behind, faded downward, and the big-move painting in
    front, cut by the frame."""
    W, H = size
    tale = read(spec, T.format(hero_id))
    attack = read(spec, A.format(hero_id))
    if mirror_tale:
        tale = tale.transpose(Image.FLIP_LEFT_RIGHT)
    c = ground(W, H, glows=glows)
    t = scaled(tale, tale_h)
    t = shade(t, 0.55, tint, 0.22)
    t = fade_down(t, int(t.height * fade[0]), int(t.height * fade[1]))
    paste_clipped(c, t, *tale_xy)
    a = scaled(attack, attack_h)
    place(c, a, *attack_xy)
    c = Image.alpha_composite(c, mist(W, H, top=int(H * 0.72), alpha=0.42))
    if sparks:
        c = embers(c, sparks)
    c = add_snow(c, count=int(W * H / 5200), max_r=2.4, alpha_max=150)
    return vignette(c, 0.8, 0.4).convert("RGB")


def penfold_poster(spec):
    return poster(spec, "night_walker", (720, 980), tale_h=1500, tale_xy=(140, -40), attack_h=900,
                  attack_xy=(-170, 175), glows=[(500, 420, 320, COLD, 0.34)], tint=(40, 55, 80))


def avice_poster(spec):
    return poster(spec, "gleed_keeper", (720, 980), tale_h=1480, tale_xy=(-120, -40), attack_h=900,
                  attack_xy=(-60, 175), glows=[(400, 420, 280, EMBER, 0.26)], tint=(45, 40, 40), sparks=30)


def thurstan_poster(spec):
    return poster(spec, "log_hauler", (720, 980), tale_h=1500, tale_xy=(-240, -30), attack_h=980,
                  attack_xy=(-160, 120), glows=[(560, 360, 320, EMBER, 0.32)], tint=(45, 40, 40), sparks=70)


def shasha_poster(spec):
    return poster(spec, "ember_witch", (720, 980), tale_h=1480, tale_xy=(150, -40), attack_h=900,
                  attack_xy=(-200, 175), glows=[(470, 430, 300, EMBER, 0.3)], tint=(50, 40, 40), sparks=50)


# ---------- the idle loops, each on a baked backdrop ----------

def pixel_backdrop(w, h, top=(22, 26, 36), bottom=(10, 11, 16), floor_y=None):
    """A small pixel-art backdrop: a dithered night gradient, a darker floor and a soft shadow spot, drawn at 1x."""
    yy = np.mgrid[0:h, 0:w][0].astype(np.float32) / (h - 1)
    bayer = np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]], np.float32) / 16
    dither = np.tile(bayer, (h // 4 + 1, w // 4 + 1))[:h, :w]
    t = np.clip(yy + (dither - 0.5) * 0.18, 0, 1)[..., None]
    rgb = np.array(top, np.float32) * (1 - t) + np.array(bottom, np.float32) * t
    im = Image.fromarray(rgb.astype(np.uint8), "RGB").convert("RGBA")
    d = ImageDraw.Draw(im)
    fy = floor_y if floor_y is not None else h - 12
    d.rectangle((0, fy, w, h), fill=(16, 18, 24, 255))
    d.line((0, fy, w, fy), fill=(34, 39, 52, 255))
    # snow specks, single pixels
    for _ in range(int(w * fy / 180)):
        x, y = int(RNG.random() * w), int(RNG.random() * fy)
        d.point((x, y), fill=(120, 134, 156, 255) if RNG.random() < 0.5 else (70, 80, 98, 255))
    d.ellipse((w // 2 - 34, fy - 4, w // 2 + 34, fy + 5), fill=(8, 9, 12, 255))
    return im


def idle_loop(spec, idle_src, attack_src=None, fps=8, cycles=2, attack_ms=700):
    strip = read(spec, idle_src)
    n = strip.width // 128
    frames = [strip.crop((i * 128, 0, i * 128 + 128, 128)) for i in range(n)]
    W, H = 160, 136  # the attack pose's width, so a loop at 2x fits a phone's column
    back = pixel_backdrop(W, H, floor_y=H - 11)
    ox, oy = (W - 128) // 2, H - 128 - 6  # the hero's footing a little into the floor, as on the battle stage

    out, durations = [], []
    for _ in range(cycles):
        for f in frames:
            im = back.copy()
            im.alpha_composite(f, (ox, oy))
            out.append(im)
            durations.append(round(1000 / fps))
    if attack_src:
        pose = read(spec, attack_src)  # padded evenly left and right: its bottom-centre is the hero's footing
        im = back.copy()
        im.alpha_composite(pose, ((W - pose.width) // 2, oy + 128 - pose.height))
        out.append(im)
        durations.append(attack_ms)
    buf = io.BytesIO()
    out[0].convert("RGB").save(buf, "WEBP", save_all=True, append_images=[o.convert("RGB") for o in out[1:]],
                               duration=durations, loop=0, lossless=True, method=6)
    return buf.getvalue(), (W, H)


def save_painted(img, path, quality):
    buf = io.BytesIO()
    img.save(buf, "WEBP", quality=quality, method=6)
    path.write_bytes(buf.getvalue())
    return img.size


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", type=Path, default=SITE / "tools/news/5.7.0.json")
    ap.add_argument("--preview", type=Path, help="write here instead of the site (for looking)")
    args = ap.parse_args()
    spec = json.loads(args.spec.read_text())
    version = spec["version"]
    folder = args.preview or SITE / "assets/img/news" / version
    folder.mkdir(parents=True, exist_ok=True)

    made = {}  # name -> (w, h, kind)
    painted = {
        "banner": (banner, 86),
        "downs": (downs, 84),
        "penfold": (penfold_poster, 86),
        "avice": (avice_poster, 86),
        "thurstan": (thurstan_poster, 86),
        "shasha": (shasha_poster, 86),
    }
    for name, (fn, q) in painted.items():
        w, h = save_painted(fn(spec), folder / f"{name}.webp", q)
        made[name] = (w, h, "painted")
    loops = {
        f"loop_{nick}": (f"src/assets/heroes/sprites/{hid}_idle.png", f"src/assets/heroes/poses/{hid}_attack.png")
        for nick, hid in (("shasha", "ember_witch"),)
    }
    for name, (idle, attack) in loops.items():
        data, (w, h) = idle_loop(spec, idle, attack)
        (folder / f"{name}.webp").write_bytes(data)
        made[name] = (w, h, "pixel")

    if args.preview:
        for name, (w, h, kind) in made.items():
            print(f"{name}.webp {w}x{h} {kind} {(folder / f'{name}.webp').stat().st_size / 1024:.0f} KB")
        return

    # Remove the clean intermediates news_art.py wrote, and give the folder exactly the composed entries.
    keep = {f"{n}.webp" for n in made}
    for f in folder.iterdir():
        if f.name not in keep:
            f.unlink()
    manifest_path = SITE / "_data/news_art.json"
    manifest = json.loads(manifest_path.read_text())
    prefix = f"/assets/img/news/{version}/"
    manifest = {k: v for k, v in manifest.items() if not k.startswith(prefix)}
    for name, (w, h, kind) in made.items():
        manifest[f"{prefix}{name}.webp"] = {"width": w, "height": h, "kind": kind}
    manifest_path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n")
    total = 0
    for name, (w, h, kind) in made.items():
        size = (folder / f"{name}.webp").stat().st_size
        total += size
        print(f"{prefix}{name}.webp  {w}x{h}  {kind}  {size / 1024:.0f} KB")
    print(f"total {total / 1024:.0f} KB")


if __name__ == "__main__":
    main()
