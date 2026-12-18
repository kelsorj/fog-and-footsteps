import * as T from 'three'

type Photo = { photo: string; name: string; x: number; z: number; bearing: number; date: string; by: string }

// A separate sphere preserves the photo's viewpoint and keeps the walkable
// mesh and simulation intact while the player compares the two.
export class Panorama {
  private scene = new T.Scene()
  private sphere = new T.Mesh(new T.SphereGeometry(10, 80, 40), new T.MeshBasicMaterial({ toneMapped: false }))
  private note = document.getElementById('photo-note')!
  private button = document.getElementById('panorama')!
  private request = 0
  private current = ''
  private catalogue?: Photo[]
  open = false
  constructor() {
    this.sphere.scale.z = -1
    this.sphere.material.side = T.BackSide
    this.scene.add(this.sphere)
  }
  close() {
    this.request++
    this.note.hidden = true
    this.open = false
    this.button.innerHTML = '360° photo <kbd>P</kbd>'
  }
  async toggle(x: number, z: number) {
    if (!this.note.hidden) {
      this.close()
      return
    }
    const token = ++this.request
    this.note.hidden = false
    this.note.textContent = 'Loading the nearest 360° photo…'
    this.button.innerHTML = 'Back to game <kbd>P</kbd>'
    try {
      this.catalogue ??= (await (await fetch('./photos/panoramas.json')).json()) as Photo[]
      const distance = (p: Photo) => Math.hypot(p.x - x, p.z - z)
      const photo = this.catalogue.slice().sort((a, b) => distance(a) - distance(b))[0]
      if (this.current !== photo.photo) {
        const map = await new T.TextureLoader().loadAsync('./photos/' + photo.photo)
        if (token !== this.request) {
          map.dispose()
          return
        }
        map.colorSpace = T.SRGBColorSpace
        map.wrapS = T.RepeatWrapping
        this.sphere.material.map?.dispose()
        this.sphere.material.map = map
        this.sphere.material.needsUpdate = true
        this.current = photo.photo
      }
      if (token !== this.request) return
      // The GoPro rig in this sequence looks 90 degrees to the right
      // of its reported heading. World +X runs 9.04 degrees north of east.
      this.sphere.rotation.y = ((-photo.bearing - 9.04) * Math.PI) / 180
      this.note.textContent = photo.name + ' · ' + Math.round(distance(photo)) + ' m away · ' + photo.date
      const credit = document.createElement('a')
      credit.href = './credits.html#panoramas'
      credit.target = '_blank'
      credit.rel = 'noopener'
      credit.textContent = photo.by + ' · CC BY-SA 4.0'
      this.note.append(credit)
      this.open = true
    } catch {
      if (token === this.request) this.note.textContent = 'Photo unavailable. Press P to return.'
    }
  }
  draw(renderer: T.WebGLRenderer, camera: T.Camera) {
    this.sphere.position.copy(camera.position)
    renderer.render(this.scene, camera)
  }
}
