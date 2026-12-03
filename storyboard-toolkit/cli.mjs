import { readFileSync, writeFileSync, unlinkSync } from "node:fs";
import { planScenes, toSrt } from "./planner.mjs";

try {
  const [input, output = "scenes", seconds = "10", wpm = "150", ...extra] = process.argv.slice(2);
  if (!input || extra.length) throw new Error("Usage: node cli.mjs INPUT.txt [OUTPUT_PREFIX] [MAX_SECONDS] [WORDS_PER_MINUTE]");
  const scenes = planScenes(readFileSync(input, "utf8"), { maxSeconds: Number(seconds), wordsPerMinute: Number(wpm) });
  const jsonPath = output + ".json";
  const srtPath = output + ".srt";
  writeFileSync(jsonPath, JSON.stringify(scenes, null, 2) + "\n", { flag: "wx" });
  try {
    writeFileSync(srtPath, toSrt(scenes), { flag: "wx" });
  } catch (error) {
    // Do not leave a newly created JSON file when subtitle export fails.
    // Never remove a pre-existing output file.
    try { unlinkSync(jsonPath); } catch (cleanupError) {
      console.error("Could not remove incomplete JSON output: " + cleanupError.message);
    }
    throw error;
  }
  console.log("Created " + scenes.length + " scenes");
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
