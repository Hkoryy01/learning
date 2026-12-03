import {planScenes,toSrt} from "../storyboard-toolkit/planner.mjs";
import {inspectSrt} from "../subtitle-quality-checker/validator.mjs";

const byId=id=>document.getElementById(id);
let scenes=[];
const outputButtons=["json","srt","transfer"];
function resetOutput(){
  scenes=[];
  byId("scenes").replaceChildren();
  byId("plan-status").textContent="";
  for(const id of outputButtons)byId(id).disabled=true;
}
function download(name,content,type){
  const url=URL.createObjectURL(new Blob([content],{type}));
  const a=document.createElement("a");
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
}
for(const id of ["story","seconds","wpm"])byId(id).addEventListener("input",resetOutput);
byId("example").addEventListener("click",()=>{
  byId("story").value="The valley fell silent. A lantern flickered in the distance. The traveler stopped to listen. A familiar voice called from beyond the old wooden gate. She turned toward the sound and smiled.";
  resetOutput();byId("story").focus();
});
byId("plan-form").addEventListener("submit",event=>{
  event.preventDefault();resetOutput();
  try{
    scenes=planScenes(byId("story").value,{maxSeconds:Number(byId("seconds").value),wordsPerMinute:Number(byId("wpm").value)});
    if(!scenes.length){byId("plan-status").textContent="Enter some narration first.";return;}
    const fragment=document.createDocumentFragment();
    for(const scene of scenes){
      const card=document.createElement("article"),title=document.createElement("strong"),p=document.createElement("p");
      title.textContent="Scene "+scene.scene+" · "+(scene.startMs/1000).toFixed(2)+"–"+(scene.endMs/1000).toFixed(2)+"s";
      p.textContent=scene.narration;card.append(title,p);fragment.append(card);
    }
    byId("scenes").append(fragment);
    byId("plan-status").textContent=scenes.length+" scenes · "+(scenes.at(-1).endMs/1000).toFixed(2)+" seconds estimated";
    for(const id of outputButtons)byId(id).disabled=false;
  }catch(error){byId("plan-status").textContent=error.message;}
});
byId("json").addEventListener("click",()=>download("storyboard.json",JSON.stringify(scenes,null,2),"application/json"));
byId("srt").addEventListener("click",()=>download("storyboard.srt",toSrt(scenes),"text/plain;charset=utf-8"));
byId("transfer").addEventListener("click",()=>{byId("subtitles").value=toSrt(scenes);byId("check-form").requestSubmit();byId("subtitles").focus();});
let fileRequest=0;
byId("subtitles").addEventListener("input",()=>{fileRequest++;byId("check-status").textContent="";byId("issues").replaceChildren();});
byId("file").addEventListener("change",async event=>{
  const file=event.target.files[0],request=++fileRequest;
  if(!file)return;
  try{
    if(file.size>2*1024*1024)throw new Error("Choose a subtitle file smaller than 2 MiB.");
    const text=await file.text();
    if(request!==fileRequest)return;
    byId("subtitles").value=text;
    byId("issues").replaceChildren();
    byId("check-status").textContent="Loaded "+file.name;
  }catch(error){if(request===fileRequest)byId("check-status").textContent=error.message;}
});
byId("check-form").addEventListener("submit",event=>{
  event.preventDefault();byId("issues").replaceChildren();
  try{
    const report=inspectSrt(byId("subtitles").value,{maxCps:Number(byId("cps").value),maxLineLength:Number(byId("line-length").value)});
    byId("check-status").textContent=report.cueCount?report.cueCount+" cues · "+report.issues.length+" issues":"No subtitle cues found.";
    for(const issue of report.issues){const li=document.createElement("li");li.textContent="Cue "+issue.cue+" · "+issue.code+": "+issue.detail;byId("issues").append(li);}
  }catch(error){byId("check-status").textContent=error.message;}
});
