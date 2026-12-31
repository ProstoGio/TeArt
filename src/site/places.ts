/* Where the one to three pictures at the top of the page stand. Everything is in parts of the group's width;
   the group is .9 high. A shape ("ar") is a picture's width divided by its height. */
const HIGH = 0.9
export type Spot = { x: number; y: number; w: number; h: number }

/** The share of the smaller picture where two pictures cross. */
export const cross = (a: Spot, b: Spot) =>
  (Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y))) / Math.min(a.w * a.h, b.w * b.h)

/** An upright picture on the left, two wide ones above each other on the right. */
function usual(ars: number[]): Spot[] {
  const [a, b, c] = [0.28844, 0.28529, 0.27348].map((area, i) => {
    const w = Math.min(0.62, Math.sqrt(area * ars[i]))
    return { w, h: w / ars[i] }
  })
  return [{ x: 0, y: 0.081, ...a }, { x: 1 - b.w, y: 0, ...b }, { x: 0.98 - c.w, y: 0.423, ...c }]
}

/** Finds the places for pictures of any shape. Where the usual arrangement doesn't suit them, every other one on a small grid
 *  is weighed: the best has large pictures that cross each other a little, stand in balance and keep their order. */
export function places(ars: number[]): Spot[] {
  if (ars.length === 3) {
    const spots = usual(ars)
    if (spots.every((a, i) => a.y + a.h <= HIGH + 0.005 && spots.every((b, j) => i === j || cross(a, b) <= 0.12))) return spots
  }
  const steps = [0, 0.25, 0.5, 0.75, 1]
  let best: Spot[] = []
  let least = Infinity
  function weigh(spots: Spot[], crossing: number) {
    const total = spots.reduce((s, a) => s + a.w * a.h, 0)
    const centre = (at: (a: Spot) => number) => spots.reduce((s, a) => s + a.w * a.h * at(a), 0) / total
    const x = (i: number) => spots[i].x + spots[i].w / 2
    const y = (i: number) => spots[i].y + spots[i].h / 2
    let cost = crossing + (1 - total / 0.85) * 1.6 + 0.8 * (Math.abs(centre((a) => a.x + a.w / 2) - 0.5) + Math.abs(centre((a) => a.y + a.h / 2) - HIGH / 2))
    for (const a of spots) if (spots.length > 1 && spots.every((b) => a === b || !cross(a, b))) cost += 0.5 // stands apart from the others
    if (spots.length > 1 && x(0) > x(1)) cost += 0.08
    if (spots.length > 2 && y(1) > y(2)) cost += 0.08
    if (cost < least) [least, best] = [cost, spots]
  }
  for (const area of [0.6, 0.48, 0.4, 0.34, 0.3, 0.27, 0.24, 0.21, 0.18]) {
    const options = ars.map((ar) => {
      const w = Math.min(0.96, 0.86 * ar, Math.sqrt(area * ar))
      const h = w / ar
      return steps.flatMap((u) => steps.map((v) => ({ x: u * (1 - w), y: v * (HIGH - h), w, h })))
    })
    const add = (spots: Spot[], crossing: number) => {
      if (crossing >= least + 0.6) return // too much is covered already
      if (spots.length === ars.length) return weigh(spots, crossing)
      for (const spot of options[spots.length])
        add([...spots, spot], spots.reduce((c, a) => { const v = cross(a, spot); return c + Math.max(0, v - 0.09) * 12 + (v > 0 && v < 0.03 ? 0.1 : 0) }, crossing))
    }
    add([], 0)
  }
  return best
}
