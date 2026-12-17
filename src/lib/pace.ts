/* Picks a drawing resolution from how long frames take.
   Loading makes the first frames slow, so they don't count, and a stutter can't lower the
   quality because the slowest tenth of each group is left out. Both waits also end after a
   few seconds, so a very slow device isn't left struggling. */
const steps = [1, 0.85, 0.7, 0.55]
const warmUp = { frames: 90, ms: 4000 }
const group = { frames: 60, ms: 2500 }
// Smooth scrolling needs a frame every 17 ms
const tooSlow = 20
const easy = 18

export class Pace {
  private warm = { frames: 0, ms: 0 }
  private gaps: number[] = []
  private waited = 0
  private step = 0
  private easyGroups = 0
  private raised = false
  private settled = false

  /* Keep this resolution from now on */
  settle(): void { this.settled = true }

  /* Returns a new scale, "stop" when the device can't keep up, or null for no change. */
  next(gap: number): number | 'stop' | null {
    if (this.warm.frames < warmUp.frames && this.warm.ms < warmUp.ms) {
      this.warm.frames += 1
      this.warm.ms += gap
      return null
    }
    this.gaps.push(gap)
    this.waited += gap
    if (this.gaps.length < group.frames && (this.waited < group.ms || this.gaps.length < 5)) return null
    const kept = this.gaps.toSorted((a, b) => a - b).slice(0, Math.ceil(this.gaps.length * 0.9))
    const usual = kept.reduce((sum, each) => sum + each, 0) / kept.length
    this.gaps = []
    this.waited = 0

    if (usual > 120) return 'stop'
    if (this.settled) return null
    if (usual > tooSlow) {
      this.easyGroups = 0
      if (this.step < steps.length - 1) { this.step += 1; return steps[this.step] }
      return usual > 60 ? 'stop' : null
    }
    // Try one step sharper after a few comfortable groups, but only once, so it can't flicker
    this.easyGroups = usual < easy ? this.easyGroups + 1 : 0
    if (this.step > 0 && this.easyGroups >= 3 && !this.raised) {
      this.raised = true
      this.easyGroups = 0
      this.step -= 1
      return steps[this.step]
    }
    return null
  }
}
