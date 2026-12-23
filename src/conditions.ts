import { anchorPanel } from './mapLayers'
import { project } from './traffic/service'
import * as T from 'three'
import { atMinute, currentWeather, presets, sanFrancisco, sunlight, weatherAt, type Sky } from './daylight'
import type { Finish } from './geometry'
import type { TrafficMap } from './traffic/map'

const get = (id: string) => document.getElementById(id)!
const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  hour: 'numeric',
  minute: '2-digit',
})
const date = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  month: 'short',
  day: 'numeric',
  timeZoneName: 'short',
})
const onset = new Intl.DateTimeFormat('en-US', {
  timeZone: 'America/Los_Angeles',
  month: 'short',
  day: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  timeZoneName: 'short',
})
const icons = {
  clear:
    'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 14a9.5 9.5 0 0 1-11-11A9.5 9.5 0 1 0 21 14Z',
  fog: 'M4 7h13M7 12h14M3 17h14',
  clouds: 'M6 18a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.8 1A4 4 0 1 1 18 18Z',
  rain: 'M6 15a4 4 0 0 1 0-8 6 6 0 0 1 11.5.7A4 4 0 0 1 18 15M9 14l-2 5m7-5-3 8m7-5-1 3',
}

// Keep the existing HDR for reflections and cloud texture. Blend the horizon
// with the same colour used by the world's distance fog.
function skyDome(texture: T.Texture) {
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      hdr: { value: texture },
      sun: { value: new T.Vector3() },
      haze: { value: new T.Color() },
      cover: { value: 0 },
      daylight: { value: 0 },
      twilight: { value: 0 },
      drift: { value: 0 },
    },
    vertexShader: `
      varying vec3 ray;
      void main() {
        ray = position;
        gl_Position = (projectionMatrix * modelViewMatrix * vec4(position, 1.)).xyww;
      }`,
    fragmentShader: `
      varying vec3 ray;
      uniform vec3 sun, haze;
      uniform sampler2D hdr;
      uniform float cover, daylight, twilight, drift;
      void main() {
        vec3 d = normalize(ray);
        float h = max(0., d.y);
        float angle = dot(d, sun);
        vec2 uv = vec2(fract(atan(d.z,d.x)*0.159155 + .325 + drift), asin(h)*.31831 + .5);
        vec3 cloud = min(texture2D(hdr, uv).rgb, vec3(1.8));
        vec3 night = vec3(.004,.009,.033);
        vec3 blue = vec3(.085,.30,.68);
        vec3 sky = mix(blue, cloud, smoothstep(.0,.65,cover));
        sky = mix(sky, vec3(.42,.49,.54) + cloud*.21, smoothstep(.6,1.,cover));
        sky = mix(night, sky, daylight);
        vec3 sunset = vec3(1.6,.32,.075) * twilight * (1.-cover*.8);
        sky = mix(haze, sky, smoothstep(0.,.47,h));
        sky += sunset * pow(max(angle,0.), 6.) * exp(-h*3.);
        float disk = smoothstep(.99992,.99997,angle);
        sky += (vec3(1.,.85,.58)*disk*6. + vec3(1.,.65,.4)*pow(max(angle,0.),85.)*.55)
          * (1.-cover) * daylight;
        vec3 grid = floor(d * 390.);
        float star = fract(sin(dot(grid,vec3(17.1,63.77,72.83))) * 45982.12);
        sky += vec3(.65,.79,1.) * step(.9988,star) * (1.-daylight) * (1.-cover) * smoothstep(0.,.38,h);
        gl_FragColor = vec4(sky,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(20000, 40, 24), material)
  dome.name = 'San Francisco sky'
  dome.renderOrder = -100
  dome.frustumCulled = false
  return dome
}

function showers() {
  const geometry = new T.BufferGeometry()
  const points = new Float32Array(1600 * 6)
  for (let i = 0; i < points.length; i += 6) {
    points[i] = Math.random() * 36 - 18
    points[i + 1] = Math.random() * 22 - 11
    points[i + 2] = Math.random() * 36 - 18
  }
  geometry.setAttribute('position', new T.BufferAttribute(points, 3).setUsage(T.DynamicDrawUsage))
  const streaks = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({
      color: 0xc1d6eb,
      transparent: true,
      depthWrite: false,
      opacity: 0.32,
    }),
  )
  streaks.name = 'Rain'
  streaks.frustumCulled = false
  return streaks
}

export class Conditions {
  private windowLight = { value: 0 }
  private dome: ReturnType<typeof skyDome>
  private rain = showers()
  private weather?: ReturnType<typeof weatherAt>
  private grid: Awaited<ReturnType<typeof currentWeather>> = []
  private lastX = Infinity
  private lastZ = Infinity
  private lastData?: TrafficMap['city']['data']
  private override?: Sky
  private checking = true
  private next = 0
  private lastSun = -Infinity
  private clockMode = -1
  private range = get('hour') as HTMLInputElement
  private time = get('set-time') as HTMLInputElement
  private source = get('weather') as HTMLSelectElement
  local = sanFrancisco(Date.now() / 1000)
  dark = false
  wet = false
  constructor(
    private scene: T.Scene,
    private map: TrafficMap,
    private ambient: T.HemisphereLight,
    private finish: Finish,
  ) {
    // Select panes by atlas cell. This keeps the same windows lit as tiles
    // stream back in, with the mullions and curtains still visible.
    finish.glass.onBeforeCompile = (shader) => {
      shader.uniforms.windowLight = this.windowLight
      shader.fragmentShader =
        'uniform float windowLight;\n' +
        shader.fragmentShader.replace(
          '#include <emissivemap_fragment>',
          `#include <emissivemap_fragment>
        vec2 room = floor(vMapUv * 8.);
        float lit = step(.69,fract(dot(room,vec2(.717,.393))));
        vec2 border = abs(fract(vMapUv * 8.) - .5);
        float pane = 1. - smoothstep(.39,.43,max(border.x,border.y));
        totalEmissiveRadiance += vec3(1.0,.61,.28)*windowLight*lit*pane*
          smoothstep(.004,.1,diffuseColor.b);`,
        )
    }
    this.dome = skyDome(scene.background as T.Texture)
    scene.background = null
    scene.add(this.dome, this.rain)
    const select = (minutes: number) => {
      this.map.replay(true, atMinute(Date.now() / 1000, minutes))
      this.next = 0
    }
    this.range.oninput = () => select(this.range.valueAsNumber)
    this.time.onchange = () => {
      if (this.time.value) select(this.time.valueAsNumber / 60000)
    }
    get('real-time').onclick = () => {
      this.map.replay(false)
      this.next = 0
    }
    this.source.onchange = () => {
      this.override = this.source.value === 'auto' ? undefined : (this.source.value as Sky)
      this.next = 0
    }
    anchorPanel('clock-mode')
    this.time.onblur = () => {
      this.next = 0
    }
    const refresh = async () => {
      const reading = await currentWeather(project)
      if (reading.length) this.grid = reading
      this.checking = false
      this.next = 0
      window.setTimeout(refresh, reading.length ? 900000 : 120000)
    }
    void refresh()
  }

  private update(now: number, sun: T.DirectionalLight) {
    const u = this.dome.material.uniforms
    this.local = sanFrancisco(now)
    const { x, y, z } = sunlight(now, this.local.ordinal)
    const day = T.MathUtils.smoothstep(y, -0.14, 0.14)
    const twilight = Math.exp(-Math.pow(y / 0.13, 2))
    this.dark = y < 0.03
    this.weather = weatherAt(this.grid, this.lastX, this.lastZ, Date.now() / 1000)
    const live = this.override ? undefined : this.weather
    const sky = this.override ?? live?.sky ?? 'clear'
    const { cover, rain, visibility } = live ?? presets[sky]
    this.wet = !!rain
    this.windowLight.value = (1 - day) * (this.local.minutes < 330 ? 0.32 : 0.86)
    const asphalt = this.finish.asphalt as T.MeshStandardMaterial
    asphalt.roughness = this.wet ? 0.34 : 0.9
    asphalt.color.setHex(this.wet ? 0x727e8b : 0xaaaeb4)
    u.sun.value.set(x, y, z)
    u.cover.value = cover
    u.daylight.value = day
    u.twilight.value = twilight
    u.haze.value
      .set(0x35425a)
      .lerp(new T.Color(0xc0d7e9), day)
      .lerp(new T.Color(0xe79b76), twilight * 0.74 * (1 - cover * 0.8))
      .lerp(new T.Color(this.dark ? 0x414e5f : 0xaab6bf), cover * 0.56)
    this.scene.environmentIntensity = 0.065 + day * 0.27
    this.ambient.color.set(0xb9d0ff).lerp(new T.Color(0xd5e7ff), day)
    this.ambient.intensity = 0.59 + day * (0.5 + cover * 0.8)
    sun.intensity = 0.27 + day * (2.87 - 2.72 * cover)
    sun.color
      .set(0xacc9ff)
      .lerp(new T.Color(0xffe3c3), day)
      .lerp(new T.Color(0xff9250), twilight * 0.84)
    this.rain.geometry.setDrawRange(0, 2 * Math.min(1600, Math.floor(240 + rain * 360)))
    this.rain.material.opacity = 0.31 + day * 0.23
    const manual = !!this.map.simulation
    get('clock-mode').classList.toggle('custom', manual)
    get('sf-time').textContent = clock.format(now * 1000)
    get('sky-icon').setAttribute('d', icons[sky === 'clear' && this.dark ? 'moon' : sky])
    get('sf-weather').textContent = live
      ? live.degrees + '°F · ' + live.label
      : this.override
        ? presets[sky].label
        : this.checking
          ? 'Weather…'
          : 'Offline'
    const report = get('report')
    if (live) {
      const link = document.createElement('a')
      link.href = live.source === 'Open-Meteo' ? 'https://open-meteo.com/' : 'https://www.weather.gov/'
      link.target = '_blank'
      link.rel = 'noopener'
      link.textContent = live.source
      report.replaceChildren(
        live.site ? live.site + ' estimate · ' : '',
        link,
        ' · ' +
          clock.format(live.at * 1000) +
          ' PT · ' +
          Math.round((visibility / 1609) * 10) / 10 +
          ' mi visibility',
      )
    } else
      report.textContent = this.override
        ? 'Weather preview. Select Live weather for current conditions.'
        : this.checking
          ? 'Checking conditions…'
          : 'Weather unavailable. Using clear skies and retrying automatically.'
    get('time-zone').textContent = date.format(now * 1000)
    get('real-time').setAttribute('aria-pressed', String(!manual))
    const minutes = this.local.minutes
    this.range.value = String(minutes)
    this.range.setAttribute('aria-valuetext', clock.format(now * 1000))
    if (document.activeElement !== this.time) this.time.valueAsNumber = minutes * 60000
    get('traffic-note').textContent =
      'Cars and parking are simulated. ' +
      (manual
        ? 'Scheduled transit. Water level and alerts stay current.' + (live ? ' Weather stays live.' : '')
        : 'Transit uses live feeds when available.')
  }

  private coast() {
    const { tide, alerts } = this.map.city.data
    const now = Date.now() / 1000
    const level = tide && tide.level * 3.28084
    get('water-level').textContent =
      tide && level !== undefined
        ? [
            (level > 0 ? '+' : '') + level.toFixed(1) + ' ft from mean sea level',
            tide.trend,
            clock.format(tide.at * 1000) + ' PT',
          ]
            .filter(Boolean)
            .join(' · ')
        : 'No recent reading · Using mean sea level'
    const badge = get('alert-count')
    badge.hidden = !alerts?.length
    badge.textContent = alerts?.length ? alerts.length + ' alert' + (alerts.length === 1 ? '' : 's') : ''
    const list = get('warnings')
    const entries = alerts?.map((alert) => {
      const row = document.createElement('li')
      row.textContent = alert.name
      row.title = alert.headline
      if (alert.onset && alert.onset > now) {
        const time = document.createElement('small')
        time.textContent = 'From ' + onset.format(alert.onset * 1000)
        row.append(time)
      }
      return row
    })
    if (entries?.length) list.replaceChildren(...entries)
    else list.textContent = alerts ? 'No active alerts' : 'Alerts unavailable'
  }

  sync(stamp: number, sun: T.DirectionalLight, x: number, z: number) {
    const now = this.map.seconds
    this.scene.userData.sfTime = now * 1000
    if (this.lastData !== this.map.city.data) {
      this.coast()
      this.lastData = this.map.city.data
    }
    if (
      stamp >= this.next ||
      this.clockMode !== this.map.simulation ||
      Math.hypot(this.lastX - x, this.lastZ - z) > 115
    ) {
      this.lastX = x
      this.lastZ = z
      this.update(now, sun)
      this.next = stamp + Math.min(10000, (60 - (now % 60)) * 1000)
      this.clockMode = this.map.simulation
    }
  }

  tick(dt: number, camera: T.Camera, sun: T.DirectionalLight, x: number, y: number, z: number, zoom: number) {
    const now = this.map.seconds
    const u = this.dome.material.uniforms
    this.dome.position.copy(camera.position)
    u.drift.value += dt * 0.0003
    if (
      Math.abs(now - this.lastSun) > 60 ||
      Math.hypot(sun.target.position.x - x, sun.target.position.z - z) > 26
    ) {
      this.lastSun = now
      sun.target.position.set(x, y, z)
      const d = u.sun.value
      sun.position
        .set(d.x, Math.max(0.1, Math.abs(d.y)), d.z)
        .setLength(192)
        .add(sun.target.position)
      sun.shadow.needsUpdate = true
    }
    // CityWorld restores the base fog range for this zoom before every call.
    const fog = this.scene.fog as T.Fog
    fog.color.copy(u.haze.value)
    const weather = this.override ? presets[this.override] : (this.weather ?? presets.clear)
    const fade = T.MathUtils.smoothstep(zoom, 0.4, 1.35)
    fog.far = T.MathUtils.lerp(Math.min(fog.far, Math.max(130, weather.visibility)), fog.far, fade)
    fog.near = Math.min(fog.near, fog.far * 0.14)
    this.rain.visible = this.wet && zoom < 0.7
    if (this.rain.visible) {
      this.rain.position.copy(camera.position)
      const attr = this.rain.geometry.getAttribute('position')
      const a = attr.array
      const wind = this.override ? 2 : (this.weather?.wind ?? 7) / 3.6
      for (let i = 0; i < this.rain.geometry.drawRange.count * 3; i += 6) {
        a[i] = ((a[i] + 18 + wind * dt) % 36) - 18
        a[i + 1] -= dt * 12
        if (a[i + 1] < -11) a[i + 1] += 22
        a[i + 3] = a[i] - wind * 0.023
        a[i + 4] = a[i + 1] + 0.28
        a[i + 5] = a[i + 2]
      }
      attr.needsUpdate = true
    }
  }
}
