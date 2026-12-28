#!/usr/bin/env python3
"""Composed art for the Dorf 5.8.0 news post (Isidore Rest, the skill page).

The drawing helpers, the spec check and the file handling are 5.7.0-compose.py's; only the pictures are new.
Run AFTER tools/news_art.py (which wipes the version folder):
    python3 tools/news/5.8.0-compose.py [--preview DIR]
"""
import importlib.util
import json
import sys
from pathlib import Path

from PIL import Image

HERE = Path(__file__).resolve().parent
_spec = importlib.util.spec_from_file_location("base", HERE / "5.7.0-compose.py")
b = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(b)

TALE = "src/assets/heroes/tales/isidore_rest.avif"
ATTACK = "src/assets/heroes/tales/attack/isidore_rest.avif"
VIOLET, MOON, NIGHT = (92, 58, 150), (150, 150, 175), (40, 44, 78)


def stage(w, h, glows):
    return b.ground(w, h, dark=(9, 8, 15), light=(36, 32, 54), glows=glows, snow=False)


def shadow_mist(w, h, top, alpha):
    return b.mist(w, h, top=top, color=(58, 40, 92), alpha=alpha)


def banner(spec):
    """Him playing, mid-frame, with his own face large and dim to the left; the frame cuts both."""
    W, H = 1400, 760
    c = stage(W, H, [(980, 330, 420, VIOLET, 0.5), (260, 300, 330, NIGHT, 0.6)])
    tale = b.scaled(b.read(spec, TALE), 2100).crop((0, 0, 1105, 1300))
    tale = b.fade_down(b.shade(tale, 0.5, (34, 30, 62), 0.3), 420, 760)
    b.paste_clipped(c, tale, -170, -30)
    b.place(c, b.scaled(b.read(spec, ATTACK), 1130), 400, -60)
    c = Image.alpha_composite(c, shadow_mist(W, H, int(H * 0.66), 0.6))
    return b.vignette(c, 0.82, 0.4).convert("RGB")


def isidore(spec):
    W, H = 720, 980
    c = stage(W, H, [(470, 380, 330, VIOLET, 0.5)])
    tale = b.scaled(b.read(spec, TALE), 1620)
    tale = b.fade_down(b.shade(tale, 0.5, (34, 30, 62), 0.28), 640, 1120)
    b.paste_clipped(c, tale, 110, -20)
    b.place(c, b.scaled(b.read(spec, ATTACK), 960), -200, 130)
    c = Image.alpha_composite(c, shadow_mist(W, H, int(H * 0.74), 0.55))
    return b.vignette(c, 0.8, 0.42).convert("RGB")


def panel(_spec_unused):
    return Image.open(HERE / "5.8.0-panel.png").convert("RGB")


def main():
    # 5.7.0's loop backdrop has snow specks; this one is the same without them
    plain = b.pixel_backdrop

    def no_snow(w, h, top=(24, 20, 38), bottom=(9, 8, 15), floor_y=None):
        real, b.RNG = b.RNG, type("Still", (), {"random": staticmethod(lambda *a: 2.0)})()
        try:
            return plain(w, h, top, bottom, floor_y)
        finally:
            b.RNG = real
    b.pixel_backdrop = no_snow

    spec = json.loads((HERE / "5.8.0.json").read_text())
    preview = Path(sys.argv[2]) if sys.argv[1:2] == ["--preview"] else None
    folder = preview or b.SITE / "assets/img/news" / spec["version"]
    folder.mkdir(parents=True, exist_ok=True)
    made = {}
    for name, fn, q in (("banner", banner, 86), ("isidore", isidore, 86), ("skill_page", panel, 90)):
        made[name] = (*b.save_painted(fn(spec), folder / f"{name}.webp", q), "painted")
    data, size = b.idle_loop(spec, "src/assets/heroes/sprites/isidore_rest_idle.png",
                             "src/assets/heroes/poses/isidore_rest_attack.png")
    (folder / "loop_isidore.webp").write_bytes(data)
    made["loop_isidore"] = (*size, "pixel")
    if not preview:
        for f in folder.iterdir():
            if f.stem not in made:
                f.unlink()
        path = b.SITE / "_data/news_art.json"
        prefix = f"/assets/img/news/{spec['version']}/"
        manifest = {k: v for k, v in json.loads(path.read_text()).items() if not k.startswith(prefix)}
        for name, (w, h, kind) in made.items():
            manifest[f"{prefix}{name}.webp"] = {"width": w, "height": h, "kind": kind}
        path.write_text(json.dumps(dict(sorted(manifest.items())), indent=2) + "\n")
    for name, (w, h, kind) in made.items():
        print(f"{name}.webp {w}x{h} {kind} {(folder / f'{name}.webp').stat().st_size / 1024:.0f} KB")


if __name__ == "__main__":
    main()
