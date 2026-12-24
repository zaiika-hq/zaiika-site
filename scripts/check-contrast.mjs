// Checks every text and background colour pair the site uses against WCAG 2.2 AA.
// Colours are read from the :root block of src/index.css, so the check follows the theme, and the Signature page's dark
// colours from its .signature block inside the dark media query, laid over the light ones.
import { readFileSync } from "node:fs"

const css = readFileSync(new URL("../src/index.css", import.meta.url), "utf8")
const readVars = (block) =>
  Object.fromEntries([...block.matchAll(/--([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value.trim()]))
const lightVars = readVars(css.match(/:root\s*\{([^}]*)\}/)?.[1] ?? "")
const darkBlock = css.match(/@media \(prefers-color-scheme: dark\)\s*\{\s*\.signature\s*\{([^}]*)\}/)?.[1]
if (!darkBlock) throw new Error("The Signature page's dark colours were not found in src/index.css")
const darkVars = { ...lightVars, ...readVars(darkBlock) }
let vars = lightVars

function resolve(name) {
  let value = vars[name]
  for (let depth = 0; value?.startsWith("var("); depth++) {
    if (depth > 10) throw new Error(`--${name} refers to itself`)
    value = vars[value.slice(6, -1)]
  }
  if (!/^#[0-9a-f]{6}$/i.test(value ?? "")) throw new Error(`--${name} is not a #rrggbb colour: ${value}`)
  return value
}

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16))
const toHex = (channels) => `#${channels.map((c) => Math.round(c).toString(16).padStart(2, "0")).join("")}`
// A colour at `alpha` laid over `under`, as Tailwind's `/80` style opacity draws it.
const over = (top, alpha, under) => toHex(rgb(top).map((c, i) => c * alpha + rgb(under)[i] * (1 - alpha)))

function luminance(hex) {
  const [r, g, b] = rgb(hex).map((c) => {
    const s = c / 255
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function ratio(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

const c = (name) => resolve(name)
// The hero wash peaks at turmeric, so translucent surfaces in the hero are checked over turmeric (the worst case).
const surfaces = {
  "background": c("background"),
  "card": c("card"),
  "secondary (turmeric)": c("secondary"),
  "muted": c("muted"),
  "card/80 over turmeric": over(c("card"), 0.8, c("turmeric")),
  "header (background/85 over turmeric)": over(c("background"), 0.85, c("turmeric")),
}

const checks = [
  // [label, foreground, background, minimum]
  ...Object.entries(surfaces).flatMap(([surface, bg]) => [
    [`foreground on ${surface}`, c("foreground"), bg, 4.5],
    [`muted-foreground on ${surface}`, c("muted-foreground"), bg, 4.5],
    [`primary text on ${surface}`, c("primary"), bg, 4.5],
  ]),
  ["primary-foreground on primary", c("primary-foreground"), c("primary"), 4.5],
  ["primary-foreground on primary-hover", c("primary-foreground"), c("primary-hover"), 4.5],
  ["secondary-foreground on secondary", c("secondary-foreground"), c("secondary"), 4.5],
  ["accent-foreground on accent", c("accent-foreground"), c("accent"), 4.5],
  ["card-foreground on card", c("card-foreground"), c("card"), 4.5],
  ["popover-foreground on popover", c("popover-foreground"), c("popover"), 4.5],
  ["destructive on background", c("destructive"), c("background"), 4.5],
  ["destructive on card", c("destructive"), c("card"), 4.5],
  ["sidebar-foreground on sidebar", c("sidebar-foreground"), c("sidebar"), 4.5],
  ["sidebar-primary-foreground on sidebar-primary", c("sidebar-primary-foreground"), c("sidebar-primary"), 4.5],
  ["sidebar-accent-foreground on sidebar-accent", c("sidebar-accent-foreground"), c("sidebar-accent"), 4.5],
  // Non-text: focus ring and the primary button edge need 3:1 against what is next to them.
  ["focus ring on background", c("ring"), c("background"), 3],
  ["focus ring on card", c("ring"), c("card"), 3],
  ["focus ring on turmeric", c("ring"), c("secondary"), 3],
  ["primary button on background", c("primary"), c("background"), 3],
  ["primary button on card", c("primary"), c("card"), 3],
]

// The Signature page in dark mode: the surfaces it uses, all opaque.
vars = darkVars
const darkSurfaces = { background: c("background"), card: c("card"), muted: c("muted") }
checks.push(
  ...Object.entries(darkSurfaces).flatMap(([surface, bg]) => [
    [`signature dark: foreground on ${surface}`, c("foreground"), bg, 4.5],
    [`signature dark: muted-foreground on ${surface}`, c("muted-foreground"), bg, 4.5],
    [`signature dark: primary text on ${surface}`, c("primary"), bg, 4.5],
    [`signature dark: destructive on ${surface}`, c("destructive"), bg, 4.5],
  ]),
  ["signature dark: primary-foreground on primary", c("primary-foreground"), c("primary"), 4.5],
  ["signature dark: primary-foreground on primary-hover", c("primary-foreground"), c("primary-hover"), 4.5],
  ["signature dark: secondary-foreground on secondary", c("secondary-foreground"), c("secondary"), 4.5],
  ["signature dark: focus ring on background", c("ring"), c("background"), 3],
  ["signature dark: input edge on card", c("input"), c("card"), 1.5],
  ["signature dark: primary button on background", c("primary"), c("background"), 3],
)

let failed = 0
for (const [label, fg, bg, min] of checks) {
  const value = ratio(fg, bg)
  const ok = value >= min
  if (!ok) failed++
  console.log(`${ok ? "pass" : "FAIL"}  ${value.toFixed(2).padStart(5)}:1  (needs ${min})  ${label}  ${fg} on ${bg}`)
}
console.log(failed ? `\n${failed} pair(s) fail WCAG AA.` : `\nAll ${checks.length} pairs meet WCAG AA.`)
process.exit(failed ? 1 : 0)
