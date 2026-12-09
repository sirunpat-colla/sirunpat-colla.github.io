import {
  siApache,
  siBurpsuite,
  siDocker,
  siEslint,
  siFastapi,
  siFirebase,
  siCss,
  siGithubactions,
  siGnubash,
  siHtml5,
  siJavascript,
  siLinux,
  siMysql,
  siNextdotjs,
  siNodedotjs,
  siPhp,
  siPnpm,
  siPostgresql,
  siPython,
  siPytorch,
  siReact,
  siTailwindcss,
  siTensorflow,
  siThreedotjs,
  siTypescript,
  siVite,
  siVitest,
  siWireshark,
} from 'simple-icons'

/** A brand logo (Simple Icons, CC0): one filled path in the brand colour. */
type Brand = { kind: 'brand'; path: string; hex: string }
/** A line icon for a skill that is a technique or has no logo: stroked paths on a 24 grid. */
type Glyph = { kind: 'glyph'; paths: string[] }
export type SkillIconData = Brand | Glyph

const brand = (i: { path: string; hex: string }): Brand => ({ kind: 'brand', path: i.path, hex: i.hex })
const glyph = (...paths: string[]): Glyph => ({ kind: 'glyph', paths })

const GLYPH = {
  shield: glyph('M12 3 4.5 6v5.5c0 4.4 3 7.9 7.5 9.5 4.5-1.6 7.5-5.1 7.5-9.5V6z', 'm9 12 2.2 2.2L15 10'),
  lock: glyph('M6 11h12v9H6z', 'M8.5 11V8a3.5 3.5 0 0 1 7 0v3'),
  search: glyph('M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13z', 'm15.5 15.5 5 5'),
  terminal: glyph('M3.5 5h17v14h-17z', 'm7 10 3 2-3 2', 'M12.5 15h4.5'),
  eye: glyph('M2 12s3.7-6.5 10-6.5S22 12 22 12s-3.7 6.5-10 6.5S2 12 2 12z', 'M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z'),
  wave: glyph('M3 12h1.5', 'M7.5 8v8', 'M11 4v16', 'M14.5 7v10', 'M18 9.5v5', 'M19.5 12H21'),
  database: glyph(
    'M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z',
    'M4 6v12c0 1.7 3.6 3 8 3s8-1.3 8-3V6',
    'M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
  ),
  browserCheck: glyph('M3.5 5h17v14h-17z', 'M3.5 9h17', 'm9 14 2 2 4-4'),
  hex: glyph('M4.5 4.5h6v6h-6z', 'M13.5 4.5h6v6h-6z', 'M4.5 13.5h6v6h-6z', 'M13.5 13.5h6v6h-6z'),
  image: glyph('M3.5 5h17v14h-17z', 'M9 8.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3z', 'm3.5 17 5.5-4.5 4 3 3-2 4.5 3.5'),
}

/** One icon per skill id in the site data; a test fails if a skill is added without one. */
const ICONS: Record<string, SkillIconData> = {
  python: brand(siPython),
  typescript: brand(siTypescript),
  javascript: brand(siJavascript),
  php: brand(siPhp),
  sql: GLYPH.database,

  html: brand(siHtml5),
  css: brand(siCss),
  react: brand(siReact),
  nextjs: brand(siNextdotjs),
  tailwind: brand(siTailwindcss),
  threejs: brand(siThreedotjs),
  vite: brand(siVite),

  express: brand(siNodedotjs),
  fastapi: brand(siFastapi),
  postgresql: brand(siPostgresql),
  mysql: brand(siMysql),
  firebase: brand(siFirebase),

  docker: brand(siDocker),
  'pnpm-monorepo': brand(siPnpm),
  'firebase-hosting': brand(siFirebase),
  'apache-xampp': brand(siApache),
  'github-actions': brand(siGithubactions),
  linux: brand(siLinux),
  bash: brand(siGnubash),

  'password-hashing': GLYPH.lock,
  'sqli-prevention': GLYPH.shield,
  'xss-escaping': GLYPH.shield,
  'upload-validation': GLYPH.shield,
  'rate-limit': GLYPH.shield,
  wireshark: brand(siWireshark),
  cyberchef: GLYPH.search,
  ffuf: GLYPH.terminal,
  exiftool: GLYPH.search,
  'hex-editor': GLYPH.hex,
  'registry-forensics': GLYPH.search,
  steganography: GLYPH.image,
  'burp-suite': brand(siBurpsuite),

  pytorch: brand(siPytorch),
  gradcam: GLYPH.eye,
  tensorflowjs: brand(siTensorflow),
  'pose-estimation': GLYPH.eye,
  'llm-whisper': GLYPH.wave,

  vitest: brand(siVitest),
  playwright: GLYPH.browserCheck,
  eslint: brand(siEslint),
}

export function iconFor(skillId: string): SkillIconData | undefined {
  return ICONS[skillId]
}
