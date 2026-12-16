// The words and pictures of the Kanvaz case study, kept from the earlier page. Versions, dates and counts are not stored
// here: the page reads them from the release history, so they cannot go stale.
export interface KanvazFeature { name: string; text: string }
export interface KanvazShot { src: string; video?: string; alt: string; label: string; note: string }
export const FEATURES: KanvazFeature[] = [
  {
    "name": "The island toolbar + drawing on the board (v9.9.0)",
    "text": "One floating toolbar over the canvas holds Board and Map, zoom, fit and crop, and a tray that slides out every tool: select, hand, note, text, frame, picture, pen, highlighter, line, arrow, shapes and eraser. You can drag the island anywhere, hide tools you never use, and give any slot a command from the palette. Drawing is a tool on the board now, not a separate view."
  },
  {
    "name": "Rich notes, rotate, a small Home window (v9.9.2)",
    "text": "Notes and text cards take rich text, with a formatting bar that appears over the words you select. Rotate a card by grabbing just outside its corner, as in Krita or Photoshop. Home is now a small window over your board with new boards, recent boards and a way back to your last session. There is also a high-contrast theme, a radial right-click menu, and zoom on a 250-card board that went from 17 to 60 frames a second."
  },
  {
    "name": "Kanvaz Doctor + our own controls (v9.9.0)",
    "text": "Ctrl+K and type \"doctor\": it checks the install files, settings, boards folder, autosave, graphics and free disk space, says in plain words what it found, and only repairs when you press a button. Nothing is sent. Every drop-down, number box, check box, slider and message box is drawn by Kanvaz instead of Windows, and a check stops the system ones from coming back."
  },
  {
    "name": "MoodLock (v9.8.1-9.8.2)",
    "text": "Ctrl+Shift+L isolates the selected cards (or the whole board), hides every piece of Kanvaz chrome, keeps the window on top and makes the board read-only. Flip through the references with the arrow keys; the locked window remembers where you parked it. A lock button now sits next to Minimize in the titlebar."
  },
  {
    "name": "Shared-drive safety + reading-order Presentation Mode (v9.8.0)",
    "text": "Saving over a board file someone else changed on a shared drive no longer silently erases their work. Presentation Mode steps through cards top-to-bottom, left-to-right instead of creation order, and the user guide is now live at p4inz-code.github.io/kanvaz."
  },
  {
    "name": "Map View (v9.1) + drawing (v9.5, v9.9.0)",
    "text": "Map View turns every card into a node-editor-style graph, color-coded by type and wired with the same typed connections as the board itself. Drawing started in v9.5 as a separate Scratch Board view. Since v9.9.0 the pen, highlighter, shapes and eraser work straight on the board, over your cards, and share one undo history with everything else."
  },
  {
    "name": "Task Tracker + per-card Annotate (v9.1-9.6)",
    "text": "A real to-do list lives in the side panel now, with subtasks and per-task card links. Annotation moved into Properties too: brush width and color adjustable per card, no separate tool to switch into."
  },
  {
    "name": "Live 3D model cards (v7.4-v8.4)",
    "text": "Drop a .glb, .obj, .fbx, .stl, .ply, .vox or .usd or .usdz and orbit it on the board with Normal, Wireframe and Matcap shading, animation playback and a remembered camera. .blend files preview too if Blender is installed."
  },
  {
    "name": "Shared cards + Layers panel (v6.4, v7.20+)",
    "text": "The same card can sit on several boards with no duplication, so an edit shows up everywhere it is used. A Layers panel lists every card in z-order with hide, lock, highlight and grouping."
  },
  {
    "name": "Smart Search + Smart Folders (v6.2-6.3)",
    "text": "On-device fuzzy search that finds \"car\" when you type \"cars\", plus saved searches that re-run themselves as new references land. Pure JS, off by default, no native dependencies."
  },
  {
    "name": "21 templates + profiles (v7.8-v9.9.2)",
    "text": "Board templates for VFX, game dev, filmmaking, architecture and more. In v9.9.2 all 21 were rebuilt with frames, a Start here note, a starter checklist that lands in your Tasks, and links showing how the board flows. Seven are new: 3D Asset, Storyboard, Illustration and Comics, Motion Graphics, Client Review, Study and Research, and Video and Content Creator. Profiles work offline, and each can have its own colour and an optional PIN."
  },
  {
    "name": "Plugin system (v4.2)",
    "text": "window.KanvazPluginAPI: plugins register new card types, ship full alternate themes, add their own Settings panels. Every install goes through a main-process consent dialog; plugins can't self-approve."
  },
  {
    "name": "Theme Creator (v4.2)",
    "text": "First official plugin: in-app theme editor, live preview, presets, one-click reset. Shipped with the design-system audit that unified radii, shadows, and animation tokens."
  },
  {
    "name": "Safer .kanvaz format (v4.1)",
    "text": "Moved from a giant base64-inline JSON blob to a real zip container with per-asset SHA-256 integrity hashes. Roughly 33% smaller files; one damaged asset degrades gracefully instead of losing the whole board. Backward compatible."
  },
  {
    "name": "URL + File cards (v4.1)",
    "text": "Two new reference card types on top of the original six. File cards block executable/script types on open for safety. No new dependencies, no telemetry."
  },
  {
    "name": "MCP Bridge (v4.4-4.5)",
    "text": "A local-only MCP server exposes the active board to an AI agent through 32 tools: board management, undo/redo, view control, card editing, and settings. Off by default; every AI-driven change lands in undo history exactly like a manual edit."
  },
  {
    "name": "Template gallery + text cards (v5.0-5.2)",
    "text": "Start a board from a template instead of a blank canvas. Text cards join the reference-card lineup, and .pur (PureRef) import handles a wider range of real PureRef files after a fix to a legacy migration bug that was silently corrupting annotation data with Map View open."
  }
];
export const SHOTS: KanvazShot[] = [
  {
    "src": "/assets/kanvaz/kanvaz-loop-poster.webp",
    "video": "/assets/kanvaz/kanvaz-loop.mp4",
    "alt": "Kanvaz promo loop: pictures dropped onto a board one by one, then the right-click wheel opening around the pointer.",
    "label": "8-second loop",
    "note": "drop in anything, right-click wheel"
  },
  {
    "src": "/assets/kanvaz/kanvaz-showcase-dark.webp",
    "alt": "Kanvaz reference board in the dark theme: notes, colour cards and six pictures on the grid, with the floating island toolbar over the board.",
    "label": "Dark theme",
    "note": "v9.9.2"
  },
  {
    "src": "/assets/kanvaz/kanvaz-showcase-light.webp",
    "alt": "The same Kanvaz reference board in the light theme.",
    "label": "Light theme",
    "note": "press L to switch"
  },
  {
    "src": "/assets/kanvaz/kanvaz-mapview.webp",
    "alt": "Kanvaz Map View: node-editor-style graph of cards, colour-coded by type, with connection ports.",
    "label": "Map View",
    "note": "every card as a node"
  },
  {
    "src": "/assets/kanvaz/kanvaz-drawing.webp",
    "alt": "Kanvaz with drawing tools armed: a shape bar under the island toolbar and hand-drawn strokes crossing six picture cards on the board.",
    "label": "Drawing on the board",
    "note": "shapes, pen, highlighter"
  },
  {
    "src": "/assets/kanvaz/kanvaz-layers.webp",
    "alt": "Kanvaz Layers panel open beside a UI and UX design reference board, listing every note and frame with favourite, lock and hide buttons.",
    "label": "Layers",
    "note": "every card, frame and note in order"
  },
  {
    "src": "/assets/kanvaz/kanvaz-tasktracker.webp",
    "alt": "Kanvaz Task Tracker side panel: tasks with subtasks, progress and a completion toast.",
    "label": "Task Tracker",
    "note": "a to-do list next to your board"
  },
  {
    "src": "/assets/kanvaz/kanvaz-annotate.webp",
    "alt": "Kanvaz side panel Properties section with the Annotate tools open on an image card.",
    "label": "Annotate",
    "note": "brush width and colour from Properties"
  },
  {
    "src": "/assets/kanvaz/kanvaz-export.webp",
    "alt": "Kanvaz Export as dialog with format (PNG, JPEG, WEBP, BMP), quality and size.",
    "label": "Export as",
    "note": "PNG, JPEG, WEBP or BMP"
  },
  {
    "src": "/assets/kanvaz/kanvaz-home.webp",
    "alt": "Kanvaz Home window over a board: a slideshow of the app, New board with Blank and starter templates beside Recent boards, then Open, Recover last session, What's new and Settings.",
    "label": "Home window",
    "note": "new board, recent boards, templates (21)"
  }
];
export const WHY: string[] = [
  "Before Kanvaz was a public release, it was a gift, built for the VFX and 3D community I'm part of, for the friends and teachers who needed a fast, no-friction place to drop reference images while working. Most reference tools are either too heavyweight or built for a different workflow entirely.",
  "Kanvaz does one thing: give you a canvas, let you throw images, GIFs, and video references onto it, and stay out of your way."
];
