#!/usr/bin/env python3
"""Generate lightweight 512x256 24-bit RLE type-10 Mini-Azeroth TGA (top-left origin)
plus a preview PNG with sample hub pins overlaid for visual verification.
Zero anti-aliasing/gradients so RLE compresses cleanly well below 65 KiB.
"""

from pathlib import Path
import struct

W, H = 512, 256
OUT_TGA = Path(__file__).resolve().parent.parent / "WildSummons" / "Media" / "mini_azeroth.tga"
OUT_PREVIEW = Path(__file__).resolve().parent.parent / "scratch" / "mini_azeroth_built_preview.png"

# Palette (RGB)
OCEAN = (11, 13, 20)         # #0b0d14
GRID = (18, 22, 36)          # #121624
LAND = (24, 28, 43)          # #181c2b
LAND_WF = (30, 36, 56)       # #1e2438
COAST = (100, 74, 158)       # #644a9e
COAST_WF = (124, 58, 237)    # #7c3aed
HUB_KAL = (251, 191, 36)     # gold preview dot
HUB_EK = (56, 189, 248)      # blue preview dot
HUB_WF = (192, 132, 252)     # lavender preview dot

# Classic Azeroth continent silhouettes (0..1000 x, 0..1000 y) matching Core/Places.lua
KALIMDOR = [
    (175, 195), (205, 162), (245, 148), (288, 152), (328, 158), (355, 178),
    (368, 212), (358, 248), (344, 280), (350, 308), (382, 326), (392, 354),
    (376, 384), (348, 398), (352, 428), (368, 462), (365, 502), (342, 534),
    (316, 558), (318, 594), (346, 630), (362, 668), (345, 704), (320, 728),
    (330, 766), (350, 810), (346, 858), (322, 892), (285, 902), (255, 886),
    (220, 884), (178, 902), (138, 894), (118, 862), (124, 818), (138, 780),
    (116, 742), (104, 696), (118, 650), (108, 608), (102, 562), (124, 514),
    (142, 474), (154, 434), (146, 390), (154, 342), (168, 294), (172, 242),
]
TELDRASSIL = [
    (112, 92), (138, 78), (166, 88), (174, 114), (162, 138), (136, 146), (108, 130), (104, 108),
]
EASTERN_KINGDOMS = [
    (668, 188), (706, 168), (754, 162), (804, 162), (852, 174), (886, 200),
    (890, 238), (874, 274), (854, 304), (872, 336), (882, 372), (866, 408),
    (846, 438), (824, 468), (818, 502), (836, 536), (862, 574), (876, 616),
    (872, 658), (850, 694), (854, 732), (876, 770), (868, 814), (848, 858),
    (818, 888), (784, 876), (760, 842), (736, 862), (722, 912), (698, 954),
    (674, 930), (674, 880), (664, 838), (628, 814), (620, 774), (636, 732),
    (646, 690), (666, 654), (682, 618), (674, 574), (698, 530), (718, 484),
    (718, 440), (696, 406), (666, 374), (642, 342), (640, 298), (652, 248),
]
# Compact Forever custom islands in the Great Sea (non-cluttered)
ZEPHRAS_ISLE = [
    (478, 338), (506, 326), (528, 346), (524, 382), (496, 396), (472, 376),
]
RIVERGLADES = [
    (544, 308), (586, 300), (610, 326), (602, 366), (566, 380), (538, 356),
]
ROGMAR_ISLE = [
    (398, 424), (428, 416), (440, 442), (424, 466), (396, 456),
]
TIDEGEAR_COAST = [
    (428, 532), (456, 526), (468, 554), (454, 578), (424, 566),
]
POWDERFUSE_PORT = [
    (468, 652), (498, 646), (512, 672), (496, 698), (464, 686),
]
FARHOLDE_ISLE = [
    (542, 474), (572, 468), (584, 496), (568, 522), (538, 510),
]
KROLDOK_ISLE = [
    (408, 754), (436, 748), (448, 774), (432, 798), (402, 786),
]


def subdivide(poly, passes=2):
    """Chaikin corner smoothing for clean cartographic curves while staying flat-color RLE."""
    pts = list(poly)
    for _ in range(passes):
        nxt = []
        n = len(pts)
        for i in range(n):
            p0 = pts[i]
            p1 = pts[(i + 1) % n]
            nxt.append((0.75 * p0[0] + 0.25 * p1[0], 0.75 * p0[1] + 0.25 * p1[1]))
            nxt.append((0.25 * p0[0] + 0.75 * p1[0], 0.25 * p0[1] + 0.75 * p1[1]))
        pts = nxt
    return pts

PREVIEW_HUBS = [
    (340, 455, HUB_KAL),  # Orgrimmar
    (130, 110, HUB_KAL),  # Darnassus
    (335, 205, HUB_KAL),  # Everlook
    (325, 840, HUB_KAL),  # Gadgetzan
    (265, 515, HUB_KAL),  # Crossroads
    (695, 225, HUB_EK),   # Undercity
    (745, 560, HUB_EK),   # Ironforge
    (665, 700, HUB_EK),   # Stormwind
    (755, 675, HUB_EK),   # Blackrock Spire
    (695, 930, HUB_EK),   # Booty Bay
    (415, 440, HUB_WF),   # Rog'mar
    (565, 335, HUB_WF),   # Riverglades
    (500, 365, HUB_WF),   # Zephras Isle
]


