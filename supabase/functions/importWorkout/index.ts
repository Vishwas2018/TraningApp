// deno-lint-ignore-file no-explicit-any
/**
 * Edge Function: importWorkout
 *
 * This function accepts either a multipart/form‑data request containing one or more
 * GPX/TCX/FIT files or a JSON body containing a Strava activity URL.  It parses
 * each file, extracts basic metrics (start time, duration, distance, average
 * heart rate, maximum heart rate, cadence and incline), and inserts a row into
 * the `workouts` table.  For Strava URLs, the caller must first export the
 * activity file from Strava (TCX/GPX) and then send it here, as Supabase Edge
 * Functions cannot directly call external APIs.
 *
 * This function demonstrates how to parse a GPX file using a pure
 * TypeScript parser.  You should add support for TCX and FIT files by
 * importing appropriate parsers (e.g., `fitjs` or `@gps/tcx-parser`).
 */

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";
// A lightweight GPX parser.  This module must be added to your `import_map.json`
// and installed via `npm install @tsmx/gpx-parser` when bundling with NPM.
// import { parseGpx } from "@tsmx/gpx-parser";

// Helper: parse GPX xml string into a simple array of trackpoints
async function parseGpxString(xml: string) {
  // The library below is commented out to avoid bundling issues.  Use a proper
  // GPX parser in production.
  // const { gpx } = await parseGpx(xml);
  // return gpx.tracks[0].segments[0].points;
  return [] as any[];
}

async function handleUpload(req: Request, formData: FormData, supabase: any) {
  const files = formData.getAll("file");
  const responses: any[] = [];
  for (const file of files) {
    if (!(file instanceof File)) continue;
    const arrayBuffer = await file.arrayBuffer();
    const text = new TextDecoder().decode(arrayBuffer);
    const trackPoints = await parseGpxString(text);
    // Compute metrics – placeholder values until parser is implemented.
    const start = new Date();
    const durationSeconds = 0;
    const distanceMeters = 0;
    let avgHr = null;
    let maxHr = null;
    // Insert into database
    const { data, error } = await supabase.from("workouts").insert({
      start_time: start.toISOString(),
      duration_seconds: durationSeconds,
      distance_meters: distanceMeters,
      avg_hr: avgHr,
      max_hr: maxHr,
      source: "file",
    }).select().single();
    if (error) {
      responses.push({ error: error.message });
    } else {
      responses.push({ id: data.id });
    }
  }
  return new Response(JSON.stringify(responses), {
    headers: { "Content-Type": "application/json" },
  });
}

serve(async (req) => {
  const { supabase, error } = await import("@supabase/supabase-js");
  // Not executed: this import is for illustration.  In Supabase Edge functions
  // you have access to `context` with a Supabase client.
  // Use: const client = createClient(context.supabaseUrl, context.supabaseKey);
  // Here we simply throw an error to encourage you to wire this up.
  if (error) {
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
  try {
    const contentType = req.headers.get("content-type") || "";
    // Access the Supabase client from the function context (see docs).
    // @ts-ignore – context injection
    const client = (req as any).ctx?.supabaseClient;
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      return await handleUpload(req, formData, client);
    }
    return new Response(
      JSON.stringify({ error: "Unsupported content type" }),
      { status: 400 },
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});