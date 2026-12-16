// The words and pictures of the Project Ascent case study, kept from the earlier page.
export const MOVESET = [
  { name: 'Run', desc: 'Acceleration, deceleration, and real air control, not an instant top speed.' },
  { name: 'Jump', desc: 'Coyote time, jump buffering, and variable height baked in from the start.' },
  { name: 'Wall slide + wall jump', desc: 'Run into a wall with speed to catch it.' },
  { name: 'Dash', desc: 'Air dash with landing refresh and momentum handling.' },
  { name: 'Spin', desc: 'Double-tap jump in mid-air for brief hazard invulnerability on a cooldown.' },
  { name: 'Slide, ground pound, wall run, ledge grab, grapple', desc: 'Five more verbs, only some of which claim their own key: the rest derive from inputs the player already knows.' },
  { name: 'Slash + three health cells', desc: 'Slash drones, flip switches and stun chasers. Spikes and drones take one cell, lava takes all three.' },
  { name: 'One-charge abilities', desc: 'Super jump and glide pickups, spent with the ability key.' },
];
export const ACTS = [
  { act: 'Act I: Cinder', levels: 'L1-L5', desc: 'Ends with the Borer: an auto-run over thin tiles on a lava lake while it surfaces behind you.' },
  { act: 'Act II: Scrapyard', levels: 'L6-L10', desc: 'The first levels that rebuild on every death. Ends with the Compactor, a climb up a shaft with a rising flood and falling junk.' },
  { act: 'Act III: Freezer', levels: 'L11-L15', desc: "Ends with the Warden's Mile: an ice corridor, a lantern-carrying Warden and shadow pockets to hide in." },
  { act: 'Act IV: Storm', levels: 'L16-L20', desc: 'Ends with the Tempest: ground-pound the reactor rods while lightning strikes where you stood a moment ago.' },
  { act: 'Act V: Summit Forge', levels: 'L21-L25', desc: 'Ends with Dawn: outrun a collapse across heat vents.' },
  { act: 'Act VI: Underworks', levels: 'L26-L30', desc: 'Ends with the Hive.' },
  { act: 'Act VII: Rift', levels: 'L31-L35', desc: 'Ends with the Rift Warden, a black hole that chases you.' },
  { act: 'Act VIII: Core', levels: 'L36-L40', desc: 'Ends with the Echo exam, which remixes pieces from five of the earlier acts.' },
];
export const BOSSES = [
  { level: 'L5', boss: 'The Borer', format: 'Lava runner' },
  { level: 'L10', boss: 'The Compactor', format: 'Flood climb' },
  { level: 'L15', boss: 'The Warden', format: 'Stealth hunt' },
  { level: 'L20', boss: 'The Tempest', format: 'Lightning arena' },
  { level: 'L25', boss: 'Dawn', format: 'Collapse and heat vents' },
  { level: 'L30', boss: 'The Hive', format: 'Machine level with a chase' },
  { level: 'L35', boss: 'The Rift Warden', format: 'Black hole' },
  { level: 'L40', boss: 'The Echo', format: 'Exam' },
];
export const HEADS: string[] = [
  "A climber, a rotten tower, and levels that re-roll every time you die.",
  "The redesign is still in development. v0.18.0 is the official test release.",
  "Captures from the redesign test builds.",
  "Full kit from level one.",
  "Eight acts, forty levels.",
  "Every fifth level is a boss with its own rules.",
  "More than 100 automated test scripts, and every rolled level is bot-proven.",
  "Windows, macOS, Linux, and browser from one codebase."
];
export const WHAT: string[] = [
  "You fall out of the sky into the Spire, a tower with no ground below it. The way out is a gate at the top that needs 100 cores, and PIP, the AI in your suit, comes along for the climb and is not nice about it. The whole moveset is yours from the first second. Nothing is locked behind progress, and the levels get harder because they ask more of the same tools.",
  "From level 6 on, every death rolls a new version of the level, with different obstacles, pits and timing. A bot plays each roll before you see it, so every level you get can be beaten. You just never get the same one twice. There are also roll codes to replay one roll and a daily set of seeds.",
  "No accounts, no ads and no tracking. The only network traffic is a daily update check that you can turn off, and it never runs in the browser build. The game is free and open source under GPL-3.0."
];
export const STATUS: string[] = [
  "This version of the game is a rebuild of the first one: 40 levels instead of 25, eight boss formats, slash combat, rolled levels, an Endless mode and a new look. The version before it, v0.14.1, is the last build of the old game.",
  "v0.18.0 came out on 18 November 2026 and adds updates inside the game. It is free to play in the browser on itch.io and to download from GitHub. Work toward v1.0.0 continues, and the repo roadmap lists what is done, what is tested and what is still open."
];
export const SHOTS: { src: string; alt: string; caption: string }[] = [
  {
    "src": "/assets/ascent/ascent-01-title.webp",
    "alt": "Project Ascent title screen: a pixel-art city skyline under a purple moon, an astronaut standing on a brick ledge, and a menu with Play, Tutorial, Endless, Story and Quit.",
    "caption": "Title screen"
  },
  {
    "src": "/assets/ascent/ascent-02-borer.webp",
    "alt": "Project Ascent, level 5: a red warning banner reading 'The Borer has surfaced' above an astronaut leaping between thin tiles over a lake of lava.",
    "caption": "Level 5 · The Borer"
  },
  {
    "src": "/assets/ascent/ascent-03-tempest.webp",
    "alt": "Project Ascent, level 20 Tempest: an astronaut in a rainy purple landscape with tall lightning rods and a large banded planet in the sky.",
    "caption": "Level 20 · The Tempest"
  },
  {
    "src": "/assets/ascent/ascent-04-hive.webp",
    "alt": "Project Ascent, level 30 The Hive: a teal floor with three green pools set into the floor above lava, and a counter reading Hive 0 of 6.",
    "caption": "Level 30 · The Hive"
  },
  {
    "src": "/assets/ascent/ascent-05-core.webp",
    "alt": "Project Ascent, level 40 The Core: a red-tinted level with a warning banner reading 'The Echo has found you', a lava pit and two chaser distance markers.",
    "caption": "Level 40 · The Core"
  },
  {
    "src": "/assets/ascent/ascent-06-level-clear.webp",
    "alt": "Project Ascent: the Level 7 Cleared card showing time, attempts and cores, with a line from PIP at the top of the screen.",
    "caption": "Level clear card"
  },
  {
    "src": "/assets/ascent/ascent-07-endless.webp",
    "alt": "Project Ascent, Endless mode stage 1: a stage that mixes lava, ice, spikes and rain, with a best-score counter under the health cells.",
    "caption": "Endless mode"
  },
  {
    "src": "/assets/ascent/ascent-08-pip.webp",
    "alt": "Project Ascent: PIP's suit channel screen, where the player picks STRONG or WEAK mode and sets language and scare levels.",
    "caption": "PIP and the STRONG / WEAK choice"
  },
  {
    "src": "/assets/ascent/ascent-09-character.webp",
    "alt": "Project Ascent settings, Character tab: a preview of the astronaut Trevor with gear options and suit, trim and visor colour swatches.",
    "caption": "Settings · Character"
  }
];
export const MOVE_NOTE: string[] = [
  "{m.desc}"
];
export const BOSS_NOTE: string[] = [
  "Each boss changes what the level asks of you instead of adding a health bar. The Hive on level 30 is still a machine level with a chase, and a format of its own is still to come."
];
export const TESTING: string[] = [
  "Two of these suites exist because an earlier gate proved the wrong thing. test_level_rhythm.gd checks that no jump demands more rise than the player can actually deliver, using an envelope measured from the real controller rather than assumed from a config value: the reachability suite once passed two levels despite both shipping impossible final jumps, because a bot could reach the ledge by wall-jumping off that ledge's own face. That proves a bot can get there, not that the jump is fair.",
  "test_chaser_ledges.gd asserts a chaser stops at a cliff instead of walking into it. Three previous fixes for \"enemies falling\" addressed collision layers and a recovery teleport; none of them checked whether there was ground ahead, which was the actual cause.",
  "The runner also fails a suite on any GDScript parse or compile error, not just a non-zero exit code, since a script that fails to compile otherwise reports zero failures while having asserted nothing at all.",
  "The level generator for the rolled levels has its own proof. Every obstacle's timing window is measured by sweeping the real player physics, no window is narrower than five frames, and a perfect bot has to clear 100 rolls without a hit. The updater has a fake GitHub server that runs 13 failure cases over real HTTP, such as a wrong checksum, a changed byte, a dropped connection and a redirect to another site."
];
export const PLATFORMS: string[] = [
  "Windows ships with a standalone launcher. Since v0.18.0 the game checks GitHub once a day for a newer version, downloads it with a progress bar, compares its SHA-256 against the published checksum, and asks before restarting. If anything fails, the old version keeps working. The check has three modes (Automatic, Notify me and Off) and sends nothing about the player. The web build is playable directly on itch.io.",
  "The macOS and Linux builds are provided, but so far they have only been checked for their file layout, not run, and they have no launcher. Windows needs Windows 10 or 11 (64-bit), about 250 MB of memory and 130 MB of disk. Controller prompts match Xbox, PlayStation or Switch pads. Phones and consoles are not supported."
];
