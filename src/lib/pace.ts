/* Picks a drawing resolution from how long frames take.
   Loading makes the first frames slow, so they don't count, and one stutter can't
   lower the quality because it uses the median of each group. */
const steps = [1, 0.85, 0.7, 0.55]
const warmUp = 90
const group = 60

export class Pace {
  private seen = 0
  private gaps: number[] = []
  private step = 0
  private easy = 0
  private raised = false

  /* Returns a new scale, "stop" when the device can't keep up, or null for no change. */
  next(gap: number): number | 'stop' | null {
    this.seen += 1
    if (this.seen <= warmUp) return null
    this.gaps.push(gap)
    if (this.gaps.length < group) return null
    const median = this.gaps.toSorted((a, b) => a - b)[group / 2]
    this.gaps = []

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
