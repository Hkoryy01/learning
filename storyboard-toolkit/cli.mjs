import {readFileSync, writeFileSync} from "node:fs";
import {planScenes,toSrt} from "./planner.mjs";

try {
  const [input, output="scenes", seconds="10", wpm="150", ...extra] = process.argv.slice(2);
  if (!input || extra.length) throw new Error("Usage: node cli.mjs INPUT.txt [OUTPUT_PREFIX] [MAX_SECONDS] [WORDS_PER_MINUTE]");
  const scenes=planScenes(readFileSync(input,"utf8"),{maxSeconds:Number(seconds),wordsPerMinute:Number(wpm)});
  writeFileSync(output+".json",JSON.stringify(scenes,null,2)+"\n",{flag:"wx"});
  writeFileSync(output+".srt",toSrt(scenes),{flag:"wx"});
  console.log("Created "+scenes.length+" scenes");
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
