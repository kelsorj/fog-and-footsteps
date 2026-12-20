import type { MeshLambertMaterial } from 'three'
import type { Wall } from './geometry'
import { portalSteps, type Access } from './portalSteps'
import { panel, shell, volume, type Part } from './houseDetails'
import { lettering } from './waterfrontGeometry'

// Wall distances and elevations in metres. See the reference frames in docs/city-survey.md.
export function block(w: Wall, parts: Part[], u: number, width: number, out: number, depth: number,
  base: number, top: number, color: number, cap?: number) {
  const part = volume(w, u, out - depth / 2, width, depth, base, top)
  shell(w.b, parts, part.p, base, top, color, cap)
}

export function sign(w: Wall, owned: MeshLambertMaterial[], label: string, ink: string,
  u: number, bottom: number, width: number, height: number, out = 0.14) {
  if (typeof document === 'undefined') return
  const key = lettering(w.b, 'survey-sign-' + label, label, ink)
  owned.push(w.b.materials[key] as MeshLambertMaterial)
  w.face(key, 0xffffff, u - width / 2, bottom, width, height, out)
}

// The landing needs a solid top but no wall collider across the last riser.
export function stoop(w: Wall, u: number, width: number, floor: number, run: number, near: boolean,
  access: Access | undefined, color: number) {
  w.ledge(color, u, floor - 1, width, 2, 1.1, 0.55)
  if (access) access.colliders.push(access.walker.box(...w.pt(u, floor - 0.1, 0.55), width, 0.2, 1.1, w.yaw))
  portalSteps(panel(w, u - width / 2, u + width / 2, 1.1), floor, run, near, access, [], color)
}
