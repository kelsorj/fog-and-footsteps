import * as T from 'three'
import { headsign } from './details'
import type { Sample } from './service'

export type Panel = 'front' | 'side' | 'rear' | 'blade' | 'plaque'
export const panelKey = (role: Panel) => 'destination-' + role

export function signChanged(a?: Sample, b?: Sample) {
  return (
    a?.id !== b?.id ||
    a?.route !== b?.route ||
    a?.destination !== b?.destination ||
    a?.routeName !== b?.routeName
  )
}

function paint(s: Sample, role: Panel) {
  const { code, title, detail, color } = headsign(s)
  const cable = s.kind === 'cable'
  const roll = s.kind === 'tram' && s.route === 'F'
  const board = document.createElement('canvas')
  board.width = role === 'rear' ? 224 : 640
  board.height = 112
  const g = board.getContext('2d')!
  const w = board.width
  function label(text: string, x: number, y: number, width: number, size: number, font = 'Arial') {
    g.font = 'bold ' + size + 'px ' + font
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.fillText(text, x + width / 2, y + 2, width)
  }
  g.fillStyle = cable ? (s.route === 'PM' ? '#ffc444' : '#751a14') : '#080f11'
  g.fillRect(0, 0, w, 112)
  g.fillStyle = cable
    ? s.route === 'PM'
      ? '#491516'
      : '#ffdf86'
    : roll
      ? '#fffae4'
      : s.kind === 'tram'
        ? '#f2faff'
        : '#ffbf50'
  if (cable) {
    g.strokeStyle = g.fillStyle
    g.lineWidth = 3
    g.strokeRect(5, 5, w - 10, 102)
    label(role === 'plaque' && detail ? detail : title, 19, 57, w - 38, 82, 'Georgia')
  } else if (role === 'rear') {
    label(code, 8, 57, w - 16, 109)
  } else {
    let left = 8
    if (color) {
      g.fillStyle = color
      g.fillRect(8, 13, 84, 86)
      g.fillStyle = '#ffcb68'
      left = 109
    } else if (code) {
      const width = Math.min(193, 50 + 48 * code.length)
      label(code, 3, 57, width, 102)
      left = width + 11
    }
    if (color && role === 'front' && title.includes('/')) {
      const split = title.indexOf('/')
      label(title.slice(0, split), left, 30, w - left - 10, 57)
      label(title.slice(split + 1), left, 84, w - left - 10, 53)
    } else if (detail) {
      label(title, left, 30, w - left - 10, 55)
      label(detail, left, 84, w - left - 10, 49)
    } else label(title, left, 57, w - left - 10, 85)
    if (!roll) {
      // Fine LED grid. Mipmaps average this to a solid stroke at a distance.
      g.fillStyle = 'rgba(0,0,0,.31)'
      for (let x = 0; x < w; x += 5) g.fillRect(x, 0, 1, 112)
      for (let y = 0; y < 112; y += 5) g.fillRect(0, y, w, 1)
    }
  }
  const map = new T.CanvasTexture(board)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshBasicMaterial({ map, toneMapped: false })
  const message =
    role === 'rear'
      ? code
      : cable
        ? role === 'plaque' && detail
          ? detail
          : title
        : [code, title, detail].filter(Boolean).join(' · ')
  material.name = [message, color].filter(Boolean).join(' ')
  return material
}

// Bodies are shared templates. Keep only the signs in use by nearby vehicles,
// and never mutate a material that another direction of this line is using.
export class Displays {
  private active = new Map<string, { material: T.MeshBasicMaterial; users: number }>()
  connect(mesh: T.Object3D, s: Sample) {
    const held: string[] = []
    for (const part of mesh.children) {
      if (!(part instanceof T.Mesh) || !part.name.startsWith('destination-')) continue
      const role = part.name.slice('destination-'.length) as Panel
      const key = JSON.stringify([s.kind, s.route, role, headsign(s)])
      let item = this.active.get(key)
      if (!item) {
        item = { material: paint(s, role), users: 0 }
        this.active.set(key, item)
      }
      item.users++
      held.push(key)
      part.material = item.material
    }
    return () => {
      for (const key of held) {
        const item = this.active.get(key)!
        if (!--item.users) {
          item.material.map?.dispose()
          item.material.dispose()
          this.active.delete(key)
        }
      }
    }
  }
}
