import * as T from 'three'
import { Batch, white, type V } from '../geometry'
import { shadow } from '../streets'
import { panelKey, type Panel } from './displays'

export const frame = 0x141b21,
  glass = 0x254051,
  alloy = 0x9ca5a8,
  tire = 0x191a1c,
  red = 0xd12b28
export const sides = [-1, 1] as const

// Reflections come from the scene environment. The dark inner layer adds
// seat backs, grab poles and a sunshade behind the cab glass.
export function glazing(cab: boolean) {
  const el = document.createElement('canvas')
  el.width = 512
  el.height = 512
  const g = el.getContext('2d')!
  const pane = g.createLinearGradient(0, 0, 0, 512)
  pane.addColorStop(0, '#142634')
  pane.addColorStop(0.37, '#405565')
  pane.addColorStop(0.63, '#233541')
  pane.addColorStop(1, '#0d1921')
  g.fillStyle = pane
  g.fillRect(0, 0, 512, 512)
  g.fillStyle = '#101b23aa'
  if (cab) {
    g.fillRect(0, 0, 512, 71)
    g.fillRect(0, 459, 512, 53)
    g.fillRect(54, 392, 146, 72)
    g.fillRect(349, 426, 135, 49)
    for (const u of [315, 434]) g.fillRect(u, 82, 5, 359)
    g.strokeStyle = '#141c22'
    g.lineWidth = 11
    g.beginPath()
    g.ellipse(397, 396, 55, 33, 0, 0, 2 * Math.PI)
    g.stroke()
  } else {
    for (const u of [34, 261]) {
      g.beginPath()
      g.roundRect(u, 331, 186, 192, 31)
      g.fill()
    }
    g.fillStyle = '#c4aa653e'
    g.fillRect(152, 12, 6, 482)
    g.fillRect(0, 75, 512, 6)
    g.fillStyle = '#e6ebd269'
    g.fillRect(55, 22, 391, 7)
  }
  g.fillStyle = '#bfd4dc12'
  for (const u of [9, 113, 348]) {
    g.beginPath()
    g.moveTo(u, 0)
    g.lineTo(u + 65, 0)
    g.lineTo(u - 65, 512)
    g.lineTo(u - 130, 512)
    g.fill()
  }
  const map = new T.CanvasTexture(el)
  map.colorSpace = T.SRGBColorSpace
  return new T.MeshStandardMaterial({ map, roughness: 0.16, metalness: 0.18, side: T.DoubleSide })
}

// Cross-sections run from the underframe to the crown. Varying the end
// positions with height gives a sloping cab and rounded roof shoulders.
type Section = [height: number, front: number, rear: number, halfWidth: number, paintBelow: number]

export class Coach extends Batch {
  shell(sections: Section[], radius = 0.22, rearRadius = radius, cabTrim?: number) {
    const ring = ([y, front, rear, w]: Section) => {
      const row: V[] = []
      for (let corner = 0; corner < 4; corner++) {
        const x = corner === 0 || corner === 3 ? front : rear
        const r = x === front ? radius : rearRadius
        for (let j = 0; j <= 5; j++) {
          const a = ((corner + j / 5) * Math.PI) / 2
          row.push([
            x + (x === front ? -r : r) + r * Math.cos(a),
            y,
            (corner < 2 ? 1 : -1) * (w - r) + r * Math.sin(a),
          ])
        }
      }
      return row
    }
    let prev = ring(sections[0])
    for (let i = 1; i < sections.length; i++) {
      const row = ring(sections[i]),
        c = sections[i][4]
      for (let j = 0; j < row.length; j++) {
        const k = (j + 1) % row.length
        const aroundCab = j < 5 || (j >= 18 && j < 23)
        const color = cabTrim && aroundCab && row[j][1] > 1.2 ? cabTrim : c
        this.quad('flat', color, prev[j], row[j], row[k], prev[k])
        if (i === 1)
          this.triangle(
            'flat',
            frame,
            [(sections[0][1] + sections[0][2]) / 2, prev[j][1], 0],
            prev[j],
            prev[k],
          )
        if (i === sections.length - 1)
          this.triangle('flat', c, [(sections[i][1] + sections[i][2]) / 2, row[j][1], 0], row[k], row[j])
      }
      prev = row
    }
  }

