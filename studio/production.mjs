import {planScenes} from "../storyboard-toolkit/planner.mjs";

export function parseCast(text) {
  if(typeof text!=="string")throw new TypeError("Cast must be text");
  const seen=new Set();
  return text.split(/\r?\n/).map(line=>line.trim()).filter(Boolean).map(line=>{
    const colon=line.indexOf(":");
    if(colon<1||!line.slice(colon+1).trim())throw new Error("Use Name: visual description for each character.");
    const name=line.slice(0,colon).trim(),description=line.slice(colon+1).trim();
    if(!name||seen.has(name.toLowerCase()))throw new Error("Character names must be unique.");
    seen.add(name.toLowerCase());
    return {name,description};
  });
}

export function buildProductionPlan(script, options={}) {
  const {title="Untitled film",style="Cinematic realism",aspectRatio="16:9",cast="",maxSeconds=8,wordsPerMinute=150,creditsPerAttempt=20,attempts=2}=options;
  if(!["16:9","9:16","1:1"].includes(aspectRatio))throw new Error("Unsupported aspect ratio.");
  if(!Number.isSafeInteger(creditsPerAttempt)||creditsPerAttempt<0||creditsPerAttempt>1000000||!Number.isSafeInteger(attempts)||attempts<1||attempts>100)throw new RangeError("Invalid credit or attempt estimate.");
  const characters=parseCast(cast);
  const scenes=planScenes(script,{maxSeconds,wordsPerMinute});
  const shots=scenes.map(scene=>({...scene,durationMs:scene.endMs-scene.startMs,
    visual:"",camera:"",characterNames:[],status:"planned"}));
  const estimatedCredits=shots.length*attempts*creditsPerAttempt;
  if(!Number.isSafeInteger(estimatedCredits))throw new RangeError("Credit estimate too large.");
  return {title:String(title).trim()||"Untitled film",style:String(style).trim()||"Cinematic realism",aspectRatio,characters,shots,creditsPerAttempt,attempts,estimatedCredits};
}
export function shotPrompt(plan,shot) {
  const cast=plan.characters.filter(c=>shot.characterNames.includes(c.name));
  return [
    "PROJECT: "+plan.title,
    "SHOT "+shot.scene+" | "+(shot.durationMs/1000).toFixed(2)+" seconds | "+plan.aspectRatio,
    "VISUAL STYLE: "+plan.style,
    "VISUAL ACTION: "+(shot.visual.trim()||"[Describe the visible action and setting for this shot]"),
    "CAMERA: "+(shot.camera.trim()||"[Choose framing and camera movement]"),
    "CHARACTER REFERENCES: "+(cast.length?cast.map(c=>c.name+": "+c.description).join("; "):"No character selected; add only characters appearing in this shot."),
    "NARRATION / DIALOGUE REFERENCE: "+shot.narration,
    "CONTINUITY: Match selected character references, wardrobe, setting, lighting and preceding shot where appropriate. Avoid unrelated objects and unintended text overlays."
  ].join("\n");
}
export function productionMarkdown(plan) {
  return [ "# "+plan.title, "", "Estimated credits: "+plan.estimatedCredits+" ("+plan.shots.length+" shots × "+plan.attempts+" attempts × "+plan.creditsPerAttempt+" credits)", "User-supplied cost assumptions; not a provider quote.", "", ...plan.shots.flatMap(shot=>["## Shot "+shot.scene+" — "+shot.status,"","~~~text",shotPrompt(plan,shot).replace(/~~~/g,"~ ~ ~"),"~~~",""]) ].join("\n");
}
