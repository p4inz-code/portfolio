# 3D asset brief for the Home workspace

*Written 2026-12-08. These are **targets to test**, not final limits. The first prototype measures them on the owner's
machine and on a phone, and the numbers here are changed to match what was measured. The owner makes the assets
from this brief and hands them over, and the site is wired up around them.*

Fits `docs/REDESIGN_PLAN_2026-12.md` section 13 (moments M1 and the desk) and the owner's decisions in section 12.

## What is needed

One scene: a desk seen from the front and slightly above, with objects on it. It is the large live panel on Home.
It must also render as a still image for phones and for reduce motion.

| # | Asset | Notes |
|---|---|---|
| 1 | Desk and room corner | One desk surface, a wall behind. No clutter beyond the listed objects |
| 2 | Monitors, five | One per featured project: Kanvaz, Pursue OS, Project Ascent, Painz Browser and MINK. Plain screen planes with no bezel branding. The site puts the real capture on each screen as a texture, so the screen is a flat quad with clean UVs |
| 3 | Keyboard and a drawing tablet | Generic, no brand marks |
| 4 | A mug and a lamp | Generic |
| 5 | A pixel figure from Project Ascent | A sprite from the game's real art, built as a thin voxel or flat card. The owner approves the exact sprite first |
| 6 | A small render of one project | From the owner's own 3D work, on a shelf or a monitor stand |
| 7 | A perch for Kany | A flat space on the desk where a cat sits. Kany itself is a separate SVG or 3D character, decided after its sketches |

## Format and size targets

| Item | Target | Why |
|---|---|---|
| File format | glTF binary (`.glb`), one file for the scene and one per swappable object | Opens in every library and in Blender without conversion |
| Mesh compression | Meshopt or Draco, applied at export | Smaller download. The site loads the decoder from its own files |
| Triangles, whole scene | Under 60,000 | A mid laptop holds 60 fps. Measured in the prototype |
| Triangles, any one object | Under 15,000 | Keeps swaps cheap |
| Textures | Maximum 1024 px for objects, 2048 px for the desk and the wall. WebP or KTX2 | Memory on weak GPUs |
| Total scene download | Under 1.5 MB on the full tier, under 600 KB on the light tier | The home 3D must stay in the owner's 250 KB and 500 KB extra tiers once shared code is counted, so the heavy files load after first paint and only on a capable device. These totals are the part most likely to change |
| Materials | Standard PBR (base colour, roughness, metal, normal). No custom shaders in the file | The site adds its own look in code |
| Lights | None baked as the only light. Bake only soft ambient occlusion into a texture. The site lights the scene | Light colour follows the chosen palette, so it cannot be baked |
| Animation in the file | None needed. The site animates objects in code | Fewer assets to keep |

## Scene rules

- Units: metres. Z up in Blender, exported with Y up. Scale applied. Origin at the object's base centre.
- Names: `desk`, `monitor_kanvaz`, `monitor_pursue`, `monitor_ascent`, `monitor_painz`, `monitor_mink`, `keyboard`, `tablet`, `mug`, `lamp`, `pixel_figure`, `render_shelf`, `kany_perch`. The site looks objects up by name, so spelling matters.
- Each monitor's screen is its own mesh named `screen_<project>` with one material, UVs filling 0 to 1, aspect 16:9.
- No lights, cameras or empties in the export, except one empty named `camera_home` for the starting view and one named `camera_focus_<project>` per monitor, used for the push-in when a monitor is clicked.
- Keep the real asset and its source `.blend` in the owner's folder. The site repo only gets the `.glb` files.

## Style references

Still to be agreed. The owner decides the look of the desk before any modelling: low poly or detailed, clean or lived in,
and the colour of the desk (it follows the palette). Until then, assets can be modelled in neutral grey.

## Two desk variants

The owner wants to compare a clean stylised desk and a low poly desk with a pixel art accent. The same names and
scale apply to both. Either make two sets, or one desk with the second look as a swappable material set.

## What the stills need

One 16:9 render of the full scene from `camera_home` at 2400 px wide, one of each monitor close-up. The phone shows the
first. Rendering the stills from the same scene keeps phone and desktop looking like one place.

## Checks before handing over

1. Opens in Blender and in a glTF viewer with no missing textures.
2. Triangle counts under the targets above. The owner can read them from Blender's statistics overlay.
3. Names match this list.
4. No brand marks or copyrighted objects.
5. Screens show a flat test image, so the wiring can be checked.
