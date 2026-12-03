import {buildProductionPlan,shotPrompt,productionMarkdown} from "./production.mjs";
const $=id=>document.getElementById(id);
let plan=null;
function element(tag,text){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;}
function field(parent,label,control){const wrap=element("label",label);wrap.append(control);parent.append(wrap);return control;}
function updateSummary(){const complete=plan.shots.filter(s=>s.status==="complete").length;const seconds=plan.shots.at(-1)?.endMs/1000||0;$("summary").textContent=plan.shots.length+" shots · "+seconds.toFixed(1)+"s estimated narration · "+plan.estimatedCredits+" estimated credits · "+complete+"/"+plan.shots.length+" complete";}
function download(name,contents,type){const url=URL.createObjectURL(new Blob([contents],{type}));const a=element("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function render(){
  $("shots").replaceChildren();updateSummary();
  $("export-json").disabled=$("export-md").disabled=!plan.shots.length;
  for(const shot of plan.shots){
    const card=element("article");card.className="shot";card.append(element("h3","Shot "+shot.scene+" · "+(shot.durationMs/1000).toFixed(2)+"s"),element("p",shot.narration));
    const visual=field(card,"Visible action and setting",element("textarea"));visual.rows=3;visual.value=shot.visual;
    const camera=field(card,"Camera direction",element("input"));camera.value=shot.camera;
    const cast=element("fieldset");cast.append(element("legend","Characters in this shot"));
    if(!plan.characters.length)cast.append(element("p","No character references in brief."));
    for(const c of plan.characters){const label=element("label"),check=element("input");check.type="checkbox";label.append(check,document.createTextNode(c.name));cast.append(label);check.checked=shot.characterNames.includes(c.name);check.addEventListener("change",()=>{shot.characterNames=plan.characters.filter(x=>x.name===c.name?check.checked:shot.characterNames.includes(x.name)).map(x=>x.name);refresh();});}
    card.append(cast);
    const status=field(card,"Production status",element("select"));for(const value of ["planned","generating","complete"]){const option=element("option",value);option.value=value;status.append(option);}status.value=shot.status;
    const prompt=element("pre"),copy=element("button","Copy prompt"),notice=element("p");copy.type="button";notice.setAttribute("role","status");
    function refresh(){prompt.textContent=shotPrompt(plan,shot);updateSummary();}
    visual.addEventListener("input",()=>{shot.visual=visual.value;refresh();});camera.addEventListener("input",()=>{shot.camera=camera.value;refresh();});status.addEventListener("change",()=>{shot.status=status.value;refresh();});
    copy.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(shotPrompt(plan,shot));notice.textContent="Copied.";}catch{notice.textContent="Clipboard unavailable. Select and copy the prompt text manually.";}});card.append(prompt,copy,notice);refresh();$("shots").append(card);
  }
}
$("brief").addEventListener("submit",e=>{e.preventDefault();if(plan&&!confirm("Replace the current shot list and its edits?"))return;try{const next=buildProductionPlan($("script").value,{title:$("title").value,style:$("style").value,aspectRatio:$("ratio").value,cast:$("cast").value,maxSeconds:Number($("seconds").value),wordsPerMinute:Number($("wpm").value),creditsPerAttempt:Number($("credits").value),attempts:Number($("attempts").value)});if(!next.shots.length)throw new Error("Enter a script.");plan=next;render();$("status").textContent="Plan created. Choose characters and add visible actions before exporting.";}catch(error){$("status").textContent=error.message;}});
$("example").addEventListener("click",()=>{$("script").value="The valley lay under snow. Gudrun waited beside the farmhouse door. A lantern flickered across the frozen field. She heard a familiar voice and turned toward the road.";$("cast").value="Gudrun: young woman, dark braided hair, charcoal wool cloak\nTraveler: weathered face, brown wool coat, leather boots";});
$("export-json").addEventListener("click",()=>download("production-plan.json",JSON.stringify(plan,null,2),"application/json"));
$("export-md").addEventListener("click",()=>download("shot-prompts.md",productionMarkdown(plan),"text/markdown;charset=utf-8"));