def to_px(poly):
    return [(x * W / 1000.0, y * H / 1000.0) for x, y in poly]


def point_in_poly(px, py, poly):
    inside = False
    n = len(poly)
    j = n - 1
    for i in range(n):
        xi, yi = poly[i]
        xj, yj = poly[j]
        if ((yi > py) != (yj > py)) and (px < (xj - xi) * (py - yi) / (yj - yi) + xi):
            inside = not inside
        j = i
    return inside


def draw_poly_outline(buf, poly, color, thickness=1):
    pts = to_px(poly)
    n = len(pts)
    for i in range(n):
        x0, y0 = pts[i]
        x1, y1 = pts[(i + 1) % n]
        steps = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) * 2))
        for s in range(steps + 1):
            t = s / steps
            cx = int(round(x0 + (x1 - x0) * t))
            cy = int(round(y0 + (y1 - y0) * t))
            for dy in range(-thickness // 2, thickness // 2 + 1):
                for dx in range(-thickness // 2, thickness // 2 + 1):
                    px, py = cx + dx, cy + dy
                    if 0 <= px < W and 0 <= py < H:
                        buf[py * W + px] = color


def fill_poly(buf, poly, color):
    pts = to_px(poly)
    xs = [p[0] for p in pts]
    ys = [p[1] for p in pts]
    x0 = max(0, int(min(xs)) - 1)
    x1 = min(W - 1, int(max(xs)) + 1)
    y0 = max(0, int(min(ys)) - 1)
    y1 = min(H - 1, int(max(ys)) + 1)
    for y in range(y0, y1 + 1):
        py = y + 0.5
        for x in range(x0, x1 + 1):
            if point_in_poly(x + 0.5, py, pts):
                buf[y * W + x] = color


def encode_tga_rle24_top_left(buf):
    # TGA 18-byte header: idLen=0, colorMap=0, dataType=10 (RLE RGB), w, h, bpp=24, desc=0x20 (top-left)
    header = struct.pack("<BBBHHBHHHHBB", 0, 0, 10, 0, 0, 0, 0, 0, W, H, 24, 0x20)
    out = bytearray()
    for y in range(H):
        row = [(buf[y * W + x][2], buf[y * W + x][1], buf[y * W + x][0]) for x in range(W)]
        i = 0
        while i < W:
            # Check run length (max 128, never crosses a scanline)
            run_col = row[i]
            run_len = 1
            while i + run_len < W and run_len < 128 and row[i + run_len] == run_col:
                run_len += 1
            if run_len >= 2:
                out.append(0x80 | (run_len - 1))
                out.extend(run_col)
                i += run_len
            else:
                raw_start = i
                raw_len = 1
                while i + raw_len < W and raw_len < 128:
                    # Stop raw packet if next 2+ pixels match
                    if i + raw_len + 1 < W and row[i + raw_len] == row[i + raw_len + 1]:
                        break
                    raw_len += 1
                out.append(raw_len - 1)
                for j in range(raw_start, raw_start + raw_len):
                    out.extend(row[j])
                i += raw_len
    return header + bytes(out)


def write_png(path, buf, w, h):
    import zlib

    raw = bytearray()
    for y in range(h):
        raw.append(0)
        row_start = y * w
        for x in range(w):
            r, g, b = buf[row_start + x]
            raw.extend((r, g, b))

    def chunk(tag, data):
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
    png = b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(bytes(raw), 9)) + chunk(b"IEND", b"")
    path.write_bytes(png)


def main():
    buf = [OCEAN] * (W * H)
    # Subtle cartographic grid (64px spacing)
    for y in range(0, H, 64):
        for x in range(W):
            buf[y * W + x] = GRID
    for x in range(0, W, 64):
        for y in range(H):
            buf[y * W + x] = GRID

    for poly in (KALIMDOR, TELDRASSIL, EASTERN_KINGDOMS):
        sp = subdivide(poly, 2)
        fill_poly(buf, sp, LAND)
        draw_poly_outline(buf, sp, COAST, 2)

    for poly in (ZEPHRAS_ISLE, TIDEGEAR_COAST, POWDERFUSE_PORT, ROGMAR_ISLE, RIVERGLADES, FARHOLDE_ISLE, KROLDOK_ISLE):
        sp = subdivide(poly, 2)
        fill_poly(buf, sp, LAND_WF)
        draw_poly_outline(buf, sp, COAST_WF, 1)

    tga = encode_tga_rle24_top_left(buf)
    OUT_TGA.write_bytes(tga)
    print(f"Wrote {OUT_TGA} ({len(tga)} bytes / {len(tga)/1024:.1f} KiB)")

    # Build preview PNG with sample hub markers overlaid
    prev = list(buf)
    for hx, hy, col in PREVIEW_HUBS:
        cx, cy = int(round(hx * W / 1000.0)), int(round(hy * H / 1000.0))
        for dy in range(-3, 4):
            for dx in range(-3, 4):
                if dx * dx + dy * dy <= 10:
                    px, py = cx + dx, cy + dy
                    if 0 <= px < W and 0 <= py < H:
                        prev[py * W + px] = col
    OUT_PREVIEW.parent.mkdir(parents=True, exist_ok=True)
    write_png(OUT_PREVIEW, prev, W, H)
    print(f"Wrote {OUT_PREVIEW}")


if __name__ == "__main__":
    main()
