import type { RailNetwork } from '../railNetwork'
import type * as T from 'three'
import type { Walker } from '../physics'
import type { Finish } from '../geometry'
import { TrafficMap } from './map'
import { StreetTraffic } from './models'
import { type Network, type Sample } from './service'

export class Traffic {
  map: TrafficMap
  street: StreetTraffic
  samples: Sample[] = []
  private last = -Infinity
  private mode = 0
  constructor(
    public net: Network,
    scene: T.Scene,
    private player: Walker,
    finish: Finish,
    tracks: RailNetwork,
  ) {
    this.map = new TrafficMap(net)
    this.street = new StreetTraffic(scene, player, finish, tracks)
  }
  tick(dt: number) {
    this.map.city.tick()
    const now = this.map.seconds
    const jump = this.mode !== this.map.simulation || Math.abs(now - this.last) > 2
    if (jump || now - this.last >= 0.5) {
      this.mode = this.map.simulation
      this.last = now
      this.samples = this.net.sample(now, !!this.mode)
      const has511 =
        this.samples.some((v) => v.source === 'Position') ||
        !!this.map.city.data.disruptions?.length ||
        (!this.map.simulation && !!this.map.city.data.ferries?.length)
      const hasRoads = !this.map.simulation && !!this.map.city.data.roads?.length
      const hasAir = this.samples.some((v) => v.kind === 'air')
      document.getElementById('feed-credit')!.hidden = !has511 && !hasRoads && !hasAir
      document.getElementById('transit-credit')!.hidden = !has511 && !hasRoads
      document.getElementById('sky-credit')!.hidden = !hasAir
      const personal = this.net.feeds.air?.provider === 'adsb.fi'
      const name = personal ? 'adsb.fi' : 'adsb.lol · ODbL'
      for (const id of ['air-credit', 'sky-credit']) {
        const credit = document.getElementById(id) as HTMLAnchorElement
        if (credit.textContent === name) continue
        credit.textContent = name
        credit.href = personal ? 'https://adsb.fi/' : 'https://www.adsb.lol/'
      }
      document.getElementById('map-credit')!.hidden = !has511 && !hasRoads
      this.street.set(this.samples, jump)
    }
    this.street.tick(dt)
    this.map.draw(now, this.samples, [this.player.position.x, this.player.position.z], now - this.last)
  }
}
