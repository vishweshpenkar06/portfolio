"""Generate the Night Build portfolio design board as a layered SVG for Figma import.

Run: python3 scripts/generate-figma-board.py
Output: design/night-build-portfolio.svg (+ design/night-build.tokens.json)
Drag the SVG onto a Figma canvas — groups/frames stay editable.
Geometry mirrors the built site (1200px container, template palette/type).
"""
from pathlib import Path
import json
import random

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "design"
OUT.mkdir(exist_ok=True)

PLUM = "#2A2142"; PAPER = "#FFF7E6"; SAND = "#F3DFBC"; INK = "#15111F"
NIGHT = "#0F1226"; NIGHT7 = "#1B2045"; NIGHT5 = "#2F3670"; HAZE = "#6B5B95"
SUN = "#F8CC47"; SPARK = "#FFD166"; BEAM = "#5CC8FF"; LILAC = "#B9AEE6"
MINT = "#74C48C"; LEAF = "#2F7A5B"; ORANGE = "#F29B38"; SKY2 = "#8ED2F2"
TOMATO = "#E14B3B"; SIGNAL = "#4ADE9A"; CREAM = "#FFF7E6"; DIMINK = "#15111F"

ACCENTS = [MINT, SKY2, SUN, ORANGE, LILAC, TOMATO, SIGNAL, BEAM]
PROJECTS = [
    ("MCPilot", "Fine-tuned SLM that picks the right MCP tool — or declines.", ["PYTHON", "QLORA", "LLAMA.CPP"]),
    ("HNSWForge", "ANN search from scratch in Java 25, zero dependencies.", ["JAVA", "ALGORITHMS"]),
    ("RepoPrism", "Ask a repo questions, get verified citations.", ["JAVA", "PGVECTOR", "RAG"]),
    ("AppForge", "Plain-English idea → validated, runnable app.", ["TYPESCRIPT", "NEXT.JS", "PRISMA"]),
    ("CampusScope", "Shortlist colleges from 353K+ real cutoff rows.", ["TYPESCRIPT", "POSTGRES"]),
    ("Tiny Search Engine", "Full-stack search, no Elasticsearch.", ["PYTHON", "NEXT.JS", "DOCKER"]),
    ("MeetingMind", "Recordings → summary, decisions, actions.", ["TYPESCRIPT", "SUPABASE"]),
    ("DineSense", "Local-first restaurant ops on a mini PC.", ["TYPESCRIPT", "POSTGRES"]),
]
SIDE = [
    ("Toy Scheduler", "CPU scheduling lab, 17 algorithms.", ["TYPESCRIPT"], "TS"),
    ("ReviewIQ", "Why customers are unhappy, what to fix first.", ["JAVASCRIPT"], "RI"),
    ("AI Interviewer", "Mock interviews, rubric scoring.", ["JAVASCRIPT"], "AI"),
    ("AdaptIQ", "Diagnoses the missing prerequisite.", ["TYPESCRIPT"], "AD"),
    ("Smart Exam Mgr", "Exam timetabling, constraint solving.", ["PYTHON"], "SE"),
    ("Finance Solutions", "News sentiment + portfolio ideas.", ["PYTHON"], "FS"),
]
TOOLS = [
    ("AI/ML", ["LLM APIs", "Multi-agent", "QLoRA", "RAG", "GGUF"]),
    ("Languages", ["Python", "TypeScript", "JavaScript", "Java"]),
    ("Web", ["React", "Next.js", "Flask", "FastAPI"]),
    ("Data", ["PostgreSQL", "pgvector", "Prisma", "Supabase", "SQLite"]),
]
QUESTS = [
    ("Frame", "Frame the problem and decide what “working” means.", 50),
    ("Build", "Build the smallest version that runs end to end.", 150),
    ("Measure", "Measure with tests, benchmarks or an eval set.", 400),
    ("Ship", "Ship with a README someone else can follow.", 250),
]

