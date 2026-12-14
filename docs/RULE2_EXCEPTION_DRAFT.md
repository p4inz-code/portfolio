# Draft: one line for rule 2 in P4INZ_RULES.md

*Written 2026-12-08. This is a draft for the owner and the head developer to approve. `P4INZ_RULES.md` has not been
changed.*

## Why

Rule 2 bans the look of a template: frosted glass, glow, gradients, pill buttons, even rounding and so on. The owner
has asked for a metallic, blurred material across the site (Violet and Saffron with a brushed metal texture). That is
a gradient and a blur by appearance, so it conflicts with the rule as worded, even though it is made differently from
the template version of the same thing.

## What is different about it

| Template version (still banned) | This material (proposed to allow) |
|---|---|
| CSS `backdrop-filter` frosted glass on cards | No cards are blurred. Nothing blurs what is behind it |
| CSS `linear-gradient` blobs and glow shadows | A shader draws noise based metal: broad soft shapes, fine brush streaks, a moving highlight and grain |
| Neon glow on text, buttons and icons | No glow anywhere. The only light is a thin line and the material's own highlight |
| One stock gradient reused on every page | The material is built from the page's palette and is the same family on every page, with a different mood per chapter |

## Proposed wording, to add under rule 2

> **Allowed: a generated material.** One brushed, blurred metal texture, drawn by a shader behind the page and built
> from the page palette, with fine grain. It is a surface, not an effect. Still banned: `backdrop-filter` and any
> frosted glass, glow or neon, CSS gradient blobs, and a stock gradient used as decoration. The material must stay
> readable (text contrast measured on the darkest and lightest part of it), must stop when motion is reduced or paused,
> and must have a flat colour fallback when WebGL is missing.

## Checks that would back it

- The Rule 2 lint (planned) still fails on `backdrop-filter`, glow shadows and gradient blobs. It would whitelist the one shader.
- Contrast is measured against the lightest and darkest pixel of the material, not only the base colour.
- Reduce motion and the pause switch freeze the shader on one frame.
- With WebGL off, the page shows the flat palette background.
