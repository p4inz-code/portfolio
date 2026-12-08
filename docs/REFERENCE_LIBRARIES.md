# Reference libraries: assets and UI motion

*Written 2026-12-08. Licences and facts were looked up on the web the same day (sources at the end). A licence
can change, so read the project's own licence page before you adopt anything. This is a list to build from.
It is not a list to copy a look from, and nothing here is installed.*

Where it fits: `docs/REDESIGN_PLAN_2026-12.md` (section 5, tools). The rules that apply to every item are in
`P4INZ_RULES.md`: rule 1 (our own controls), rule 2 (no template look, no stock icon pack used as it comes),
rule 11 (reduce motion, keyboard use, contrast).

## The ten

| # | Library | Good for | Licence (checked) | Things to know |
|---|---|---|---|---|
| 1 | **GSAP** with ScrollTrigger and SplitText | The most complete timeline and scroll tool. Precise sequencing | Free for everyone under the "Standard No Charge" licence since Webflow made it free in 2025, plugins included | The licence needs written permission for use in a tool that lets people make visual animations without code, if it competes with Webflow. Not our case, but read it |
| 2 | **Motion** (motion.dev, formerly Framer Motion) | `animate`, `scroll` and `inView` for plain JavaScript, React or Vue. Small and fast | MIT for the core library | Some add-ons (Motion+) are paid. The core is free. Its scroll helper uses the browser's scroll timelines where they exist |
| 3 | **Lenis** | Smooth scrolling | MIT | Smooth scroll changes how the page scrolls. It can fight with the browser's own scroll-linked animation and with assistive tech. Test before using, and keep it off for reduced motion |
| 4 | **Anime.js v4** | Small timelines, stagger, an `onScroll` observer | MIT | Tree-shakeable modules. Check the current `onScroll` names in its docs before writing code |
| 5 | **Theatre.js** | Designing motion visually, then shipping the result | Core is Apache 2.0. The studio editor is AGPL 3.0 | Ship only `@theatre/core` in the page. The editor is a design-time tool, and its AGPL terms should not reach visitors. Confirm in the repo |
| 6 | **Rive** runtimes | Interactive, state-driven vector animation, small files | Runtimes are MIT | The `.riv` format and editor are controlled by Rive. The runtimes are open |
| 7 | **dotLottie / Lottie** | Linear animations from After Effects: loaders, marks, small moments | dotLottie spec and players are MIT | A huge ecosystem. Best for linear pieces. Rive is better when the animation reacts to input |
| 8 | **Lucide** | Icons as raw material to redraw | ISC (a few icons are MIT) | Rule 2: not to be used as it comes. Use it to study a consistent 24px grid and stroke, then draw our own |
| 9 | **Phosphor Icons** | Icons with six weights, as raw material | MIT | Same rule. Useful to study how one icon changes across Thin, Regular, Bold and Fill |
| 10 | **Fontsource** | Self-hosting open fonts from npm, version-locked | Each font has its own licence, most are SIL Open Font License | Matches the plan to serve every font from our own files. Check each font's licence before shipping |

## Not libraries, but already on the list

- **CSS scroll-driven animations and the View Transitions API.** Browser features, no download. The site already
  uses scroll timelines. The rule from the audit: scroll-linked keyframes animate `opacity` and `transform` only.
  Check support on caniuse before relying on a newer feature.

## How to use this list

1. Start from the question, not the library: "what must this theme's motion do?"
2. Prefer the browser's own features first, then the smallest library that does the job.
3. A library goes in only if it passes: licence read, size measured, reduced motion respected, keyboard use intact, no change to the scroll that makes it judder.
4. Anything chosen is written into the plan's decisions log with the reason.

## Sources (web search, 2026-12-08)

- GSAP free: [Webflow announcement](https://webflow.com/blog/gsap-becomes-free), [GSAP pricing](https://gsap.com/pricing/), [the standard licence](https://gsap.com/community/standard-license/)
- Motion: [motion.dev](https://motion.dev), [quick start](https://motion.dev/docs/quick-start), [repository](https://github.com/motiondivision/motion)
- Lenis: [repository](https://github.com/darkroomengineering/lenis), [npm](https://npmjs.com/package/lenis)
- Anime.js: [documentation](https://animejs.com/documentation/getting-started), [onScroll](https://animejs.com/documentation/events/onscroll)
- Theatre.js: [repository](https://github.com/theatre-js/theatre), [@theatre/studio on npm](https://npmjs.com/package/@theatre/studio)
- Rive and Lottie: [Rive runtimes](https://rive.app/docs/runtimes), [LottieFiles on Rive](https://lottiefiles.com/blog/lottie-animations/lottiefiles-or-rive), [dotLottie](https://lottiefiles.com/dotlottie)
- Icons: [Lucide licence](https://lucide.dev/license), [icon library comparison](https://dev.to/svgicons/lucide-vs-tabler-vs-phosphor-which-free-icon-set-fits-your-ui-4ocl)
- Fonts: [Fontsource docs](https://fontsource.org/docs)

Several comparisons above come from the vendors themselves. Treat their claims about each other as positioning.