PIX = "'Pixelify Sans', sans-serif"
BODY = "'Figtree', sans-serif"
MONO = "'JetBrains Mono', monospace"
CX = 360  # 1200 container start on 1920 canvas

S = []  # svg fragments
def esc(t):
    return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

def rect(x, y, w, h, fill, stroke=None, sw=0, op: float = 1):
    extra = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ""
    S.append(f'<rect x="{x:.0f}" y="{y:.0f}" width="{w:.0f}" height="{h:.0f}" fill="{fill}" opacity="{op}"{extra}/>')

def text(x, y, s, size, fill, font=BODY, anchor="start", weight=None, ls=None):
    w = f' font-weight="{weight}"' if weight else ""
    l = f' letter-spacing="{ls}"' if ls else ""
    S.append(f'<text x="{x:.0f}" y="{y:.0f}" font-family="{font}" font-size="{size}" fill="{fill}" text-anchor="{anchor}"{w}{l}>{esc(s)}</text>')

def group(id_, label):
    S.append(f'<g id="frame-{id_}">')
    S.append(f'<text x="24" y="{0}" font-family="{MONO}" font-size="15" fill="#8ED2F2" data-label="">{esc(label)}</text>')

def endgroup():
    S.append("</g>")

def pxbox(x, y, w, h, fill):
    rect(x + 7, y + 7, w, h, INK)
    rect(x, y, w, h, fill, stroke=INK, sw=3)

IDLE = [
    ".......YY.......", ".......YY.......", ".......KK.......", "...KKKKKKKKKK...",
    "..KWWWWWWWWWWK..", "..KBBBBBBBBBBK..", "..KBVVVVVVVVBK..", "..KBVVWVVVVVBK..",
    "..KBBBBBBBBBBK..", "...KKKKKKKKKK...", "....KBBBBBBK....", "..KKKBBYYBBKKK..",
    "..KBKBBYYBBKBK..", "..KBKBBBBBBKBK..", "..KKKBBBBBBKKK..", "....KKKKKKKK....",
    ".....KBKKBK.....", ".....KBKKBK.....", "....KKBKKBKK....", "....KKKKKKKK....",
]
BITPAL = {"K": "#07091A", "B": "#B9B6D6", "W": "#F2F0FF", "V": "#5CC8FF", "Y": "#FFD166"}
def bit(x, feet_y, scale):
    for ry, row in enumerate(IDLE):
        for rx, ch in enumerate(row):
            if ch == ".": continue
            rect(x + rx * scale, feet_y - 20 * scale + ry * scale, scale, scale, BITPAL[ch])

