/**
 * Deterministic coaching rules for evaluating workouts against a Master Context.
 *
 * The rules below reflect the non‑negotiable constraints and heart‑rate
 * framework described in your Master Context:
 *   - Aerobic base / Zone 2 workouts should have an average HR between
 *     125–140 bpm (ideal 130–135 bpm).
 *   - Brief spikes up to 145 bpm are allowed; sustained time >145 bpm
 *     constitutes intensity stacking and should be discouraged.
 *   - Recovery walks should maintain HR ≤ 120 bpm (ideal 105–115 bpm).
 *   - Strength sessions are outside the scope of HR rules and are judged by
 *     perceived stability rather than HR.
 *   - Long runs should respect weekly volume increases ≤ 10 % and long run
 *     proportion ≤ 40 % of weekly duration.
 */

export interface WorkoutMetrics {
  avgHr: number | null;
  maxHr: number | null;
  durationMinutes: number;
  sessionType: string; // e.g., "base_run", "long_run", "recovery_walk"
}

export interface ReviewResult {
  metPurpose: boolean;
  summary: string;
  reasons: Record<string, any>;
  adjustments: Record<string, any>;
}

/**
 * Evaluate a workout against the Master Context.  Returns whether the session met
 * its intended purpose along with reasons and adjustments.
 */
export function evaluateWorkout(metrics: WorkoutMetrics): ReviewResult {
  const reasons: any = {};
  const adjustments: any = {};
  let metPurpose = true;

  if (metrics.sessionType === "base_run" || metrics.sessionType === "long_run") {
    if (metrics.avgHr == null) {
      metPurpose = false;
      reasons.hr = "No heart‑rate data available.";
    } else if (metrics.avgHr < 125 || metrics.avgHr > 140) {
      metPurpose = false;
      reasons.hr = `Average HR ${metrics.avgHr.toFixed(1)} bpm outside target (125–140 bpm).`;
      if (metrics.avgHr < 125) {
        adjustments.speed = "Slightly increase run speed or reduce walk ratio to maintain Zone 2.";
      } else {
        adjustments.speed = "Reduce run speed or extend walking intervals to lower average HR.";
      }
    }
    if (metrics.maxHr != null && metrics.maxHr > 145) {
      reasons.spikes = `Maximum HR ${metrics.maxHr.toFixed(1)} bpm exceeded 145 bpm.`;
      adjustments.walk = "When HR spikes above 145 bpm, slow down or walk until HR drops into range.";
    }
  } else if (metrics.sessionType === "recovery_walk") {
    if (metrics.avgHr != null && metrics.avgHr > 120) {
      metPurpose = false;
      reasons.hr = `Average HR ${metrics.avgHr.toFixed(1)} bpm too high for recovery (≤120 bpm).`;
      adjustments.pace = "Walk slower or choose a flatter route to keep HR below 120 bpm.";
    }
  }
  const summary = metPurpose
    ? "Session met its intended purpose based on the defined heart‑rate framework."
    : "Session did not fully meet its intended purpose based on heart‑rate metrics.";
  return { metPurpose, summary, reasons, adjustments };
}