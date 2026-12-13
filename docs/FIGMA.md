# Figma handoff — Night Build design system (as built)

Verified 2026-12-13: token valid (Figma user: Vishwesh), GLips MCP server
(`figma-developer-mcp`) responds with `get_figma_data` + `download_figma_images`.
It is a **design-to-code (read)** server: it extracts Figma files to code/assets,
it cannot create or draw frames. To design *in* Figma first, open/create a file
in the Figma app and share its URL here; to create a file via REST, share the
team URL (`figma.com/files/team/<team_id>/…`) so a `team_key` can be used.

## Tokens (source: `app/globals.css` @theme)

| Token | Value | Use |
|---|---|---|
| `--color-plum` | `#2A2142` | Dark section ground, top bar |
| `--color-paper` | `#FFF7E6` | Light section ground |
| `--color-sand` | `#F3DFBC` | Shop/ID cards |
| `--color-ink2` | `#15111F` | Ink on light, borders/shadows |
| `--color-dusk` | `#4B3D6E` | Mid plum, scrollbar |
| `--color-lilac` | `#B9AEE6` | Secondary text on plum |
| `--color-night-900/700/500`, `--color-haze` | `#0F1226` `#1B2045` `#2F3670` `#6B5B95` | Night scene layers |
| `--color-spark` / `--color-sun` | `#FFD166` / `#F8CC47` | Sparks, XP, primary accents |
| `--color-signal` / `--color-mint` / `--color-leaf` | `#4ADE9A` / `#74C48C` / `#2F7A5B` | Success, quest-complete |
| `--color-beam` / `--color-sky2` | `#5CC8FF` / `#8ED2F2` | Links, focus ring |
| `--color-tomato` / `--color-orange` | `#E14B3B` / `#F29B38` | Cartridge accents |

Type: **Pixelify Sans** (display/HUD, 400–700), **Figtree** (body), **JetBrains Mono**
(labels/tags, 13px uppercase +0.06em). Display scale: H1 `clamp(64px,9.2vw,176px)`,
H2 `clamp(44px,5vw,96px)`. Section padding 160px desktop / 80px mobile, container 1200px.

Signature pieces (`px-box` = 3px ink border + 6px hard shadow, zero radius):
hero night-rooftop canvas (pinned scroll-walk), cartridge cards (accent grip band,
ridges, number, paper inner box, 5:3 screen), quest-log rows with XP chips,
party cards, sand shop cards, giant-name plum footer with sunrise canvas.

## To use the Figma file once shared

1. Restart OpenCode (loads the figma MCP tools into the session).
2. Paste the Figma file URL here.
3. `get_figma_data` extracts tokens/components → matched against the table above;
   `download_figma_images` pulls any exported assets into `~/Projects/Skills/figma-assets`.
