"""Generate local demo posters (SVG) for the seeded GameTops catalog.

Real posters come from RAWG when the import script is used. These files keep
the demo mode self-contained and visually complete without external requests.
"""

from pathlib import Path
from xml.sax.saxutils import escape

OUT = Path(__file__).resolve().parent.parent / "public" / "posters"
OUT.mkdir(parents=True, exist_ok=True)

GAMES = [
    ("witcher-3", ["THE WITCHER", "3: WILD HUNT"], "2015", "RPG", "#7f1d1d", "#170d0d", "#f5d0a9", 0),
    ("cyberpunk-2077", ["CYBERPUNK", "2077"], "2020", "RPG", "#eab308", "#082f49", "#fef08a", 1),
    ("red-dead-2", ["RED DEAD", "REDEMPTION II"], "2018", "ACTION", "#991b1b", "#1c1917", "#fde68a", 2),
    ("gta-5", ["GRAND THEFT", "AUTO V"], "2013", "ACTION", "#166534", "#0f172a", "#fda4af", 3),
    ("elden-ring", ["ELDEN", "RING"], "2022", "SOULSLIKE", "#a16207", "#14210f", "#fde68a", 4),
    ("god-of-war", ["GOD OF WAR"], "2018", "ACTION", "#1d4ed8", "#1e1b4b", "#fca5a5", 0),
    ("god-of-war-ragnarok", ["GOD OF WAR", "RAGNARÖK"], "2022", "ACTION", "#0e7490", "#172554", "#bae6fd", 1),
    ("last-of-us-2", ["THE LAST OF US", "PART II"], "2020", "ACTION", "#3f6212", "#141a12", "#d9f99d", 2),
    ("portal-2", ["PORTAL 2"], "2011", "PUZZLE", "#ea580c", "#082f49", "#fdba74", 3),
    ("hades", ["HADES"], "2020", "ROGUELIKE", "#b91c1c", "#1c0a0a", "#fcd34d", 4),
    ("hollow-knight", ["HOLLOW", "KNIGHT"], "2017", "METROIDVANIA", "#1e40af", "#080b14", "#93c5fd", 0),
    ("dark-souls-3", ["DARK SOULS", "III"], "2016", "SOULSLIKE", "#78350f", "#171412", "#fdba74", 1),
    ("sekiro", ["SEKIRO", "SHADOWS", "DIE TWICE"], "2019", "ACTION", "#9f1239", "#1c0a12", "#fecdd3", 2),
    ("bloodborne", ["BLOODBORNE"], "2015", "SOULSLIKE", "#52525b", "#0c0a0e", "#fca5a5", 3),
    ("death-stranding", ["DEATH", "STRANDING"], "2019", "ADVENTURE", "#0f766e", "#0b1a1a", "#99f6e4", 4),
    ("control", ["CONTROL"], "2019", "ACTION", "#b91c1c", "#171717", "#f5f5f4", 0),
    ("disco-elysium", ["DISCO", "ELYSIUM"], "2019", "RPG", "#c2410c", "#0f172a", "#fdba74", 1),
    ("baldurs-gate-3", ["BALDUR'S", "GATE 3"], "2023", "RPG", "#7e22ce", "#1e102b", "#fde68a", 2),
    ("divinity-os2", ["DIVINITY", "ORIGINAL SIN II"], "2017", "RPG", "#a16207", "#1c1308", "#fef3c7", 3),
    ("mass-effect-2", ["MASS", "EFFECT 2"], "2010", "RPG", "#1d4ed8", "#090f22", "#fdba74", 4),
    ("bioshock-infinite", ["BIOSHOCK", "INFINITE"], "2013", "SHOOTER", "#0284c7", "#0c1a24", "#fef3c7", 0),
    ("doom-eternal", ["DOOM", "ETERNAL"], "2020", "SHOOTER", "#15803d", "#160b0b", "#fca5a5", 1),
    ("half-life-2", ["HALF-LIFE 2"], "2004", "SHOOTER", "#c2410c", "#1c1917", "#fed7aa", 2),
    ("minecraft", ["MINECRAFT"], "2011", "SANDBOX", "#4d7c0f", "#1c2a12", "#d9f99d", 3),
    ("stardew-valley", ["STARDEW", "VALLEY"], "2016", "SIMULATION", "#65a30d", "#14210f", "#fef08a", 4),
    ("celeste", ["CELESTE"], "2018", "PLATFORMER", "#db2777", "#1e0a1c", "#fbcfe8", 0),
    ("ori-wotw", ["ORI AND THE", "WILL OF THE WISPS"], "2020", "METROIDVANIA", "#0891b2", "#140f2b", "#c4b5fd", 1),
    ("cuphead", ["CUPHEAD"], "2017", "RUN & GUN", "#b45309", "#1c1208", "#fef3c7", 2),
    ("re4-remake", ["RESIDENT EVIL", "4 REMAKE"], "2023", "HORROR", "#7f1d1d", "#160d0d", "#fecaca", 3),
    ("silent-hill-2", ["SILENT HILL", "2 REMAKE"], "2024", "HORROR", "#64748b", "#111827", "#e2e8f0", 4),
    ("alan-wake-2", ["ALAN", "WAKE 2"], "2023", "HORROR", "#991b1b", "#0c0a14", "#fda4af", 0),
    ("ghost-of-tsushima", ["GHOST OF", "TSUSHIMA"], "2020", "ACTION", "#b91c1c", "#17110f", "#fef3c7", 1),
    ("horizon-fw", ["HORIZON", "FORBIDDEN WEST"], "2022", "ACTION", "#c2410c", "#0d1b1e", "#99f6e4", 2),
    ("spider-man", ["MARVEL'S", "SPIDER-MAN"], "2018", "ACTION", "#dc2626", "#0c1428", "#bfdbfe", 3),
    ("returnal", ["RETURNAL"], "2021", "ROGUELIKE", "#6d28d9", "#071c22", "#67e8f9", 4),
    ("ratchet-rift-apart", ["RATCHET & CLANK", "RIFT APART"], "2021", "PLATFORMER", "#7e22ce", "#1c1208", "#fdba74", 0),
    ("it-takes-two", ["IT TAKES", "TWO"], "2021", "CO-OP", "#1d4ed8", "#1e0a1c", "#fbcfe8", 1),
    ("vampire-survivors", ["VAMPIRE", "SURVIVORS"], "2022", "ROGUELIKE", "#5b21b6", "#1c1208", "#fde68a", 2),
    ("balatro", ["BALATRO"], "2024", "ROGUELIKE", "#b91c1c", "#0b1a2b", "#fca5a5", 3),
    ("outer-wilds", ["OUTER", "WILDS"], "2019", "ADVENTURE", "#c2410c", "#0b1a2b", "#fdba74", 4),
]

