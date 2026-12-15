import sharp from "sharp"
import brand from "../lib/data/brand.json" with { type: "json" }

// Synthetic elevation drawings. No client photos or project records are used.
export const examples = [
  ["kitchen", "Kitchen cabinetry", "Full-height pantry cabinets, open counter space and a tiled backsplash."],
  ["porch", "Covered porch", "A gabled entry with paired columns and a central staircase."],
  ["shelving", "Library built-ins", "A wall of open bookshelves with a run of closed cabinets below."],
  ["fence", "Garden gate", "A timber gate and horizontal fencing between square posts."]
]

const rect = (x, y, w, h, fill = "none") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/>`
const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join("")
const line = (x, y, x2, y2) => `<path d="M${x} ${y} L${x2} ${y2}"/>`
function cabinet(x, y, w, h) {
  return rect(x, y, w, h) + rect(x + 9, y + 9, w - 18, h - 18) + line(x + w - 18, y + 24, x + w - 18, y + 47)
}
function elevation(slug) {
  switch (slug) {
    case "kitchen":
      return (
        cabinet(120, 155, 115, 380) +
        cabinet(865, 155, 115, 380) +
        repeat(6, i => cabinet(235 + 105 * i, 155, 105, 145) + cabinet(235 + 105 * i, 385, 105, 150)) +
        rect(230, 375, 640, 10) +
        rect(462, 155, 176, 145, "#ffffff20") +
        '<path d="M510 375v-39q0-32 28-32t28 32v6"/>' +
        line(400, 364, 690, 364)
      )
    case "porch":
      return (
        '<path d="M95 297L550 116L1005 297H95ZM150 274L550 140L950 274Z"/>' +
        repeat(
          2,
          i =>
            rect(165 + 710 * i, 297, 60, 238) +
            rect(150 + 710 * i, 297, 90, 24) +
            rect(150 + 710 * i, 507, 90, 28) +
            rect(264 + i * 428, 335, 144, 132) +
            line(336 + 428 * i, 335, 336 + 428 * i, 467) +
            line(264 + i * 428, 401, 408 + i * 428, 401)
        ) +
        rect(470, 315, 160, 220) +
        rect(485, 330, 130, 120) +
        repeat(3, i => rect(448 - i * 23, 495 + i * 13, 204 + i * 46, 13))
      )
    case "shelving":
      return (
        repeat(
          4,
          i =>
            rect(130 + i * 210, 145, 210, 390) +
            repeat(
              3,
              j =>
                rect(141 + i * 210, 155 + j * 83, 188, 74) +
                repeat(5, k =>
                  rect(
                    151 + i * 210 + 18 * k,
                    229 + j * 83 - 40 - ((k + j + i) % 4) * 6,
                    16,
                    40 + ((k + j + i) % 4) * 6
                  )
                )
            ) +
            cabinet(130 + i * 210, 400, 105, 135) +
            cabinet(235 + i * 210, 400, 105, 135)
        ) + rect(120, 134, 860, 11)
      )
    case "fence":
      return (
        repeat(
          4,
          i => rect([112, 407, 653, 948][i], 207, 40, 328) + rect([105, 400, 646, 941][i], 197, 54, 10)
        ) +
        repeat(8, i => rect(152, 219 + 39 * i, 255, 34) + rect(693, 219 + 39 * i, 255, 34)) +
        repeat(7, i => rect(452 + i * 28, 217, 24, 310)) +
        rect(451, 239, 198, 20) +
        rect(451, 481, 198, 20) +
        line(451, 259, 649, 481)
      )
  }
}
export async function drawing(slug, title, variant) {
  const colors = { kitchen: "#254b40", porch: "#334d67", shelving: "#754a38", fence: "#535e3e" }
  const paper = variant === 1 ? colors[slug] : "#f2e9d9"
  const ink = variant === 1 ? "#fff5e2" : colors[slug]
  const svg = `<svg width="1100" height="820" xmlns="http://www.w3.org/2000/svg">
 <defs><pattern id="grid" width="32" height="32" patternUnits="userSpaceOnUse"><path d="M32 0H0V32" stroke="${ink}" fill="none" opacity=".14"/></pattern></defs>
 <rect width="100%" height="100%" fill="${paper}"/><rect width="100%" height="100%" fill="url(#grid)"/>
 <g stroke="${ink}" stroke-width="2.5" fill="none">${elevation(slug)}${line(80, 535, 1020, 535)}
 ${line(128, 582, 972, 582)}${line(128, 565, 128, 599)}${line(972, 565, 972, 599)}</g>
 <g font-family="sans-serif" fill="${ink}" text-anchor="middle">
 <text x="550" y="686" font-size="49">${title}</text>
 <text x="550" y="747" font-size="20" letter-spacing="5">${brand.initials}   /   SAMPLE PROJECT   /   0${variant}</text></g></svg>`
  return sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer()
}
