import {inspectSrt} from "./validator.mjs";

function runTests(){
 const assert=(x,msg)=>{if(!x)throw new Error(msg)};
 const valid="1\n00:00:00,000 --> 00:00:02,000\nHello!\n\n2\n00:00:02,000 --> 00:00:04,000\nनमस्ते";
 assert(inspectSrt(valid).issues.length===0,"valid");
 assert(inspectSrt("\uFEFF"+valid.replace(/\n/g,"\r\n")).cueCount===2,"CRLF BOM");
 assert(inspectSrt(valid.replace("00:00:02,000 --> 00:00:04,000","00:00:01,000 --> 00:00:04,000")).issues.some(x=>x.code==="overlap"),"overlap");
 assert(inspectSrt(valid.replace("00:00:04,000","00:00:01,000")).issues.some(x=>x.code==="duration"),"duration");
 assert(inspectSrt(valid.replace("00:00:04,000","00:99:04,000")).issues.some(x=>x.code==="timing"),"bad timestamp");
 assert(inspectSrt(valid,{maxCps:1}).issues.some(x=>x.code==="reading_speed"),"reading speed");
 assert(inspectSrt(valid,{maxLineLength:3}).issues.some(x=>x.code==="line_length"),"line length");
 assert(inspectSrt("").cueCount===0,"empty file");
}
runTests();
console.log("8 checks passed");
