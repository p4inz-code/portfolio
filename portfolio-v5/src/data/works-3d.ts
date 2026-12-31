/**
 * The 3D and VFX pieces on /3d, newest first. Adding a piece is one entry here plus its files in
 * public/assets/3d/<slug>/ (the steps are in docs/3D_ASSETS.md). Nothing here is filled in by guesswork: the title, the tools,
 * the hours and the line about what is real come from the owner with the files. A test checks that every file named here
 * exists, so a piece cannot go live with a missing picture.
 */
/** a picture as it came from the owner: one base name in several widths, <base>-<width>.webp */
export interface Picture3D {
  base: string;
  caption: string;
  alt: string;
  width: number;
  height: number;
  sizes: number[];
  /** a turntable of this picture's object, MP4 (H.264), no sound; the page plays it only when someone presses play */
  turn?: string;
}
export interface Work3D {
  slug: string;
  title: string;
  year: string;
  /** one plain line: what it is */
  line: string;
  /** the owner's own text for the piece, paragraph by paragraph */
  text: string[];
  /** true facts the owner gave with the files, nothing worked out here */
  facts: string[];
  tools: string[];
  /** what the pictures are, for search engines, e.g. 'Digital 3D, Blender renders' */
  medium?: string;
  /** real products used for size and shape; text links only, never their logos */
  references?: { name: string; href: string }[];
  poster: Picture3D;
  pictures: Picture3D[];
  /** 1200 by 630 share picture */
  share?: string;
  /** a short loop or shot, optional: MP4 (H.264) and WebM, no sound */
  video?: { mp4: string; webm: string };
  /** the piece on ArtStation */
  artstation?: string;
  /** the project page in parts: a heading and the pictures under it, by base name; every picture sits in one part */
  groups?: { title: string; bases: string[] }[];
}

/** where a picture's files are, and its srcset */
export const picSrc = (slug: string, p: Picture3D, w = p.sizes[p.sizes.length - 1]) =>
  `/assets/3d/${slug}/${p.base}-${w}.webp`;
export const picSet = (slug: string, p: Picture3D) => p.sizes.map((w) => `${picSrc(slug, p, w)} ${w}w`).join(', ');