def sparks_row(x, y, n, size=34, done=0):
    for i in range(n):
        col = NIGHT5 if i < done else SPARK
        rect(x + i * (size + 6) + size // 2 - 4, y, 8, size, col)
        rect(x + i * (size + 6), y + size // 2 - 4, size, 8, col)

rng = random.Random(20261213)
Y = 0

def frame_label(name):
    global Y
    S.append(f'<text x="24" y="{Y + 30}" font-family="{MONO}" font-size="16" fill="#8ED2F2">{name}</text>')
    Y += 44

# ── 00 TopBar ─────────────────────────────────────────────
frame_label("00 · TOP BAR")
TOPY = Y
rect(0, Y, 1920, 72, PLUM)
rect(0, Y + 69, 1920, 3, INK)
text(CX, Y + 47, "VP", 30, SUN, PIX)
nav = ["Builds", "Side Quests", "About", "Kit", "Process", "FAQ", "Signal"]
nx = CX + 90
for n in nav:
    text(nx, Y + 45, n, 18, CREAM if n != "Builds" else SUN, BODY)
    if n == "Builds": rect(nx, Y + 54, len(n) * 10, 4, SUN)
    nx += len(n) * 10.2 + 34
text(1560, Y + 45, "✦ 00/24", 17, SPARK, MONO)
pxbox(1620, Y + 14, 130, 44, NIGHT7)
text(1685, Y + 42, "♪ OFF", 15, BEAM, MONO, "middle")
pxbox(1764, Y + 14, 132, 44, PAPER)
text(1830, Y + 42, "RESUME ↓", 15, INK, MONO, "middle")
Y += 96

# ── 01 Hero ───────────────────────────────────────────────
frame_label("01 · HERO — pinned scroll-walk, night rooftops")
HY = Y
S.append(f'<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0F1226"/><stop offset="1" stop-color="#2F3670"/></linearGradient>'
         f'<linearGradient id="heroScrim" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0F1226" stop-opacity="0.92"/><stop offset="0.45" stop-color="#0F1226" stop-opacity="0.55"/><stop offset="0.75" stop-color="#0F1226" stop-opacity="0"/></linearGradient>'
         f'<linearGradient id="sunrise" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6B5B95"/><stop offset="1" stop-color="#FF9E7A"/></linearGradient></defs>')
rect(0, Y, 1920, 1080, "url(#sky)")
for _ in range(120):
    rect(rng.random() * 1920, rng.random() * 380, 4, 4, CREAM, op=0.7)
# moon + halo
rect(1640, 92, 96, 96, SPARK, op=0.18)
rect(1664, 116, 64, 64, SPARK); rect(1676, 128, 16, 16, NIGHT)
# clouds
for cx0, cy0, cs in ((300, 150, 1), (980, 110, 1.3), (1500, 210, 0.8)):
    rect(cx0, cy0, 120 * cs, 20 * cs, "#232862"); rect(cx0 + 24 * cs, cy0 - 14 * cs, 70 * cs, 18 * cs, "#232862")
# blimp + banner
rect(1080, 190, 210, 52, HAZE); rect(1104, 174, 162, 18, HAZE); rect(1048, 200, 24, 30, TOMATO)
rect(1096, 212, 12, 12, SIGNAL); rect(1248, 212, 12, 12, SPARK)
rect(1300, 248, 430, 34, NIGHT7, stroke=SPARK, sw=3)
text(1515, 272, "VISHWESH PENKAR · AI/ML BUILDER", 19, CREAM, MONO, "middle")
# far skyline
x = CX - 40
for i in range(18):
    bw = rng.randint(90, 170); bh = rng.randint(150, 340)
    rect(x, 1000 - bh, bw, bh, NIGHT5)
    for _ in range(int(bw * bh / 2600)):
        rect(x + rng.randint(6, max(8, bw - 10)), 1000 - bh + rng.randint(8, max(10, bh - 12)), 9, 12, SPARK if rng.random() > 0.4 else NIGHT)
    x += bw + rng.randint(6, 22)
# near buildings (right side, under moon)
for bx, bw, bh in ((1420, 150, 240), (1590, 120, 320), (1730, 140, 210)):
    rect(bx, 1000 - bh, bw, bh, "#141836")
    rect(bx + 20, 1000 - bh - 30, 36, 30, "#141836")
    rect(bx + bw - 30, 1000 - bh - 44, 4, 44, "#141836")
    rect(bx + bw - 34, 1000 - bh - 52, 12, 12, TOMATO)
# rooftop ground + crates + plank
rect(0, 1000, 1920, 80, NIGHT7); rect(0, 1000, 1920, 8, NIGHT5)
for cx0 in (700, 760, 1500):
    rect(cx0, 962, 38, 38, HAZE); rect(cx0 + 5, 967, 28, 28, NIGHT5)
rect(1150, 992, 150, 10, "#8A6D3B")
# billboards
for bx, label in ((620, "THE ARCADE"), (1120, "SIDE QUESTS"), (1620, "OPERATOR FILE")):
    rect(bx + 90, 880, 12, 120, NIGHT5)
    rect(bx, 770, 220, 110, "#07091A", stroke=SPARK, sw=4)
    text(bx + 110, 832, label, 24, SPARK, MONO, "middle")
# hero sparks along route
for sx in (520, 820, 1240, 1560, 1800):
    rect(sx - 4, 880, 8, 28, SPARK); rect(sx - 14, 890, 28, 8, SPARK)
# Bit walking (feet on rooftop)
bit(430, 1000, 4)
# scrim + text block
rect(0, Y, 1920, 1080, "url(#heroScrim)")
text(CX, Y + 210, "NAVI MUMBAI · AI/ML ENGINEERING", 17, BEAM, MONO, ls=1)
text(CX, Y + 380, "VISHWESH", 176, CREAM, PIX)
text(CX, Y + 552, "PENKAR", 176, CREAM, PIX)
text(CX, Y + 620, "I build AI systems and full-stack products,", 27, CREAM, BODY)
text(CX, Y + 656, "and I measure whether they work.", 27, CREAM, BODY)
pxbox(CX, Y + 700, 250, 58, SPARK)
text(CX + 125, Y + 737, "SEE MY BUILDS ▸", 19, INK, PIX, "middle")
pxbox(CX + 272, Y + 700, 170, 58, NIGHT7)
text(CX + 357, Y + 737, "GITHUB ↗", 19, CREAM, PIX, "middle")
text(CX, Y + 820, "Scroll to walk · Space or click to jump", 15, LILAC, MONO, ls=1)
text(CX, Y + 1030, "Blimp patrols every 25s · billboards jump to sections · sparks power the counter", 14, "#B9B6D6", MONO)
pxbox(1640, Y + 990, 230, 54, SPARK)
text(1755, Y + 1025, "SKIP THE WALK ▾", 17, INK, PIX, "middle")
Y += 1080 + 24
# ticker
rect(0, Y, 1920, 52, PLUM)
rect(0, Y, 1920, 3, NIGHT5); rect(0, Y + 49, 1920, 3, NIGHT5)
tick = "  ✦  ".join([p[0].upper() for p in PROJECTS] + ["PYTHON", "JAVA", "TYPESCRIPT", "NEXT.JS", "POSTGRESQL", "QLORA", "RAG", "LLAMA.CPP"])
text(24, Y + 34, tick, 17, LILAC, MONO)
Y += 76

def section_head(title, sub, dark=True, label=""):
    global Y
    if label: text(CX, Y + 24, label, 15, SUN if dark else LEAF, MONO, ls=2)
    text(CX, Y + 118, title, 96, CREAM if dark else INK, PIX)
    if sub: text(CX, Y + 162, sub, 20, LILAC if dark else "#15111F", BODY)

# ── 02 Levels (cartridges) ────────────────────────────────
frame_label("02 · THE ARCADE — choose a level")
LY = Y
rect(0, Y, 1920, 1060, PLUM)
section_head("THE ARCADE", "Eight machines, each one a real repository. Pick one to see how it works.", True, "WORLD 1 · CHOOSE A LEVEL")
Y += 190
cardW, cardH = 282, 330
for i, (name, pitch, tags) in enumerate(PROJECTS):
    cx0 = CX + (i % 4) * (cardW + 24)
    cy0 = Y + (i // 4) * (cardH + 28)
    acc = ACCENTS[i % len(ACCENTS)]
    rect(cx0, cy0, cardW, 44, acc)
    for g in range(5):
        rect(cx0 + 16 + g * 12, cy0 + 14, 7, 16, INK, op=0.25)
    text(cx0 + cardW - 16, cy0 + 30, f"{i+1:02d}", 16, INK, PIX, "end")
    pxbox(cx0, cy0 + 44, cardW, cardH - 44, PAPER)
    rect(cx0 + 10, cy0 + 54, cardW - 20, 150, INK)  # screen
    # mini motif per slot
    sx, sy = cx0 + 34, cy0 + 92
    if i == 0:  # sockets
        for k in range(4): rect(sx + 140, sy - 42 + k * 26, 40, 16, MINT if k == 1 else HAZE)
        rect(sx - 20, sy - 8, 34, 30, BEAM); rect(sx + 30, sy, 60, 4, SPARK)
    elif i == 1:  # dot layers
        for row, yy in enumerate((sy - 34, sy, sy + 34)):
            for k in range(6): rect(sx + 12 + k * 32, yy, 9, 9, SIGNAL if (row == 2 and k == 4) else BEAM)
    elif i == 2:  # prism
        S.append(f'<polygon points="{sx+90},{sy-44} {sx+132},{sy+6} {sx+90},{sy+52}" fill="none" stroke="{BEAM}" stroke-width="4"/>')
        rect(sx - 30, sy - 30, 40, 56, PAPER); rect(sx - 22, sy - 14, 24, 4, INK)
        for k in range(3): rect(sx + 150, sy - 36 + k * 26, 26, 18, SIGNAL)
    elif i == 3:  # anvil
        rect(sx + 60, sy, 70, 14, HAZE); rect(sx + 80, sy + 14, 26, 26, NIGHT5); rect(sx + 44, sy + 40, 58, 10, NIGHT5)
        rect(sx + 150, sy + 16, 22, 22, SIGNAL); rect(sx + 150, sy - 8, 22, 22, SIGNAL)
    elif i == 4:  # telescope + buildings
        for k in range(4): rect(sx + 90 + k * 26, sy + 44 - (20 + k * 9), 16, 20 + k * 9, NIGHT5)
        rect(sx + 10, sy + 20, 36, 18, SPARK)
    elif i == 5:  # magnifier cards
        for k in range(3): rect(sx - 16, sy - 30 + k * 26, 120, 18, SIGNAL if k == 0 else NIGHT5)
        S.append(f'<circle cx="{sx+80}" cy="{sy+8}" r="24" fill="none" stroke="{SPARK}" stroke-width="6"/>')
    elif i == 6:  # waveform
        for k in range(12): rect(sx + k * 13, sy + 4 - (8 + abs(k - 6) * -4), 6, 34 - abs(k - 6) * 4, BEAM)
        rect(sx + 168, sy - 24, 44, 62, "#1B2045", stroke=SIGNAL, sw=3)
    else:  # countdown ring
        S.append(f'<circle cx="{sx+150}" cy="{sy+4}" r="34" fill="none" stroke="{SPARK}" stroke-width="8"/>')
        rect(sx - 14, sy + 30, 70, 8, "#8A6D3B"); rect(sx + 6, sy + 8, 26, 16, SIGNAL)
    text(cx0 + 14, cy0 + 44 + 182, name, 25, INK, PIX)
    # pitch wrapped manually to 2 lines
    words = pitch.split(); lines = ["", ""]
    cur = 0
    for w in words:
        if len(lines[cur]) + len(w) > 34 and cur == 0: cur = 1
        lines[cur] = (lines[cur] + " " + w).strip()
    text(cx0 + 14, cy0 + 44 + 208, lines[0], 15, "#15111F", BODY)
    if lines[1]: text(cx0 + 14, cy0 + 44 + 229, lines[1], 15, "#15111F", BODY)
    tx = cx0 + 14
    for tg in tags:
        wch = len(tg) * 9 + 14
        rect(tx, cy0 + 44 + 244, wch, 24, PAPER, stroke=INK, sw=2)
        text(tx + wch / 2, cy0 + 44 + 261, tg, 12, INK, MONO, "middle")
        tx += wch + 8
    pxbox(cx0 + 14, cy0 + 44 + 278, 110, 40, PAPER)
    text(cx0 + 69, cy0 + 44 + 305, "▶ PLAY", 17, INK, PIX, "middle")
Y += 2 * (cardH + 28) + 40

# ── 03 Player (paper) ─────────────────────────────────────
frame_label("03 · OPERATOR FILE — meet the player")
rect(0, Y, 1920, 860, PAPER)
section_head("OPERATOR FILE", None, False, "PLAYER CARD")
Y += 180
# ID card
pxbox(CX, Y, 330, 430, SAND)
rect(CX + 18, Y + 18, 294, 130, PLUM)
bit(CX + 120, Y + 142, 4)
text(CX + 165, Y + 180, "VP · BIT-01", 14, "#15111F", MONO, "middle")
rows = [("NAME", "VISHWESH PENKAR"), ("CLASS", "AI/ML ENGINEER IN TRAINING"), ("BASE", "NAVI MUMBAI, INDIA"), ("LEVEL", "3RD YEAR"), ("STATUS", "OPEN TO INTERNSHIPS — 2027")]
ry = Y + 210
for k, v in rows:
    text(CX + 22, ry, k, 12, "#15111F", MONO)
    text(CX + 22, ry + 20, v, 15, INK, MONO)
    ry += 42
# bio
bx = CX + 390
text(bx, Y + 40, "I'm a third-year B.E. student in Computer Science", 21, INK, BODY)
text(bx, Y + 72, "(AI & ML) at Saraswati College of Engineering,", 21, INK, BODY)
text(bx, Y + 104, "Navi Mumbai. I like building things end to end: the", 21, INK, BODY)
text(bx, Y + 136, "model or algorithm, the API around it, and the", 21, INK, BODY)
text(bx, Y + 168, "interface people actually touch.", 21, INK, BODY)
text(bx, Y + 230, "My recent work includes fine-tuning a small model", 21, INK, BODY)
text(bx, Y + 262, "for tool routing, writing a vector search index from", 21, INK, BODY)
text(bx, Y + 294, "scratch in Java, and building a retrieval service", 21, INK, BODY)
text(bx, Y + 326, "that cites its sources.", 21, INK, BODY)
text(bx, Y + 390, "EDUCATION: B.E. CS (AI & ML), SARASWATI COLLEGE OF ENGINEERING · EXPECTED 2028", 13, "#15111F", MONO)
# stat counters
SY = Y + 470
for i, (val, lab) in enumerate((("8", "FEATURED BUILDS"), ("500", "LOCKED EVAL CASES"), ("353K+", "CUTOFF ROWS"), ("6", "SIDE QUESTS"))):
    sx = CX + i * 306
    pxbox(sx, SY, 282, 120, PAPER)
    text(sx + 141, SY + 62, val, 44, INK, PIX, "middle")
    text(sx + 141, SY + 94, lab, 12, "#15111F", MONO, "middle")
Y += 860

# ── 04 Shop (paper) ───────────────────────────────────────
frame_label("04 · TOOLBELT — the item shop")
rect(0, Y, 1920, 640, PAPER)
section_head("TOOLBELT", "Tools grouped the way I reach for them. No percentages — projects using each tool count.", False, "ITEM SHOP")
Y += 210
for gi, (gname, tools) in enumerate(TOOLS):
    cx0 = CX + gi * 306
    pxbox(cx0, Y, 282, 300, SAND)
    text(cx0 + 20, Y + 44, gname.upper(), 18, INK, MONO)
    ty = Y + 76
    for t in tools:
        rect(cx0 + 20, ty, 242, 38, PAPER, stroke=INK, sw=2)
        rect(cx0 + 20, ty, 12, 38, [MINT, SKY2, SUN, ORANGE][gi % 4])
        text(cx0 + 44, ty + 26, t, 16, INK, BODY)
        ty += 50
Y += 380

# ── 05 Quest Log (plum) ───────────────────────────────────
frame_label("05 · HOW I BUILD — quest log")
rect(0, Y, 1920, 760, PLUM)
section_head("QUEST LOG", "Every project runs the same four quests. Click one to complete it.", True, "HOW I BUILD")
Y += 230
text(CX, Y + 6, "QUEST PROGRESS 0/4", 20, CREAM, PIX)
rect(CX + 300, Y - 22, 560, 26, INK, stroke=CREAM, sw=3)
rect(CX + 300, Y - 22, 560, 26, MINT, op=0.0)
text(CX + 900, Y + 6, "+0 XP", 20, SUN, PIX)
Y += 40
for i, (qt, qd, xp) in enumerate(QUESTS):
    qy = Y + i * 96
    rect(CX, qy, 1200, 80, "#15111F", stroke="#FFF7E6", sw=3, op=0.55)
    rect(CX, qy, 1200, 80, "#15111F", op=0.55)
    rect(CX + 16, qy + 16, 48, 48, "none", stroke=CREAM, sw=3)
    text(CX + 40, qy + 48, str(i + 1), 20, CREAM, PIX, "middle")
    text(CX + 88, qy + 36, f"Quest {i+1} · {qt}", 24, CREAM, PIX)
    text(CX + 88, qy + 64, qd, 16, LILAC, BODY)
    rect(CX + 1060, qy + 20, 110, 38, SUN)
    text(CX + 1115, qy + 46, f"+{xp} XP", 17, INK, PIX, "middle")
Y += 4 * 96 + 60

# ── 06 Party (plum) ───────────────────────────────────────
frame_label("06 · SIDE QUESTS — my party")
rect(0, Y, 1920, 700, PLUM)
section_head("SIDE QUESTS", "Smaller builds, same workshop. Recruit a party member and open its code.", True, "MY PARTY")
Y += 200
for i, (name, pitch, tags, ini) in enumerate(SIDE):
    cx0 = CX + (i % 3) * 408
    cy0 = Y + (i // 3) * 270
    acc = ACCENTS[i % len(ACCENTS)]
    rect(cx0, cy0, 384, 14, acc)
    pxbox(cx0, cy0 + 14, 384, 200, PAPER)
    rect(cx0 + 18, cy0 + 34, 64, 64, acc, stroke=INK, sw=3)
    text(cx0 + 50, cy0 + 76, ini, 24, INK, PIX, "middle")
    text(cx0 + 100, cy0 + 68, name, 23, INK, PIX)
    text(cx0 + 100, cy0 + 94, pitch, 15, "#15111F", BODY)
    tx = cx0 + 18
    for tg in tags:
        wch = len(tg) * 9 + 14
        rect(tx, cy0 + 150, wch, 24, PAPER, stroke=INK, sw=2)
        text(tx + wch / 2, cy0 + 167, tg, 12, INK, MONO, "middle")
        tx += wch + 8
    text(cx0 + 18, cy0 + 196, "CODE ↗", 16, LEAF, PIX)
Y += 580

# ── 07 FAQ (paper) ────────────────────────────────────────
frame_label("07 · QUESTIONS — FAQ")
rect(0, Y, 1920, 620, PAPER)
section_head("QUESTIONS", None, False, "FAQ")
Y += 200
faqs = [
    ("What does Vishwesh build?", "AI systems and full-stack products, measured end to end."),
    ("Where is he based, and what is he studying?", "Navi Mumbai · Saraswati College of Engineering, expected 2028."),
    ("Is he open to internships?", "Yes — seeking a Summer 2027 internship."),
    ("Where is the code?", "Every project card links to its GitHub repository."),
]
for i, (q, a) in enumerate(faqs):
    qy = Y + i * 96
    pxbox(CX, qy, 1200, 80, SAND)
    text(CX + 24, qy + 42, q, 22, INK, PIX)
    text(CX + 1176, qy + 48, "+", 28, INK, PIX, "middle")
    text(CX + 24, qy + 68, a, 15, "#15111F", BODY)
Y += 4 * 96 + 60

# ── 08 Inn + footer ───────────────────────────────────────
frame_label("08 · SEND A SIGNAL — start a new game + footer")
rect(0, Y, 1920, 780, PAPER)
section_head("SEND A SIGNAL", "Want to talk about a project, or just compare notes? Start a new game.", False, "THE INN")
Y += 220
for i, (label, fill, tc) in enumerate((("EMAIL ↗", INK, CREAM), ("GITHUB ↗", PAPER, INK), ("LINKEDIN ↗", PAPER, INK), ("RESUME ↓", SUN, INK))):
    pxbox(CX, Y + i * 76, 420, 60, fill)
    text(CX + 210, Y + i * 76 + 40, label, 20, tc, PIX, "middle")
# form card
fx = CX + 480
pxbox(fx, Y, 720, 270, SAND)
text(fx + 24, Y + 40, "YOUR NAME", 13, INK, MONO)
rect(fx + 24, Y + 52, 320, 44, PAPER, stroke=INK, sw=3)
text(fx + 368, Y + 40, "YOUR EMAIL", 13, INK, MONO)
rect(fx + 368, Y + 52, 328, 44, PAPER, stroke=INK, sw=3)
text(fx + 24, Y + 128, "WHAT DO YOU WANT TO TALK ABOUT?", 13, INK, MONO)
rect(fx + 24, Y + 140, 672, 84, PAPER, stroke=INK, sw=3)
rect(fx + 24, Y + 236, 190, 48, INK)
text(fx + 119, Y + 268, "PRESS START ▸", 18, CREAM, PIX, "middle")
Y += 320
# footer plum: sunrise + giant name
rect(0, Y, 1920, 560, PLUM)
rect(0, Y, 1920, 300, "url(#sunrise)")
S.append(f'<circle cx="1380" cy="{Y + 190}" r="66" fill="{SPARK}"/>')
fx = 0
for i in range(14):
    bw = 90 + (i * 53) % 120; bh = 70 + (i * 97) % 150
    rect(fx, Y + 300 - bh, bw, bh, "#141836"); fx += bw + 8
# Bit sits on ledge
rect(240, Y + 236, 190, 12, NIGHT5)
bit(300, Y + 252, 3)
text(960, Y + 452, "VISHWESH PENKAR", 150, CREAM, PIX, "middle")
text(CX, Y + 522, "© 2026 VISHWESH PENKAR · NAVI MUMBAI", 14, LILAC, MONO)
text(1920 - CX, Y + 522, "BACK TO START ▲", 14, SUN, MONO, "end")
Y += 580

svg = ('<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="%d" viewBox="0 0 1920 %d">\n'
       '<rect x="0" y="0" width="1920" height="%d" fill="#15111F"/>\n' % (Y, Y, Y)) + "\n".join(S) + "\n</svg>\n"
out_svg = OUT / "night-build-portfolio.svg"
out_svg.write_text(svg)
print(f"wrote {out_svg} ({len(svg)} bytes, height {Y})")

tokens = {
    "color": {k: {"$type": "color", "$value": v} for k, v in {
        "plum": PLUM, "paper": PAPER, "sand": SAND, "ink": INK, "dusk": "#4B3D6E",
        "lilac": LILAC, "night-900": NIGHT, "night-700": NIGHT7, "night-500": NIGHT5,
        "haze": HAZE, "spark": SPARK, "sun": SUN, "signal": SIGNAL, "mint": MINT,
        "leaf": LEAF, "beam": BEAM, "sky": SKY2, "tomato": TOMATO, "orange": ORANGE,
    }.items()},
    "fontFamily": {
        "display": {"$type": "fontFamily", "$value": "Pixelify Sans"},
        "body": {"$type": "fontFamily", "$value": "Figtree"},
        "mono": {"$type": "fontFamily", "$value": "JetBrains Mono"},
    },
    "spacing": {"section": {"$type": "dimension", "$value": "160px"}, "container": {"$type": "dimension", "$value": "1200px"}},
}
(OUT / "night-build.tokens.json").write_text(json.dumps(tokens, indent=2))
print("wrote tokens.json")
