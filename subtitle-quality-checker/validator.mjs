export function parseTimestamp(value) {
  const m = /^(\d{2,}):([0-5]\d):([0-5]\d),(\d{3})$/.exec(value);
  if (!m) throw new Error("Invalid SRT timestamp: " + value);
  const ms = Number(m[1])*3600000+Number(m[2])*60000+Number(m[3])*1000+Number(m[4]);
  if (!Number.isSafeInteger(ms)) throw new Error("Timestamp exceeds safe range");
  return ms;
}

export function inspectSrt(input, {maxCps=20, maxLineLength=42}={}) {
  if (typeof input !== "string") throw new TypeError("Expected SRT text");
  if (!Number.isFinite(maxCps)||maxCps<=0||!Number.isInteger(maxLineLength)||maxLineLength<=0) throw new RangeError("Invalid quality thresholds");
  const text=input.replace(/^\uFEFF/,"").replace(/\r\n?/g,"\n").trim();
  const blocks=text?text.split(/\n[ \t]*\n+/):[];
  const issues=[];
  let previousEnd=0;
  for (let i=0;i<blocks.length;i++) {
    const [index,timing,...lines]=blocks[i].split("\n");
    const report=(code,detail)=>issues.push({cue:i+1,code,detail});
    if(index.trim()!==String(i+1)) report("sequence","Expected cue number "+(i+1));
    const match=/^\s*(\S+)\s+-->\s+(\S+)\s*$/.exec(timing||"");
    if(!match){report("timing","Malformed timing line");continue;}
    let start,end;
    try{start=parseTimestamp(match[1]);end=parseTimestamp(match[2]);}catch(e){report("timing",e.message);continue;}
    if(end<=start){report("duration","End must be after start");continue;}
    if(start<previousEnd)report("overlap","Starts before the end of an earlier cue");
    previousEnd=Math.max(previousEnd,end);
    const visible=lines.map(line=>line.replace(/<\/?(?:b|i|u|font)(?:\s[^>]*)?>/gi,""));
    if(!visible.join("").trim())report("empty","Cue has no subtitle text");
    for(let j=0;j<visible.length;j++)if(Array.from(visible[j]).length>maxLineLength)report("line_length","Line "+(j+1)+" exceeds "+maxLineLength+" characters");
    const cps=Array.from(visible.join(" ").trim()).length/((end-start)/1000);
    if(cps>maxCps)report("reading_speed",cps.toFixed(1)+" characters per second");
  }
  return {cueCount:blocks.length,issues};
}
