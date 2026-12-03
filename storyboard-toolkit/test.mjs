import {planScenes, srtTime, toSrt} from "./planner.mjs";

function tests() {
  const check = (condition, label) => { if (!condition) throw new Error(label); };
  const a = planScenes("One two three four. Five six seven eight nine ten.", {maxSeconds: 2, wordsPerMinute: 120});
  check(a.length === 3, "splitting");
  check(a[0].narration === "One two three four.", "sentence boundary");
  check(a.every((s,i)=>s.endMs-s.startMs<=2000 && s.startMs===(i?a[i-1].endMs:0)), "duration and continuity");
  check(a.map(s=>s.narration).join(" ") === "One two three four. Five six seven eight nine ten.", "word preservation");
  check(planScenes(" \n ").length === 0, "empty input");
  check(toSrt([]) === "", "empty subtitle");
  check(toSrt(a).startsWith("1\n00:00:00,000 --> 00:00:02,000\n"), "SRT format");
  check(srtTime(3661001)==="01:01:01,001", "hour formatting");
  check(planScenes("नमस्ते दुनिया। फिर मिलेंगे।",{maxSeconds:2,wordsPerMinute:60})[0].narration==="नमस्ते दुनिया।","Hindi text");
  let rejected = false; try {planScenes("hello",{maxSeconds:0});} catch(e) {rejected=e instanceof RangeError;}
  check(rejected,"invalid option");
}

tests();
console.log("10 checks passed");
