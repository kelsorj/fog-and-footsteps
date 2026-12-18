import * as T from 'three'
import { Elevation, type Finish } from '../geometry'
import { bus } from './bus'
import { cableCar } from './cable'
import { Coach, glazing } from './coach'
import { metro, streetcar, bart, caltrain } from './railcars'

const flat = new Elevation([0, 0, 2, 2, 1], new Float32Array(4))
export const carSize = { Metro: 11.6, BART: 21.5, Caltrain: 24.5 }
// Stations and world traffic share the same body geometry and static decals.
// Trip-dependent signs are assigned to clones only.
const fleets = new WeakMap<Finish, { templates: Map<string, T.Group>; materials: Finish }>()
export function template(finish: Finish, name: string, size: number, index: number, count: number) {
  let fleet = fleets.get(finish)
  if (!fleet) {
    fleet = {
      templates: new Map(),
      materials: {
        ...finish,
        glazing: glazing(false),
        windshield: glazing(true),
        flat: new T.MeshStandardMaterial({
          vertexColors: true,
          side: T.DoubleSide,
          roughness: 0.39,
          metalness: 0.19,
        }),
        'unlit-panel': new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
      },
    }
    fleets.set(finish, fleet)
  }
  const tail = index > 0 && index === count - 1
  const cab = index === 0 || tail
  const powered = name === 'Caltrain' && (index === 1 || index === count - 2)
  const variant = tail ? 'tail' : cab ? 'cab' : powered ? 'power' : 'coach'
  const key = name + '-' + size + '-' + variant
  const cached = fleet.templates.get(key)
  if (cached) return cached
  const b = new Coach(flat, fleet.materials)
  switch (name) {
    case 'Bus':
    case 'Trolleybus':
      bus(b, name === 'Trolleybus', count === 2, tail)
      break
    case 'Metro':
      metro(b, tail)
      break
    case 'Streetcar':
      streetcar(b)
      break
    case 'Caltrain':
      caltrain(b, cab, tail, powered)
      break
    case 'BART':
      bart(b, cab, tail)
      break
    default:
      cableCar(b, name === 'California', size)
  }
  const group = b.finish(size, tail && (name === 'Metro' || name === 'BART' || name === 'Caltrain'))
  group.userData.variant = key
  fleet.templates.set(key, group)
  return group
}
