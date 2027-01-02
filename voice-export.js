// Deterministic WebM export. Both tracks use timestamps from the same
// project timeline, even when a WebGL frame takes longer than 1/30 s.
const VoiceExport=(()=>{
 const fps=30,rate=24000;
 const video={codec:'vp8',width:720,height:1280,framerate:fps,bitrate:6800000,latencyMode:'quality'};
 const audio={codec:'opus',sampleRate:rate,numberOfChannels:1,bitrate:96000};

 async function supported(){
  if(!globalThis.VideoEncoder||!globalThis.AudioEncoder)return false;
  try{return (await VideoEncoder.isConfigSupported(video)).supported&&(await AudioEncoder.isConfigSupported(audio)).supported}
  catch{return false}
 }

 // WebM elements use big-endian integers and a variable-length size prefix.
 const bytes=(...values)=>new Uint8Array(values);
 const text=s=>new TextEncoder().encode(s);
 function uint(n){
  const out=[];
  do{out.unshift(n%256);n=Math.floor(n/256)}while(n);
  return bytes(...out);
 }
 function real(n){
  const a=new Uint8Array(8);new DataView(a.buffer).setFloat64(0,n);return a;
 }
 function size(n){
  let marker=128;while(n>=marker-1)marker*=128;
  return uint(marker+n);
 }
 function element(id,...parts){
  const n=parts.reduce((sum,p)=>sum+p.length,0);
  const tag=uint(id),length=size(n),out=new Uint8Array(tag.length+length.length+n);
  out.set(tag);out.set(length,tag.length);let at=tag.length+length.length;
  for(const p of parts){out.set(p,at);at+=p.length}
  return out;
 }
 const number=(id,n)=>element(id,uint(n));
 function webm(frames,packets,head,duration){
  const header=element(0x1a45dfa3,number(0x4286,1),number(0x42f7,1),number(0x42f2,4),number(0x42f3,8),
   element(0x4282,text('webm')),number(0x4287,4),number(0x4285,2));
  const info=element(0x1549a966,number(0x2ad7b1,1000000),element(0x4489,real(duration*1000)),
   element(0x4d80,text('ClipsVi')),element(0x5741,text('ClipsVi')));
  // Opus pre-skip is expressed at 48 kHz, independent of the PCM input rate.
  new DataView(head.buffer).setUint16(10,312,true);
  const tracks=element(0x1654ae6b,
   element(0xae,number(0xd7,1),number(0x73c5,1),number(0x83,1),element(0x86,text('V_VP8')),
    number(0x23e383,Math.round(1e9/fps)),element(0xe0,number(0xb0,video.width),number(0xba,video.height))),
   element(0xae,number(0xd7,2),number(0x73c5,2),number(0x83,2),element(0x86,text('A_OPUS')),
    element(0x63a2,head),number(0x56aa,6500000),number(0x56bb,80000000),
    element(0xe1,element(0xb5,real(48000)),number(0x9f,1))));
  const segments=[info,tracks],cues=[];
  let offset=info.length+tracks.length;
  for(let i=0,j=0;i<frames.length;i+=fps*2){
   const start=frames[i].time,end=frames[i+fps*2]?.time??Infinity;
   const blocks=frames.slice(i,i+fps*2);
   while(j<packets.length&&packets[j].time<end)blocks.push(packets[j++]);
   const cluster=element(0x1f43b675,number(0xe7,start),...blocks.sort((a,b)=>a.time-b.time).map(b=>{
    const dt=b.time-start;
    return element(0xa3,bytes(0x80|b.track,dt>>8,dt&255,b.key?128:0),b.data);
   }));
   segments.push(cluster);
   cues.push(element(0xbb,number(0xb3,start),element(0xb7,number(0xf7,1),number(0xf1,offset))));
   offset+=cluster.length;
  }
  const index=element(0x1c53bb6b,...cues);
  return new Blob([header,uint(0x18538067),size(offset+index.length),...segments,index],{type:'video/webm'});
 }

 async function render({buffer,spans,duration,canvas,paint,signal}){
  const frames=[],packets=[],count=Math.ceil(duration*fps-1e-7);
  let head,failure;
  const error=e=>{failure=e};
  const check=()=>{signal.throwIfAborted();if(failure)throw failure};
  const capture=(track,list)=>(chunk,meta)=>{
   const data=new Uint8Array(chunk.byteLength);chunk.copyTo(data);
   if(track===2&&meta?.decoderConfig?.description)head=new Uint8Array(meta.decoderConfig.description);
   list.push({track,time:Math.round(chunk.timestamp/1000),key:chunk.type==='key',data});
  };
  const vc=new VideoEncoder({output:capture(1,frames),error});
  const ac=new AudioEncoder({output:capture(2,packets),error});
  try{
   vc.configure(video);ac.configure(audio);
   const src=buffer.getChannelData(0),samples=Math.round(duration*rate);
   for(let at=0;at<samples;at+=rate){
    check();
    const pcm=new Float32Array(Math.min(rate,samples-at));
    for(const span of spans){
     const first=Math.round(span.at*rate),from=Math.round(span.start*rate);
     const a=Math.max(at,first),b=Math.min(at+pcm.length,first+Math.round(span.end*rate)-from);
     if(a<b)pcm.set(src.subarray(from+a-first,from+b-first),a-at);
    }
    const block=new AudioData({format:'f32',sampleRate:rate,numberOfChannels:1,numberOfFrames:pcm.length,
     timestamp:Math.round(at*1e6/rate),data:pcm});
    try{ac.encode(block)}finally{block.close()}
   }
   await ac.flush();check();
   if(!head||!packets.length)throw Error('Кодировщик не вернул звук Opus.');
   for(let i=0;i<count;i++){
    check();paint(i/fps,i,count);
    const timestamp=Math.round(i*1e6/fps);
    const frame=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/fps)-timestamp});
    try{vc.encode(frame,{keyFrame:i%(fps*2)===0})}finally{frame.close()}
    if(vc.encodeQueueSize>6)await vc.flush();
    if(i%4===0)await new Promise(r=>setTimeout(r,0));
   }
   await vc.flush();check();
   if(frames.length!==count)throw Error('Браузер пропустил кадр при экспорте.');
   return webm(frames,packets,head,duration);
  }finally{
   if(vc.state!=='closed')vc.close();
   if(ac.state!=='closed')ac.close();
  }
 }
 return {supported,render};
})();