export const WORKS_3D: Work3D[] = [
  {
    slug: 'website-objects',
    title: 'Website objects',
    year: '2026',
    line: 'Thirteen small objects for the pages of this site, each one made from what its page is about.',
    text: [
      "Every page of this site has a small 3D object at the top: a letter on Contact, a server rack on Status, a laptop and a phone in the BeamDrop room on the Work page. These are the twelve models behind them, and a thirteenth, the studio's mark: the broken disc.",
      'Each one comes in two versions. A very simple cage of flat parts is what the site draws live, in its own colours. The textured model is what these pictures and turntables show.',
      'Art direction by Atharva Patil. Models and textures built by Claude, an AI assistant, with Python scripts in Blender. No image generator and no downloaded models were used.',
    ],
    facts: [
      'Thirteen objects, each made at its real size in centimetres.',
      "The live cages have 30 to 137 faces each, and every part is closed and convex, so the site's own small 3D engine can draw it.",
      'The pictures and turntables are renders from Blender 5.2.1.',
    ],
    tools: ['Blender'],
    medium: 'Digital 3D, Blender renders',
    poster: {
      base: 'website-objects-overview',
      caption: 'All thirteen objects together.',
      alt: 'The thirteen website objects in violet, cream and yellow: a broken disc, app cards, a laptop and phone, paper sheets, a tower, a sphere and shield, a server rack, a letter, a cup, a sketchbook, a studio light and camera, three tools and a resume.',
      width: 1920,
      height: 1152,
      sizes: [640, 1280, 1920],
    },
    pictures: [
      {
        base: 'website-objects-kanvaz',
        caption: 'Kanvaz: four cards and the toolbar.',
        alt: 'Kanvaz: four cards and the toolbar, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-kanvaz-turn.mp4',
      },
      {
        base: 'website-objects-beamdrop',
        caption: 'BeamDrop: a laptop, a phone and three packets between them.',
        alt: 'BeamDrop: a laptop, a phone and three packets between them, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-beamdrop-turn.mp4',
      },
      {
        base: 'website-objects-mink',
        caption: 'MINK: five sheets above the one block they become.',
        alt: 'MINK: five sheets above the one block they become, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-mink-turn.mp4',
      },
      {
        base: 'website-objects-ascent',
        caption: 'Project Ascent: six platforms and a climber.',
        alt: 'Project Ascent: six platforms and a climber, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-ascent-turn.mp4',
      },
      {
        base: 'website-objects-browser',
        caption: 'Painz Browser: a sphere, a small octahedron and a shield.',
        alt: 'Painz Browser: a sphere, a small octahedron and a shield, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-browser-turn.mp4',
      },
      {
        base: 'website-objects-status',
        caption: 'Status: a rack with five drawers and five lights.',
        alt: 'Status: a rack with five drawers and five lights, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-status-turn.mp4',
      },
      {
        base: 'website-objects-letter',
        caption: 'Contact: an envelope and a paper plane.',
        alt: 'Contact: an envelope and a paper plane, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-letter-turn.mp4',
      },
      {
        base: 'website-objects-cup',
        caption: 'Support: a cup on a saucer.',
        alt: 'Support: a cup on a saucer, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-cup-turn.mp4',
      },
      {
        base: 'website-objects-sketchbook',
        caption: 'About: a sketchbook and a pencil.',
        alt: 'About: a sketchbook and a pencil, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-sketchbook-turn.mp4',
      },
      {
        base: 'website-objects-studio',
        caption: '3D and VFX: a studio light and a film camera.',
        alt: '3D and VFX: a studio light and a film camera, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-studio-turn.mp4',
      },
      {
        base: 'website-objects-tools',
        caption: 'Services: a keyboard key, a sculpted head and a pen.',
        alt: 'Services: a keyboard key, a sculpted head and a pen, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-tools-turn.mp4',
      },
      {
        base: 'website-objects-resume',
        caption: 'Resume: three sheets and a clip.',
        alt: 'Resume: three sheets and a clip, rendered on a lilac background.',
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-resume-turn.mp4',
      },
      {
        base: 'website-objects-disc',
        caption: "The broken disc, the studio's mark, in 11 pieces that come apart.",
        alt: "The broken disc, the studio's mark, in 11 pieces that come apart, rendered on a lilac background.",
        width: 1920,
        height: 1440,
        sizes: [640, 1280, 1920],
        turn: '/assets/3d/website-objects/website-objects-disc-turn.mp4',
      },
    ],
    share: '/assets/3d/website-objects/share.jpg',
    groups: [
      { title: 'In the Work page rooms', bases: ['kanvaz', 'beamdrop', 'mink', 'ascent', 'browser'] },
      {
        title: 'On the other pages',
        bases: ['status', 'letter', 'cup', 'sketchbook', 'studio', 'tools', 'resume'],
      },
      { title: "The studio's mark", bases: ['disc'] },
    ].map((x) => ({ ...x, bases: x.bases.map((b) => `website-objects-${b}`) })),
  },
  {
    slug: 'studio-suite',
    title: 'Studio Suite',
    year: '2026',
    line: 'A gaming room and server rig, built as low poly and high poly in Blender.',
    text: [
      "This is my studio's office and my own room in one place. It has a stream desk, a bed, a coffee corner and a server room behind glass.",
      "Most of the work went into the PC on the wall. It's a water cooled fish tank build with our logo, a broken disc, in the middle. The motherboard, fans and tubes are close to real sizes. The disc isn't. A real one is 12 cm wide and mine is 50, because I wanted you to see it first.",
      'The idea and the starting model are mine, and I decided what to change along the way. Claude, an AI assistant, built most of the models and textures with Python scripts in Blender. No image generator was used.',
    ],
    facts: [
      'Low poly: 35,839 quads. High poly: 1,434,025 quads. Repeated parts are counted once.',
      'The pictures come from the Blender viewport. They are not renders.',
      'Made in Blender, 2026.',
    ],
    tools: ['Blender'],
    medium: 'Digital 3D, Blender viewport captures',
    references: [
      { name: 'Gaming chair: Secretlab Titan Evo', href: 'https://secretlab.co/pages/titan-evo-2022-series' },
      { name: 'Microphone: Shure SM7B', href: 'https://www.shure.com/en-US/products/microphones/sm7b' },
      {
        name: 'Mouse: Logitech G Pro X Superlight',
        href: 'https://www.logitech.com/en-ch/shop/p/pro-x-superlight-wireless-mouse',
      },
      {
        name: 'Key lights: Elgato Key Light',
        href: 'https://help.elgato.com/hc/en-us/articles/360028047291-Key-Light-Technical-Specifications',
      },
      {
        name: 'Graphics card: ASUS TUF RTX 5070 Ti White',
        href: 'https://www.asus.com/uk/motherboards-components/graphics-cards/tuf-gaming/tuf-rtx5070ti-o16g-white-gaming/',
      },
    ],
    poster: {
      base: 'studio-suite-whole-suite',
      caption: 'The whole room',
      alt: 'The whole room: a stream desk under the wall PC, a gaming chair, the glass server room and two lounge chairs.',
      width: 1920,
      height: 1080,
      sizes: [640, 1280, 1920],
    },
    pictures: [
      {
        base: 'studio-suite-whole-suite',
        caption: 'The whole room',
        alt: 'The whole room: a stream desk under the wall PC, a gaming chair, the glass server room and two lounge chairs.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-wall-pc',
        caption: 'The wall PC with our broken disc inside',
        alt: 'A wide glass PC case on a walnut wall. A cracked purple disc fills the middle, with a motherboard, a white graphics card, water tubes and three fans around it.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-stream-desk',
        caption: 'Stream desk, with the PC right above it',
        alt: 'A curved monitor between two upright screens on a walnut desk, with speakers, a microphone and the wall PC above.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-broken-disc',
        caption: 'The disc is 11 loose pieces, so I can break it apart when I animate it',
        alt: 'Close view of the purple disc in eleven pieces, with scratches and gaps between them.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-pc-parts',
        caption: 'Graphics card, motherboard and sleeved cables up close',
        alt: 'Close view of the graphics card, motherboard and striped power cables.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-desk-detail',
        caption: 'Keyboard, button deck and soundbar',
        alt: 'Close view of the keyboard, button deck and soundbar on the desk mat.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-server-room',
        caption: 'Server room. Four racks, 30 graphics cards in each',
        alt: 'Racks full of white graphics cards with blue lights, seen in the server room.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-coffee-lounge',
        caption: 'Coffee corner, right next to the servers',
        alt: 'A coffee bar with an espresso machine, a low table and lounge chairs beside the server room glass.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-bed',
        caption: 'My bed, with the city outside',
        alt: 'A made bed on a low platform in front of a wide window with city lights.',
        width: 1920,
        height: 1080,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-chair-all-round',
        caption: 'The gaming chair from four sides',
        alt: 'The black and purple gaming chair from four sides.',
        width: 1920,
        height: 1382,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-wall-pc-three-sides',
        caption: 'The PC from the left, front and right',
        alt: 'The wall PC seen from the left, the front and the right.',
        width: 1920,
        height: 1890,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-models-on-their-own',
        caption: 'A few models on their own, with their wireframes',
        alt: 'Single models on a plain background, each beside its wireframe.',
        width: 1920,
        height: 2018,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-whole-suite',
        caption: 'Low poly on the left, high poly on the right. The next ones work the same way',
        alt: 'Six views of the whole room: low poly on the left and high poly on the right, in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-wall-pc',
        caption: 'Wall PC. The screws and small board parts are only in the high poly',
        alt: 'Six views of the wall PC: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-stream-desk',
        caption: 'Stream desk, low and high',
        alt: 'Six views of the stream desk: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-broken-disc',
        caption: 'Disc and cooling, low and high',
        alt: 'Six views of the broken disc: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-pc-parts',
        caption: 'The cooler fins and single wires show up in the high poly',
        alt: 'Six views of the PC parts: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-desk-detail',
        caption: 'Keyboard and screens, low and high',
        alt: 'Six views of the desk detail: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-server-room',
        caption: 'Server room, low and high',
        alt: 'Six views of the server room: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-coffee-lounge',
        caption: 'Coffee corner, low and high',
        alt: 'Six views of the coffee lounge: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-breakdown-bed',
        caption: 'The low poly bed is smooth. The high poly has folds',
        alt: 'Six views of the bed: low and high poly in grey, wireframe and normals.',
        width: 1920,
        height: 1772,
        sizes: [640, 1280, 1920],
      },
      {
        base: 'studio-suite-textures',
        caption: 'Some of the textures: colour, roughness and normal',
        alt: 'Rows of texture squares showing colour, roughness and normal maps.',
        width: 1920,
        height: 1538,
        sizes: [640, 1280, 1920],
      },
    ],
    share: '/assets/3d/studio-suite/share.jpg',
    artstation: 'https://www.artstation.com/artwork/G16DB1',
    groups: [
      {
        title: 'The room',
        bases: ['wall-pc', 'stream-desk', 'server-room', 'coffee-lounge', 'bed'],
      },
      { title: 'Up close', bases: ['broken-disc', 'pc-parts', 'desk-detail'] },
      { title: 'From every side', bases: ['chair-all-round', 'wall-pc-three-sides', 'models-on-their-own'] },
      {
        title: 'Low poly and high poly',
        bases: [
          'breakdown-whole-suite',
          'breakdown-wall-pc',
          'breakdown-stream-desk',
          'breakdown-broken-disc',
          'breakdown-pc-parts',
          'breakdown-desk-detail',
          'breakdown-server-room',
          'breakdown-coffee-lounge',
          'breakdown-bed',
        ],
      },
      { title: 'Textures', bases: ['textures'] },
    ].map((x) => ({ ...x, bases: x.bases.map((b) => `studio-suite-${b}`) })),
  },
];
