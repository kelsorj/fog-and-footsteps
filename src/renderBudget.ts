// Sustained frame time only. Ignore startup, tab switches and isolated
// streaming stalls. Recovery is deliberately slower than downscaling.
export class RenderBudget {
  scale = 1
  private seconds = 0
  private frames = 0
  private steady = 0
  sample(dt: number) {
    if (!(dt > 0 && dt < 0.25)) return false
    this.seconds += dt
    this.frames++
    if (this.seconds < 4) return false
    const fps = this.frames / this.seconds
    this.frames = this.seconds = 0
    this.steady = fps > 50 ? this.steady + 1 : 0
    const before = this.scale
    if (fps < 29) this.scale = Math.max(0.76, this.scale - 0.12)
    else if (this.steady >= 4) {
      this.scale = Math.min(1, this.scale + 0.12)
      this.steady = 0
    }
    return this.scale !== before
  }
  ratio(dpr: number, width: number, height: number) {
    return Math.min(dpr, Math.max(1, Math.sqrt(2200000 / (width * height)))) * this.scale
  }
}
