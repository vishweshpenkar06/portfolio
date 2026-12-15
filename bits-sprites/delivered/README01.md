# Bit's Sprites - delivered

Generated with the scripts in `../tools/` (run `python3 gen_bit.py; python3 gen_chars.py; python3 gen_props.py; python3 gen_bg.py`; output goes to `delivered/`).

## bit-sheet.png - 340x24, 17 frames of 20x24 in one row (feet on bottom edge)
1 idle0, 2 idle1 (blink), 3-6 walk0-3, 7-10 run0-3, 11 jump, 12 fall, 13 land, 14 wave, 15 sit0, 16 sit1, 17 carry.
Frame i starts at x = (i-1)*20. No glow baked into the antenna ball. All poses read fine mirrored.

## Other sheets (frames side by side, left to right)
- ghost-bit.png: 4 frames of 20x24 (walk cycle, translucent cyan, wavy tail instead of legs)
- operator-sheet.png: 3 frames of 24x28 (idle, blink, wave)
- king-pigeon.png: 3 frames of 40x36 (idle, hop, dazed)
- pigeon.png: 2 frames of 16x12 (standing, pecking)
- props-sheet.png + props-sheet.json: individual props; the JSON gives x, y, w, h for each
  (coin0-3, qblock0/1/used, brick, pipe_full, pipe_rim, spark0/1, shroom, star, heart, flagpole, crate)
- bit-portrait.png: 480x560

## Backgrounds
plum-tile, paper-tile, arcade-wall (256x256, seamless), dawn-wide (1920x1080),
skyline-far / skyline-near (1920x540, transparent sky), castle (512x256, transparent).
Backgrounds are drawn on a 4x-coarser grid, so their pixels are 4x4 blocks.

Priority 4 (project screenshots) is skipped: the brief says real ones already exist in public/projects/.
