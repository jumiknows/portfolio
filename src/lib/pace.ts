/* Picks a drawing resolution from how long frames take.
   Loading makes the first frames slow, so they don't count, and one stutter can't
   lower the quality because it uses the median of each group. Both waits also end
   after a few seconds, so a very slow device isn't left struggling. */
const steps = [1, 0.85, 0.7, 0.55]
const warmUp = { frames: 90, ms: 4000 }
const group = { frames: 60, ms: 2500 }

export class Pace {
  private warm = { frames: 0, ms: 0 }
  private gaps: number[] = []
  private waited = 0
  private step = 0
  private easy = 0
  private raised = false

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
    const median = this.gaps.toSorted((a, b) => a - b)[this.gaps.length >> 1]
    this.gaps = []
    this.waited = 0

    if (median > 120) return 'stop'
    if (median > 30) {
      this.easy = 0
      if (this.step < steps.length - 1) { this.step += 1; return steps[this.step] }
      return median > 60 ? 'stop' : null
    }
    // Try one step sharper after a few comfortable groups, but only once, so it can't flicker
    this.easy = median < 19 ? this.easy + 1 : 0
    if (this.step > 0 && this.easy >= 3 && !this.raised) {
      this.raised = true
      this.easy = 0
      this.step -= 1
      return steps[this.step]
    }
    return null
  }
}
