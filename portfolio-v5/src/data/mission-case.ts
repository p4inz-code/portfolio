// The words of the Mission OS case study, kept from the earlier page.
export const HEADS: string[] = [
  "Privacy-focused OSes look like they were built for hackers, not people.",
  "Product-grade design applied to a serious operating system.",
  "Three people it's built with in mind.",
  "",
  "Calamares, customized, with hardening applied automatically.",
  "Open Beta, on hold."
];
export const PROBLEM: string[] = [
  "Most privacy-oriented Linux distributions signal intent through aesthetics: dark terminals, green text, cyberpunk imagery. That's a signal to the wrong audience. It reads as \"for experts only,\" and the UX usually lives up to it: unexplained toggles, dense options, security features you enable without understanding the trade-offs.",
  "If you want a well-designed, modern desktop OS that also treats your privacy as the default rather than an add-on, the market is thin."
];
export const DESIGN: string[] = [
  "Mission OS is designed around the principles of any modern product: clarity, consistency, careful defaults, honest explanations.",
  "Security hardening happens automatically: sysctl hardening and Mission OS's Rust system services are enabled during install, with no manual post-install script required. A separate Mission Hub app, for reviewing and adjusting security, privacy, and storage settings after install, is in early development."
];
export const WHO: [string, string][] = [
  [
    "The developer",
    "Wants a Linux laptop that doesn't phone home. Mission OS is Debian Stable with a real KDE Plasma (Wayland) desktop, no telemetry, and hardening applied automatically during install. There's no post-install hardening script to run."
  ],
  [
    "The designer",
    "Wants privacy without giving up a desktop that looks considered. Mission OS ships KDE Plasma with its own design language, Mission Graphite. The desktop is treated as part of the product."
  ],
  [
    "The systems engineer",
    "Wants an audit-friendly Debian base and to read the diff between vanilla Debian and Mission OS. The system services are written in Rust (mission-securityd and mission-driverd) over D-Bus. Mission OS is GPLv3, so every change is inspectable."
  ]
];
export const PILLARS: [string, string][] = [
  [
    "Privacy-first",
    "Sensible defaults and honest choices: no telemetry and no mandatory data collection."
  ],
  [
    "Security-conscious",
    "Layered security in the system services: D-Bus fail-closed, PolKit authorization, systemd sandboxing, capability bounding and kernel hardening. sysctl hardening is applied automatically after install."
  ],
  [
    "Portable-first",
    "Designed to run reliably from portable storage (USB-first), while also supporting traditional installs."
  ],
  [
    "Offline-first",
    "Core functionality should keep working without a network whenever practical."
  ]
];
export const STEPS: string[] = ["Welcome", "Locale", "Keyboard", "Partition", "Users", "Summary", "Finished"];
export const INSTALLER: string[] = [
  "Welcome → Locale → Keyboard → Partition → Users → Summary → Finished. Seven screens, built on Calamares (the same installer framework used by several major Linux distributions) rather than a fully bespoke installer application.",
  "Mission OS-specific work happens after the visible flow: a post-install step applies sysctl hardening and enables Mission OS's Rust system services automatically, so there's no manual hardening script to run after first boot."
];
export const STATUS: string[] = [
  "Mission OS shipped its Open Beta in August 2026, installable today via the Calamares-based installer above. Development is on hold while other products take priority; the separate Mission Hub app for post-install management (settings, updates, recovery, driver management, diagnostics) stayed in early implementation when work paused."
];
