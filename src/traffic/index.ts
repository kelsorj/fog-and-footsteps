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
    const now = this.map.seconds
    const jump = this.mode !== this.map.simulation || Math.abs(now - this.last) > 2
    if (jump || now - this.last >= 0.5) {
      this.mode = this.map.simulation
      this.last = now
      this.samples = this.net.sample(now, !!this.mode)
      const has511 = this.samples.some((v) => v.source === 'Position')
      document.getElementById('feed-credit')!.hidden = !has511
      document.getElementById('map-credit')!.hidden = !has511
      this.street.set(this.samples, jump)
    }
    this.street.tick(dt)
    this.map.draw(now, this.samples, [this.player.position.x, this.player.position.z], now - this.last)
  }
}
