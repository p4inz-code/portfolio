# Tech stack for the 3D workspace and the scroll walkthrough

*Written 2026-12-08 after the owner asked which stack fits "3D plus a scroll triggered 3D walkthrough". It replaces the
short stack note in section 13.4 of `docs/REDESIGN_PLAN_2026-12.md`, which was written before the walkthrough was
asked for. Sizes marked "estimate" have not been measured and are checked in the prototype.*

## Recommendation

| Layer | Choice | Why |
|---|---|---|
| Site framework | **Astro 5**, kept | Static pages with real HTML text (search engines, screen readers and the chat all read it), almost no JavaScript on pages that need none, data files untouched. The 3D is a client module loaded only on Home |
| 3D engine | **three.js**, plain JavaScript, version pinned, imports kept to what is used | The standard, the largest ecosystem, and stable enough to pin for two years. Estimate: 150 to 250 KB gzipped depending on what is imported |
| Walkthrough driver | **Our own small scroll driver** (as in prototype 02): the page height sets progress, progress is smoothed, the camera follows a path | About 40 lines, no dependency, native scroll stays native so keyboard, touch and reduce motion keep working |
| Pinned DOM timelines (only if needed) | **GSAP ScrollTrigger** | Free under GSAP's standard licence (plugins included since 2025, read the licence text before shipping). Only for pinned text, not for the 3D camera |
| Smooth scrolling | **Not used** | A library like Lenis changes how the page scrolls and fights assistive tech. Our own smoothing of the camera gives the soft feel without touching the scroll |
| Camera authoring | **Keyframes in code** now. Theatre.js (core, Apache 2.0) only if hand tuning becomes painful | Fewer moving parts |
| Models | **Blender, exported as `.glb`**, meshopt compressed, textures as WebP or KTX2 | Matches the asset brief the owner is working from. `gltf-transform` does the compression |
| Lighting and look | Lights and colours set in code from the chosen palette | Light and dark rooms must follow the theme, so light cannot be baked |
| Post processing | **None** at first | Each effect costs frames. Add only after measuring |
| Fallbacks | Light tier, still image, and a plain page | The tier rule in the plan. Phones always get the still |

## What the prototype already proves

`demo/02/` is **raw WebGL with no library at all**: 100,000 points, a portrait that assembles behind the curtain, the
cursor pushing points away, and a camera that flies through the portrait into a corridor with five monitor frames
as you scroll. It runs in a plain browser with no build step. This shows the look and the scroll feel are reachable.
It does not show models, lighting, textures or loading, which is what three.js is for.

## Why not the alternatives

| Option | Why not |
|---|---|
| React Three Fiber | Adds React and its release cycle for one page of 3D. It works against the two year goal |
| Babylon.js | A good engine, but larger, and the ecosystem and examples are smaller for this kind of site |
| Spline | Hosted and proprietary: a third party request, a CSP problem, a service that can change or close |
| Unity or Unreal for web | Download sizes in the tens of megabytes, slow start, poor on phones |
| WebGPU | Not in every current browser. Fine as a later upgrade, not as the base for a site meant to last |
| A rewrite in SvelteKit, Next or Nuxt | No gain for the 3D, adds a runtime and a migration. Only worth it if the site needed logins, a database or server rendering. It does not |

## Real costs and risks (stated plainly)

1. **Jitter is the owner's known complaint, and a WebGL walkthrough runs on the main thread.** CSS scroll animations were smooth only when compositor friendly. WebGL is not compositor driven, so smoothness depends on frame time. Mitigation: render from `requestAnimationFrame` only, read the scroll position once per frame, keep a frame time governor that lowers point count and pixel ratio when frames run long, keep the walkthrough on Home only, and measure on the owner's machine before calling it done.
2. **Content security policy.** Compressed models and textures use WebAssembly and sometimes workers. That needs `'wasm-unsafe-eval'` in `script-src` and possibly `worker-src blob:` in `public/_headers`. It is a real loosening of the policy, small and specific, and it needs the owner's word.
3. **Assets are the schedule.** Each walkthrough stop needs modelled content. One continuous scene with a camera on a path is cheaper than separate rooms. The brief in `docs/3D_ASSET_BRIEF.md` covers the desk. A corridor, rooms or a city need more.
4. **Accessibility.** The canvas is decoration (`aria-hidden`). The real content stays in the HTML. Keyboard users get Previous and Next project buttons and a Skip walkthrough link. Reduce motion replaces the flight with plain jumps between stops. All of this is in the plan's checks.
5. **Memory and heat on weak devices.** The tier rule, the still image on phones and a cap on pixel ratio.
6. **Staying final for two years.** three.js releases often and sometimes breaks old code. Pin the version, commit the lock file, and upgrade only on purpose.
7. **Transitions between pages.** Home holds the walkthrough. The case study pages are separate pages with their own lighter entrances. If one canvas should survive page changes, Astro's view transitions can keep it (`transition:persist`), at the cost of some complexity.

## Decisions this needs from the owner (asked in chat)

- Whether the walkthrough is only on Home, or also inside each case study.
- How much of the walkthrough is one continuous scene versus separate scenes.
- Approval to loosen the content security policy for compressed assets, when the build reaches that step.
