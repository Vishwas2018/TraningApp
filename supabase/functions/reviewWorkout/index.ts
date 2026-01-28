// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
import { evaluateWorkout, WorkoutMetrics } from "./coachRules.ts";

/**
 * Edge Function: reviewWorkout
 *
 * This function evaluates a workout against the active Master Context and
 * stores a coach review.  It expects a JSON body with a `workout_id` and
 * optional override for the session type (e.g. "base_run", "long_run",
 * "recovery_walk").  The function fetches the workout metrics from the
 * database, calls the deterministic rules in coachRules.ts, stores the result
 * in `coach_reviews` and returns the review.
 */

serve(async (req) => {
  try {
    const { supabase } = await import("@supabase/supabase-js");
    // Access the Supabase client from the request context
    // @ts-ignore – context injection
    const client = (req as any).ctx?.supabaseClient;
    const body = await req.json();
    const workoutId = body.workout_id;
    const sessionType = body.session_type || "base_run";
    // Load workout metrics
    const { data: workout, error } = await client
      .from("workouts")
      .select("avg_hr, max_hr, duration_seconds")
      .eq("id", workoutId)
      .maybeSingle();
    if (error || !workout) {
      return new Response(
        JSON.stringify({ error: error?.message || "Workout not found" }),
        { status: 400 },
      );
    }
    const metrics: WorkoutMetrics = {
      avgHr: workout.avg_hr,
      maxHr: workout.max_hr,
      durationMinutes: workout.duration_seconds / 60,
      sessionType,
    };
    const review = evaluateWorkout(metrics);
    // Insert review into DB
    const { error: insertError } = await client.from("coach_reviews").insert({
      workout_id: workoutId,
      met_purpose: review.metPurpose,
      summary: review.summary,
      reasons: review.reasons,
      adjustments: review.adjustments,
    });
    if (insertError) {
      return new Response(JSON.stringify({ error: insertError.message }), { status: 500 });
    }
    return new Response(JSON.stringify(review), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});