  // The leading cab points along +X. Passenger right is +Z. Reverse the
  // horizontal basis on the opposite side to keep lettering readable.
  end(key: string, color: number, x: number, y: number, z: number, w: number, h: number, lean = 0) {
    const d = (Math.sign(x) * w) / 2
    this.quad(
      color === glass ? 'windshield' : key,
      color,
      [x + lean, y - h / 2, z + d],
      [x + lean, y - h / 2, z - d],
      [x - lean, y + h / 2, z - d],
      [x - lean, y + h / 2, z + d],
    )
  }
  side(key: string, color: number, x: number, y: number, z: number, w: number, h: number) {
    const d = (Math.sign(z) * w) / 2
    this.quad(
      key,
      color,
      [x - d, y - h / 2, z],
      [x + d, y - h / 2, z],
      [x + d, y + h / 2, z],
      [x - d, y + h / 2, z],
    )
  }
  board(role: Panel, x: number, y: number, z: number, w: number, h: number, lean = 0) {
    const key = panelKey(role)
    this.materials[key] = this.materials.unlit
    if (role === 'side' || role === 'blade') this.side(key, white, x, y, z, w, h)
    else this.end(key, white, x, y, z, w, h, lean)
  }
  // Small painted operator marks on the body, independent of trip displays.
  badge(
    text: string,
    bg: string,
    fg: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    end = false,
  ) {
    const key = 'badge-' + text + bg + fg
    if (!this.materials[key]) {
      const c = document.createElement('canvas')
      c.width = 384
      c.height = 128
      const g = c.getContext('2d')!
      g.fillStyle = bg
      g.fillRect(0, 0, 384, 128)
      g.fillStyle = fg
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.font =
        text === 'MUNI'
          ? '900 italic 121px Arial'
          : 'bold 104px ' + (text.includes('POWELL') ? 'Georgia' : 'Arial')
      g.fillText(text, 192, 70, 368)
      const map = new T.CanvasTexture(c)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 4
      this.materials[key] = new T.MeshLambertMaterial({ map })
    }
    if (end) this.end(key, white, x, y, z, w, h)
    else this.side(key, white, x, y, z, w, h)
  }
  window(x: number, y: number, z: number, w: number, h: number, divider = false) {
    const s = Math.sign(z)
    this.side('flat', frame, x, y, z, w, h)
    const d = (w - 0.09) / 2,
      t = (h - 0.1) / 2,
      p = z + s * 0.01
    this.quad(
      'glazing',
      white,
      [x - d, y - t, p],
      [x + d, y - t, p],
      [x + d, y + t, p],
      [x - d, y + t, p],
      undefined,
      0.32,
    )
    this.side('flat', 0x597383, x, y + t * 0.925, p + s * 0.003, w - 0.09, 0.018)
    if (divider) this.side('flat', frame, x, y + t * 0.4, p + s * 0.005, w, 0.041)
  }
  wheel(x: number, z: number, d: number) {
    const s = Math.sign(z)
    const disk = (c: number, r: number, from: number, to: number) =>
      this.rod(c, [x, d / 2, z + from * s], [x, d / 2, z + to * s], r, 'matte', 'wheel')
    disk(tire, d, -0.29, 0)
    disk(alloy, d * 0.62, 0, 0.023)
    disk(0x465259, d * 0.43, 0.023, 0.028)
    disk(alloy, d * 0.23, 0.028, 0.051)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4,
        u = x + Math.cos(a) * d * 0.255,
        v = d / 2 + Math.sin(a) * d * 0.255
      this.rod(frame, [u, v, z + s * 0.022], [u, v, z + s * 0.026], d * 0.052)
    }
  }
  trucks(xs: number[], w: number, gauge = 0.77) {
    for (const x of xs) {
      this.box(frame, x, 0.48, 0, 3.15, 0.39, w * 1.53)
      for (const s of sides) {
        this.box(0x394147, x, 0.46, s * (gauge + 0.17), 2.58, 0.21, 0.16)
        for (const u of [x - 0.99, x + 0.99]) {
          this.wheel(u, s * (gauge + 0.1), 0.76)
          this.rod(0x595c5d, [u, 0.4, s * (gauge + 0.19)], [u, 0.4, s * (gauge + 0.3)], 0.25)
        }
      }
    }
  }
  gangway(x: number, y: number, h: number, w: number, depth: number) {
    this.box(frame, x, y, 0, depth, h, w)
    const n = Math.ceil(depth / 0.1)
    for (let i = 0; i < n; i++)
      this.box(0x505356, x + depth * ((i + 0.5) / n - 0.5), y, 0, 0.045, h + 0.075, w + 0.098)
  }
  pantograph(x: number, y: number) {
    for (const s of sides) {
      this.box(0x40474c, x, y + 0.06, s * 0.44, 2.4, 0.12, 0.12)
      this.rod(frame, [x - 0.78, y + 0.12, s * 0.36], [x + 0.93, y + 1, s * 0.19], 0.078)
      this.rod(frame, [x + 0.93, y + 1, s * 0.19], [x - 0.61, y + 1.98, s * 0.45], 0.055)
      this.rod(0x686c70, [x + 0.84, y + 0.96, s * 0.19], [x - 0.7, y + 1.94, s * 0.45], 0.032)
      this.rod(frame, [x - 0.61, y + 1.98, s * 0.78], [x - 0.61, y + 1.81, s * 1.07], 0.044)
    }
    this.box(frame, x - 0.61, y + 1.98, 0, 0.24, 0.052, 1.62)
  }
  finish(length: number, reverse = false) {
    for (let x = -length / 2 + 1; x < length / 2; x += 2.3) shadow(this, x, 0, 5.7, 4.1)
    const group = new T.Group()
    this.build(group, false)
    for (const part of group.children) {
      if (reverse) part.rotation.y = Math.PI
      if (part.name !== 'shadow' && !part.name.startsWith('destination-')) part.receiveShadow = true
    }
    return group
  }
}
