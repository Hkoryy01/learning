import {readFileSync} from "node:fs";
import {inspectSrt} from "./validator.mjs";
try {
  if(process.argv.length!==3) throw new Error("Usage: node cli.mjs FILE.srt");
  const report=inspectSrt(readFileSync(process.argv[2],"utf8"));
  console.log(JSON.stringify(report,null,2));
  process.exitCode=report.issues.length?1:0;
} catch(error){console.error(error.message);process.exitCode=2;}