MOTIFS = ["rings", "diagonal", "orb", "grid", "shard"]


def split_fit(lines):
    """Estimate Arial Black width and keep long lines inside the 504px safe area."""
    longest = max(len(line) for line in lines)
    return max(38, min(78, int(520 / (longest * 0.64))))


def motif_svg(kind, accent):
    if kind == "rings":
        return f"""
        <g fill="none" stroke="{accent}" stroke-width="2" opacity=".55">
          <circle cx="460" cy="285" r="120"/><circle cx="460" cy="285" r="178"/>
          <circle cx="460" cy="285" r="238" opacity=".35"/>
          <circle cx="460" cy="285" r="310" opacity=".18"/>
        </g>"""
    if kind == "diagonal":
        return f"""
        <g stroke="{accent}" stroke-width="3" opacity=".35">
          <path d="M-80 610 L680 20"/><path d="M-40 700 L720 110"/>
          <path d="M0 790 L760 200"/><path d="M40 880 L800 290"/>
        </g>"""
    if kind == "orb":
        return f"""
        <circle cx="300" cy="330" r="205" fill="{accent}" opacity=".16"/>
        <circle cx="300" cy="330" r="150" fill="none" stroke="{accent}" stroke-width="2" opacity=".55"/>
        <path d="M95 460 Q300 600 505 460" fill="none" stroke="{accent}" stroke-width="2" opacity=".3"/>"""
    if kind == "grid":
        return f"""
        <g stroke="{accent}" stroke-width="1" opacity=".28">
          {"".join(f'<path d="M{x} 0 V620"/>' for x in range(60, 601, 60))}
          {"".join(f'<path d="M0 {y} H600"/>' for y in range(60, 621, 60))}
        </g>"""
    return f"""
      <g fill="{accent}" opacity=".3">
        <path d="M420 120 L600 360 L420 600 L240 360 Z"/>
        <path d="M420 210 L535 360 L420 510 L305 360 Z" fill="#000" opacity=".35"/>
      </g>"""


def make_poster(slug, lines, year, genre, accent, bg, soft, motif_index):
    size = split_fit(lines)
    line_height = size * 1.03
    block_height = len(lines) * line_height
    base_y = 742 - block_height + size * 0.82
    title_svg = "".join(
        f'<text x="48" y="{base_y + i * line_height:.1f}" font-family="Arial Black, Arial, sans-serif" '
        f'font-size="{size}" font-weight="900" letter-spacing="-2.2" fill="#f8fafc">{escape(line)}</text>'
        for i, line in enumerate(lines)
    )
    motif = motif_svg(MOTIFS[motif_index], soft)
    return f"""<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900" role="img" aria-label="{escape(' '.join(lines))}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="{bg}"/><stop offset="1" stop-color="#05070b"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="30%" r="72%">
      <stop offset="0" stop-color="{accent}" stop-opacity=".55"/>
      <stop offset=".55" stop-color="{accent}" stop-opacity=".08"/>
      <stop offset="1" stop-color="{accent}" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="fade" x1="0" y1="0" x2="0" y2="1">
      <stop offset=".45" stop-color="#05070b" stop-opacity="0"/>
      <stop offset="1" stop-color="#05070b" stop-opacity=".92"/>
    </linearGradient>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope=".16"/></feComponentTransfer>
    </filter>
  </defs>
  <rect width="600" height="900" fill="url(#bg)"/>
  <rect width="600" height="900" fill="url(#glow)"/>
  {motif}
  <rect y="420" width="600" height="480" fill="url(#fade)"/>
  <rect width="600" height="900" filter="url(#grain)" opacity=".4"/>
  <g font-family="Arial, sans-serif" fill="#f8fafc">
    <text x="48" y="62" font-size="14" font-weight="700" letter-spacing="4" opacity=".72">GAMETOPS / SELECTION</text>
    <text x="48" y="108" font-size="12" font-weight="700" letter-spacing="3" fill="{soft}">{escape(genre.upper())}</text>
    <text x="48" y="842" font-size="14" font-weight="700" letter-spacing="3" opacity=".5">{escape(year)} · {escape(genre.upper())}</text>
  </g>
  {title_svg}
  <rect x="48" y="858" width="64" height="4" fill="{accent}"/>
  <text x="552" y="62" text-anchor="end" font-family="Arial, sans-serif" font-size="12" font-weight="700" letter-spacing="2" opacity=".55">GT</text>
</svg>
"""


for game in GAMES:
    slug, lines, year, genre, accent, bg, soft, motif = game
    (OUT / f"{slug}.svg").write_text(
        make_poster(slug, lines, year, genre, accent, bg, soft, motif),
        encoding="utf-8",
    )

print(f"Generated {len(GAMES)} posters in {OUT}")
