const $=id=>document.getElementById(id);
const say=(id,t,bad)=>{$(id).textContent=t;$(id).className=bad?'bad':''};
function tab(json){$('json').hidden=!json;$('regex').hidden=json;$('tr').setAttribute('aria-pressed',!json);$('tj').setAttribute('aria-pressed',json)}
$('tr').onclick=()=>tab(false);$('tj').onclick=()=>tab(true);
// Matching runs in a worker so a runaway pattern cannot freeze the page.
const code=`onmessage=e=>{const{p,f,t}=e.data;try{const re=new RegExp(p,f),out=[];let m;while((m=re.exec(t))&&out.length<500){out.push({i:m.index,s:m[0],g:m.slice(1)});if(!re.global&&!re.sticky)break;if(!m[0])re.lastIndex+=(re.unicode||re.unicodeSets)&&t.codePointAt(re.lastIndex)>65535?2:1}postMessage({out})}catch(x){postMessage({err:x.message})}}`;
const url=URL.createObjectURL(new Blob([code],{type:'text/javascript'}));
let w,timer;
function run(){
  if(w)w.terminate();clearTimeout(timer);
  const t=$('text').value,p=$('pat').value;
  const clear=()=>{$('marked').textContent=t;$('groups').textContent=''};
  if(!p){clear();say('rs','Enter a pattern.');return}
  w=new Worker(url);
  timer=setTimeout(()=>{w.terminate();clear();say('rs','This pattern takes too long. Simplify nested repeats such as (a+)+.',true)},1000);
  w.onmessage=({data})=>{
    clearTimeout(timer);w.terminate();
    if(data.err){clear();say('rs',data.err,true);return}
    let at=0;const parts=[];
    for(const m of data.out){const k=document.createElement('mark');k.textContent=m.s;parts.push(t.slice(at,m.i),k);at=m.i+m.s.length}
    parts.push(t.slice(at));$('marked').replaceChildren(...parts);
    say('rs',data.out.length===1?'1 match':data.out.length+' matches'+(data.out.length===500?' (showing the first 500)':''));
    $('groups').textContent=data.out.map((m,i)=>'Match '+(i+1)+': '+m.s+m.g.map((g,j)=>'\n  group '+(j+1)+': '+(g??'(none)')).join('')).join('\n');
  };
  w.postMessage({p,f:$('flags').value,t});
}
['pat','flags','text'].forEach(i=>$(i).oninput=run);
function json(space){
  try{$('src').value=JSON.stringify(JSON.parse($('src').value),null,space);say('js','Valid JSON.')}
  catch(e){say('js','Not valid JSON. '+e.message,true)}
}
$('fmt').onclick=()=>json(2);$('min').onclick=()=>json(0);
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText($('src').value);say('js','Copied.')}catch(e){$('src').select();say('js','Copying is blocked here. The text is selected, so copy it by hand.')}};
run();
