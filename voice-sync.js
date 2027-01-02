// Gemini may return signed PCM or a WAV container even when the worker reports audio/pcm.
const VoiceSync=(()=>{
 const rate=24000;
 function decode(ctx,data){
  const raw=atob(data.audio),tag=(i)=>raw.slice(i,i+4);
  let start=0,size=raw.length,hz=Number(data.sampleRate||rate);
  if(tag(0)==='RIFF'&&tag(8)==='WAVE'){
   const u16=i=>raw.charCodeAt(i)+256*raw.charCodeAt(i+1),u32=i=>u16(i)+65536*u16(i+2);
   let format=false;size=0;
   for(let i=12;i+8<=raw.length;){
    const type=tag(i),n=u32(i+4);i+=8;
    if(type==='fmt '&&n>=16&&i+n<=raw.length){
     hz=u32(i+4);format=u16(i)===1&&u16(i+2)===1&&u16(i+14)===16;
    }
    if(type==='data'){start=i;size=n===0xffffffff?raw.length-i:n;break}
    i+=n+(n%2);
   }
   if(!format||start+size>raw.length)throw Error('Повреждённый или неподдерживаемый WAV.');
  }
  if(hz!==rate||!size||size%2)throw Error('Нужна запись PCM 16 бит, 24 кГц, моно.');
  const buffer=ctx.createBuffer(1,size/2,hz),channel=buffer.getChannelData(0);
  for(let i=0,j=start;i<channel.length;i++,j+=2){
   const v=raw.charCodeAt(j)|(raw.charCodeAt(j+1)<<8);
   channel[i]=(v>=32768?v-65536:v)/32768;
  }
  // /align wraps its input in a WAV header. Do not send it a second one.
  return {buffer,pcm:start?btoa(raw.slice(start,start+size)):data.audio};
 }

 const norm=w=>String(w).toLowerCase().replace(/ё/g,'е').replace(/[^\p{L}\d]/gu,'');
 // Compare actual tokens, not just counts. Accept split hyphens and joined numerals.
 function validate(labels,marks,duration){
  if(!Array.isArray(marks)||!marks.length)return null;
  const items=marks.map(w=>({key:norm(w?.text||''),start:Number(w?.start),end:Number(w?.end)})).filter(w=>w.key);
  let offset=0;
  for(const [i,w] of items.entries()){
   if(!Number.isFinite(w.start)||!Number.isFinite(w.end)||w.start<0||w.end<=w.start||w.end>duration+.04)return null;
   if(i&&(w.start<=items[i-1].start||w.start<items[i-1].end-.06))return null;
   w.from=offset;w.to=offset+=w.key.length;
  }
  const keys=labels.map(norm);
  if(!offset||keys.join('')!==items.map(w=>w.key).join(''))return null;
  let j=0;offset=0;
  const result=keys.map(key=>{
   if(!key)return null;
   const lookup=(i,at)=>i.start+(i.end-i.start)*(at-i.from)/i.key.length;
   while(items[j].to<=offset)j++;
   const start=lookup(items[j],offset);offset+=key.length;
   while(items[j].to<offset)j++;
   return {start,end:Math.min(duration,lookup(items[j],offset))};
  });
  return result;
 }

 // Use actual silences, including leading and trailing silence. Short consonants
 // are kept with the adjoining syllable rather than treated as phrase breaks.
 function activity(buffer){
  const data=buffer.getChannelData(0),hop=Math.round(buffer.sampleRate*.01),levels=[];
  let peak=0;
  for(let i=0;i<data.length;i+=hop){
   const n=Math.min(hop,data.length-i);let energy=0;
   for(let j=0;j<n;j++)energy+=data[i+j]**2;
   const level=Math.sqrt(energy/n);peak=Math.max(peak,level);levels.push(level);
  }
  if(peak<.0005)throw Error('Озвучка не содержит различимой речи.');
  const threshold=peak*.035,runs=[];
  for(let i=0;i<levels.length;i++){
   if(levels[i]<threshold)continue;
   if(!runs.length||i-runs.at(-1).b>=5)runs.push({a:i,b:i+1});
   else runs.at(-1).b=i+1;
  }
  const active=runs.filter(r=>r.b-r.a>=2);
  if(!active.length)throw Error('Озвучка не содержит различимой речи.');
  const first=Math.max(0,active[0].a*.01-.02),last=Math.min(buffer.duration,active.at(-1).b*.01+.02);
  const gaps=active.slice(1).map(({a},i)=>{
   const left=active[i].b*.01+.012,right=a*.01-.018;
   return {left,right,mid:(left+right)/2};
  });
  return {first,last,gaps};
 }

 // Fit all boundaries in order. Durations are measured on a clock that excludes
 // pauses. This prevents a long pause from delaying every subsequent subtitle.
 function locate(buffer,groups,marks,weight,bounds){
  const {first,last,gaps}=activity(buffer),labels=[],ends=new Set();
  for(const group of groups){labels.push(...group.join(' ').split(/\s+/).filter(Boolean));ends.add(labels.length)}
  const n=labels.length,weights=labels.map(w=>weight(w)+.45);
  if(!n||last-first<n*.025)throw Error('Запись слишком короткая для этого текста.');
  let hints=validate(labels,marks,buffer.duration);
  const voiced=hints?.filter(Boolean);
  if(!voiced?.length||Math.abs(voiced[0].start-first)>.55||Math.abs(voiced.at(-1).end-last)>.7)hints=null;
  const anchors=[{i:0,left:first,right:first}];
  let phrase=0,progress=0;
  const scale=(last-first)/weights.reduce((x,y)=>x+y,0);
  for(let i=1;i<n;i++){
   progress+=weights[i-1];
   if(!ends.has(i))continue;
   phrase++;
   if(!bounds){
    const l=hints?.[i-1],r=hints?.[i];
    const target=l&&r?(l.end+r.start)/2:first+scale*progress;
    const window=l&&r ? .5 : Math.min(3,Math.max(.7,(last-first)*.12));
    let best,score=0;
    for(const g of gaps){
     const dist=Math.abs(target-g.mid),len=g.right-g.left;
     const previous=anchors.at(-1);
     if(len<.09||dist>window||g.left<previous.right+.065*(i-previous.i)||last-g.right<(n-i)*.065)continue;
     const fit=Math.min(.55,len)*(1-(hints ? .7 : .3)*dist/window);
     if(fit>score){score=fit;best=g}
    }
    if(best)anchors.push({i,left:best.left,right:best.right});
   }
   if(bounds){
    const cut=bounds[phrase];anchors.push({i,left:cut,right:cut});
   }
  }
  anchors.push({i:n,left:last,right:last});
  const words=[];
  for(let a=1;a<anchors.length;a++){
   const prev=anchors[a-1],next=anchors[a],lo=prev.right,hi=next.left;
   const pauses=gaps.filter(g=>g.left>=lo&&g.right<=hi);
   const length=hi-lo-pauses.reduce((t,g)=>t+g.right-g.left,0);
   const seconds=length/weights.slice(prev.i,next.i).reduce((x,y)=>x+y,0);
   const min=Math.min(.055,length/(next.i-prev.i)*.4);
   let cursor=lo,estimate=lo,gap=0;
   for(let i=prev.i+1;i<next.i;i++){
    estimate+=weights[i-1]*seconds;
    while(gap<pauses.length&&pauses[gap].left<estimate){
     estimate+=pauses[gap].right-pauses[gap].left;gap++;
    }
    const before=hints?.[i-1],after=hints?.[i];
    const valid=before&&after&&before.end<=after.start+.06&&after.start>cursor+min&&after.start<=hi-min;
    const target=valid?(before.end+after.start)/2:estimate;
    const lower=cursor+min,upper=hi-(next.i-i)*min;
    const phraseBreak=ends.has(i),punct=/[,;:.!?…]$/.test(labels[i-1]);
    let best=null,score=0;
    for(const g of pauses){
     if(g.left<lower||g.right>upper)continue;
     const len=g.right-g.left;
     const reach=(valid ? .066 : .115)+Math.min(.16,len*.55)+(phraseBreak ? .22 : punct ? .18 : 0);
     const distance=Math.abs(g.mid-target);
     const nextBreak=/[,;:.!?…]$/.test(labels[i]);
     if(!punct&&nextBreak&&len>.15&&g.mid>target&&g.mid-estimate>.19)continue;
     const fit=reach-distance;
     if(fit>score){best=g;score=fit}
    }
    let left,right;
    if(best){left=best.left;right=best.right}
    else{
     // In continuous speech prefer the reported onset. Do not invent a
     // silent gap just because two model timestamps are far apart.
     let cut=valid?after.start:estimate;
     // Leave a long pause for the punctuation just ahead, never put a
     // short word in its middle.
     const quiet=pauses.find(g=>cut>=g.left-.01&&cut<g.right);
     if(quiet&&quiet.left>lower+min)cut=quiet.right-cut<.1?quiet.right:Math.min(estimate,quiet.left-min);
     left=right=Math.max(lower,Math.min(upper,cut));
    }
    words.push({start:cursor,end:left});cursor=right;
   }
   words.push({start:cursor,end:hi});
  }
  return {words,first,last,aligned:!!hints};
 }

 // Only a deliberately inserted advert separates narration spans.
 function spans(timeline){
  const spans=[];let span;
  for(const s of timeline){
   if(s.advert){span=null;continue}
   const head=s.segments[0]?.voice,tail=s.segments.at(-1)?.voice;
   if(!head||!tail)continue;
   if(!span){span={at:s.a,start:head.start};spans.push(span)}
   span.end=tail.end;
  }
  return spans;
 }
 return {decode,locate,spans};
})();
