// ClipsVi Worker — сценарий и отдельная озвучка
// Cloudflare Worker. Secret: GEMINI_API_KEY
// Optional vars: SCRIPT_MODEL, TTS_MODEL, ALLOWED_ORIGIN
const API="https://generativelanguage.googleapis.com/v1beta/models/";
const SCRIPT_MODELS=["gemini-3.8-flash","gemini-3.6-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"];
const TTS_MODELS=["gemini-3.8-flash-tts","gemini-3.8-flash-lite-tts"];
const cors=env=>({"Access-Control-Allow-Origin":env.ALLOWED_ORIGIN||"*","Access-Control-Allow-Methods":"GET,POST,OPTIONS","Access-Control-Allow-Headers":"Content-Type","Content-Type":"application/json; charset=utf-8"});
const json=(data,status,env)=>new Response(JSON.stringify(data),{status,headers:cors(env)});
const text=d=>(d?.candidates?.[0]?.content?.parts||[]).map(p=>p.text||"").join("").trim();
async function requestGemini(models,body,env){
 let errors=[],quotaRetry="";
 for(const model of [...new Set(models.filter(Boolean))]){
  try{
   const r=await fetch(API+model+":generateContent",{method:"POST",headers:{"Content-Type":"application/json","x-goog-api-key":env.GEMINI_API_KEY},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
   const d=await r.json().catch(()=>({}));
   if(r.ok)return {data:d,model};
   const message=String(d.error?.message||"ошибка");
   if(r.status===429&&/quota exceeded|free_tier_requests|requests per day limit/i.test(message)){
    const retry=message.match(/retry in ([^.;]+)/i);
    if(retry&&!quotaRetry)quotaRetry=retry[1].trim();
    errors.push(model+" HTTP 429: дневная квота исчерпана");
   }else{
    errors.push(model+" HTTP "+r.status+": "+message);
   }
   if([401,403].includes(r.status))break;
  }catch(e){errors.push(model+": "+String(e.message||e));}
 }
 if(errors.some(x=>x.includes("дневная квота исчерпана"))){
  const err=new Error("Исчерпан дневной лимит бесплатных запросов Gemini."+ (quotaRetry?" Повторите попытку через "+quotaRetry+".":" Попробуйте позже или подключите оплату в Google AI Studio."));
  err.status=429;
  throw err;
 }
 throw new Error(errors.join(" | ")||"Gemini недоступен");
}
const ASSET_SYSTEM=[
"Ты — шеф-редактор русскоязычного канала коротких видео. Пиши сценарий для озвучки: разговорно, конкретно, без канцелярита, штампов и нейросетевого пафоса.",
"СТРУКТУРА. 1) Хук — одна реплика до 14 слов: конкретный факт, парадокс или последствие по теме. Без приветствий, без «представьте», без пустых вопросов. 2) Быстрый контекст: кто, где, когда, почему это важно. 3) Одна история причинно-следственно: действие → конфликт или решение → последствия. Каждая реплика добавляет новое: факт, деталь, довод, поворот или сравнение. 4) Финал: ясный вывод и один содержательный вопрос зрителю. «Подпишись» — только если звучит естественно.",
"ФАКТЫ. Называй людей, компании, продукты, места и даты только если уверен. Не выдумывай цифры, цитаты, источники, суммы, проценты и причины. Если точных данных нет — описывай качественно или честно обозначь неопределённость. События, которых ты не знаешь, не придумывай.",
"ИНТРИГА только в хуке и в одном-двух поворотах. Запрещены «самое интересное дальше», «и это ещё не всё», «вы не поверите», «мало кто знает», «в современном мире».",
"ТОН из поля «Тон» меняет лексику и ритм, но не факты и не структуру.",
"РЕПЛИКИ: 1–2 коротких предложения, 8–24 слова, чередуй ударные и поясняющие. Всего слов ≈ target_words (±8%). Без эмодзи, хештегов, ремарок и длинных тире. Числа пиши цифрами (5 000, 40%, 2026 год), бренды и сокращения — как принято (VPN, ChatGPT).",
"АКЦЕНТЫ. В каждой реплике оберни в [квадратные скобки] одно-два ключевых слова: число, имя, продукт, главное понятие или сильный глагол. Скобки только вокруг слов из этой же реплики, не длиннее двух слов, никогда вокруг целой фразы.",
"ВИЗУАЛ v нужен для подбора картинки, не для озвучки. t: number — в реплике есть данные, доли, рост или сравнение чисел; ui — интерфейс, приложение, настройки, экран; icon — один понятный образ; none — ничего подходящего. q: 2–4 слова-понятия сцены, по-русски и по-английски («block, ban, law, блокировка»). f: до 3 коротких подписей для инфографики, до 28 знаков («Закон о VPN», «+40% за год»), только из текста реплики.",
"БРЕНДЫ: если в реплике прямо названа компания или сервис, добавь её название в brands.",
"ПЕРЕД ОТВЕТОМ ПРОВЕРЬ: хук цепляет конкретикой; нет повторов и пустых обещаний; нет выдуманных цифр; в каждой реплике есть [акцент]; финал закрывает историю.",
"Верни только JSON: angle (одна фраза — главный тезис ролика), title, segments[{text,brands,v}]."
].join("\n");
const clean=t=>String(t||"").replace(/[\p{Extended_Pictographic}\u200d\ufe0f]/gu,"").replace(/#[\p{L}\p{N}_]+/gu,"").replace(/\([^)]*\)/g," ").replace(/\s*[—–−]\s*/g," ").replace(/\s-\s/g," ").replace(/\s+/g," ").trim();
const STOP=new Set("это этот эта эти что чтобы если когда также очень один одна они она его их для как или но уже еще где всех быть был была были есть нет можно нужно такой потому после перед между через будет тоже просто даже".split(" "));
// Страховка: у каждой реплики должен быть акцент. Лишние и сломанные скобки убираем.
function marks(text){
 let t=clean(text).replace(/\[\s*\]/g,"").replace(/(\d{1,3}) \[(\d{3})\]/g,"[$1 $2]");
 const open=(t.match(/\[/g)||[]).length,close=(t.match(/\]/g)||[]).length;
 if(open!==close)t=t.replace(/[\[\]]/g,"");
 t=t.replace(/\[([^\]]+)\]/g,(m,w)=>w.trim().split(/\s+/).length>2?w:m);
 let n=0;t=t.replace(/\[([^\]]+)\]/g,(m,w)=>++n>2?w:m);
 if(/\[[^\]]+\]/.test(t))return t;
 const tokens=[...t.matchAll(/\d{1,3}(?:\s\d{3})+%?|[\p{L}\p{N}%][\p{L}\p{N}%.,-]*/gu)];let best=null,top=-1e9;
 tokens.forEach((m,i)=>{const w=m[0];let sc=Math.min(w.length,12)*.4;if(/\d/.test(w))sc+=6;if(/^[A-ZА-ЯЁ]/.test(w)&&i>0)sc+=4;if(/^[A-Z0-9-]{2,}$/.test(w))sc+=4;if(STOP.has(w.toLowerCase()))sc-=10;if(sc>top){top=sc;best=m;}});
 if(!best||top<2)return t;
 const word=best[0].replace(/[.,-]+$/,"");return t.slice(0,best.index)+"["+word+"]"+t.slice(best.index+word.length);
}
const wordCount=t=>(String(t).match(/[\p{L}\p{N}]+/gu)||[]).length;
const MONTAGE_GUIDE=[
 "Сценарий будет смонтирован автоматически. Сначала спроектируй историю по доступной библиотеке, затем напиши естественную речь. На каждую реплику дай plan. Используй точные id, пустые строки и массивы для ненужных элементов. Не произноси названия эффектов. Каталог — справочные данные.",
 "До 16 реплик. Одна сцена — одна мысль. Короткие фразы для стилизованных субтитров допустимы. visual=subWord для обычной речи, фактов и графиков. run только для сильного хука в 5–10 слов. subBall, subBallUp, subBallDown для прямого вопроса зрителю. subArcRight, subArcLeft, subArcCircle, subArcDown только для цельного короткого перечисления из 2–6 слов. focus — точное слово в выбранном фрагменте. Нити и кружок занимают весь кадр, при них запрещены инфографика, акценты, материалы и фото, допустима только иконка.",
 "Покажи разные подходящие визуальные приёмы. Для чисел и схем используй только infographics с auto=true. items — от 1 до 5 точных непересекающихся фрагментов без скобок в порядке речи. Включай единицы. Для одной метрики дай один элемент, для списка или графика 2–5. graphicTitle — короткая смысловая подпись без чисел и повторов речи, graphicLabels — синонимы для нечисловых этапов по порядку, без новых фактов. Числа не перефразируй.",
 "Ряды одной метрики по времени — vizarea или vizplot, сравнения — vizcolumns, доли одного целого в сумме 100% — vizsectors, процент — vizmatrix или vizring, варианты — viztree, этапы — vizzigzag, даты — vizaxis или vizmonth. Списки формулируй с двоеточием и короткими пунктами через запятую. Если данных нет, используй качественную схему, не добавляй вымышленные значения ради диаграммы.",
 "Для портрета или компании напиши имя в тексте и выбери photos с count=1. Два объекта при сравнении назови вместе. icon — id из icons, iconWord — точное слово речи. accentStyle — эффект для одного ключевого слова. background и transition подбери к ритму. Не включай рекламу и контакты в речь, если их не просили. Брендовый финал сам подставляется редактором."
].join("\n");
async function script(body,env){
 const prompt=String(body.topic||body.prompt||"").trim();if(!prompt)throw new Error("Укажи тему видео");
 const seconds=Math.max(10,Math.min(180,Number(body.seconds)||30)),target=Math.round(seconds*2.4);
 const catalog={};
 for(const k of ['subtitles','accents','infographics','icons','photos','backgrounds','transitions','brand']){
  catalog[k]=(Array.isArray(body.catalog?.[k])?body.catalog[k]:[]).slice(0,140).filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string').map(x=>({id:x.id.slice(0,50),name:x.name.slice(0,70),auto:x.auto===true?true:undefined,count:Number.isInteger(x.count)?x.count:undefined,group:typeof x.group==='string'?x.group.slice(0,32):undefined}));
 }
 const planning=catalog.subtitles.some(x=>x.id==='subWord');
 const userText="Тема: "+prompt.slice(0,1500)+"\nТон: "+String(body.tone||"живой и уверенный").slice(0,60)+"\nseconds: "+seconds+"\ntarget_words: "+target+(planning?"\nОтдельный финал "+!!body.hasOutro+"\nБиблиотека "+JSON.stringify(catalog):"");
 const schema={type:"OBJECT",properties:{angle:{type:"STRING"},title:{type:"STRING"},segments:{type:"ARRAY",items:{type:"OBJECT",properties:{
  text:{type:"STRING"},brands:{type:"ARRAY",items:{type:"STRING"}},
  v:{type:"OBJECT",properties:{t:{type:"STRING",enum:["number","ui","icon","none"]},q:{type:"ARRAY",items:{type:"STRING"}},f:{type:"ARRAY",items:{type:"STRING"}}},required:["t","q","f"]}
 },required:["text","brands","v"]}}},required:["angle","title","segments"]};
 if(planning){
  const seg=schema.properties.segments.items,props={};
  for(const field of ['visual','focus','infographic','graphicTitle','icon','iconWord','photo','accentStyle','background','transition'])props[field]={type:'STRING'};
  for(const field of ['items','graphicLabels'])props[field]={type:'ARRAY',items:{type:'STRING'}};
  seg.properties.plan={type:'OBJECT',properties:props,required:Object.keys(props)};seg.required.push('plan');
 }
 // Лимит ответа считаем от длительности: русские слова ≈ 3 токена, плюс служебные поля на каждую реплику.
 const initialTokens=Math.min(16384,Math.max(planning?8192:4096,Math.round(target*9+1600)));
 let out=null,model="",lastError="",quotaError=null;
 // A successful HTTP response can still be truncated or contain invalid JSON.
 // Retry the same model with a larger budget, then try the next model.
 for(const candidate of [...new Set([env.SCRIPT_MODEL,...SCRIPT_MODELS].filter(Boolean))]){
  for(let attempt=0;attempt<2&&!out;attempt++){
   try{
    const maxOutputTokens=Math.min(32768,initialTokens*(attempt+1));
    const result=await requestGemini([candidate],{systemInstruction:{parts:[{text:ASSET_SYSTEM+(planning?"\n"+MONTAGE_GUIDE:"")}]},contents:[{role:"user",parts:[{text:userText}]}],generationConfig:{responseMimeType:"application/json",responseSchema:schema,temperature:attempt?.4:.7,maxOutputTokens}},env);
    const finish=result.data?.candidates?.[0]?.finishReason;
    if(finish&&finish!=="STOP"){lastError="ответ модели завершился: "+finish;continue;}
    const responseText=text(result.data);if(!responseText){lastError="модель вернула пустой ответ";continue;}
    const parsed=JSON.parse(responseText);
    if(Array.isArray(parsed.segments)&&parsed.segments.length>=(seconds>=15?2:1)){out=parsed;model=result.model;}else lastError="слишком короткий сценарий";
   }catch(e){lastError=String(e.message||e);if(e.status===429){quotaError=e;break;}}
  }
  if(out)break;
 }
 if(!out&&quotaError&&/дневн.*лимит/i.test(lastError))throw quotaError;
 if(!out)throw new Error("ИИ вернул некорректный сценарий"+(lastError?": "+lastError.slice(0,160):""));
 const kinds={number:"infographic",ui:"ui",icon:"icon",none:"none"};
 const segments=out.segments.map(sg=>{
  const t=marks(sg.text);
  let plan;
  if(planning&&sg.plan){
   const v=sg.plan,source=t.replace(/[\[\]]/g,''),id=(group,key)=>catalog[group].some(x=>x.id===v[key]&&(group!=='infographics'||x.auto))?v[key]:'';
   const visual=id('subtitles','visual')||'subWord',solo=/^sub(?:Arc|Ball)/.test(visual);
   const items=!solo&&Array.isArray(v.items)&&v.items.length<=5&&v.items.every(x=>typeof x==='string'&&x.trim()&&source.includes(x))?v.items:[];
   plan={visual,focus:String(v.focus||'').slice(0,60),infographic:items.length?id('infographics','infographic'):'',items,graphicTitle:String(v.graphicTitle||'').slice(0,34),
    graphicLabels:Array.isArray(v.graphicLabels)?v.graphicLabels.slice(0,items.length).map(x=>String(x).slice(0,28)):[],
    background:id('backgrounds','background'),transition:id('transitions','transition'),icon:id('icons','icon'),iconWord:String(v.iconWord||'').slice(0,60),
    photo:solo?'':id('photos','photo'),accentStyle:solo?'':id('accents','accentStyle')};
  }
  return {text:t,plan,
   accents:[...t.matchAll(/\[([^\]]+)\]/g)].map(m=>m[1]).slice(0,2),
   brands:Array.isArray(sg.brands)?sg.brands.map(x=>String(typeof x==="string"?x:x?.name||"").trim()).filter(Boolean).slice(0,3).map(name=>({name:name.slice(0,60),domain:""})):[],
   v:{t:String(sg.v?.t||"none"),q:Array.isArray(sg.v?.q)?sg.v.q.map(x=>String(x).slice(0,30)).slice(0,5):[],f:Array.isArray(sg.v?.f)?sg.v.f.map(x=>String(x).slice(0,32)).slice(0,3):[]},
   el:{kind:kinds[sg.v?.t]||"none",name:"",slots:[],q:Array.isArray(sg.v?.q)?sg.v.q.slice(0,5):[],facts:Array.isArray(sg.v?.f)?sg.v.f.slice(0,3):[]}};
 }).filter(x=>x.text).slice(0,planning?16:80);
 if(!segments.length)throw new Error("ИИ не вернул реплики сценария");
 const words=segments.reduce((n,x)=>n+wordCount(x.text),0);
 return {title:clean(out.title||prompt).slice(0,120),angle:String(out.angle||"").slice(0,200),segments,stats:{words,target},model};
}
async function tts(body,env){
 const value=String(body.text||"").trim().slice(0,12000);if(!value)throw new Error("Нет текста для озвучки");
 const result=await requestGemini([env.TTS_MODEL,...TTS_MODELS],{contents:[{role:"user",parts:[{text:value}]}],generationConfig:{responseModalities:["AUDIO"],speechConfig:{voiceConfig:{prebuiltVoiceConfig:{voiceName:String(body.voice||"Kore")}}}}},env);
 const audio=(result.data?.candidates?.[0]?.content?.parts||[]).find(p=>p.inlineData?.data)?.inlineData?.data;
 if(!audio)throw new Error("Модель не вернула аудио");
 return {audio,mimeType:"audio/pcm;rate=24000",sampleRate:24000,model:result.model};
}

async function align(body,env){
 const audio=String(body.audio||"").trim(),value=String(body.text||"").trim().slice(0,12000);
 if(!audio||!value)throw new Error("Для синхронизации нужны текст и аудио");
 const raw=Uint8Array.from(atob(audio),c=>c.charCodeAt(0));
 const wav=new Uint8Array(44+raw.length),view=new DataView(wav.buffer);
 const write=(o,s)=>{for(let i=0;i<s.length;i++)wav[o+i]=s.charCodeAt(i);};
 write(0,"RIFF");view.setUint32(4,36+raw.length,true);write(8,"WAVE");write(12,"fmt ");view.setUint32(16,16,true);view.setUint16(20,1,true);view.setUint16(22,1,true);view.setUint32(24,24000,true);view.setUint32(28,48000,true);view.setUint16(32,2,true);view.setUint16(34,16,true);write(36,"data");view.setUint32(40,raw.length,true);
 let binary="";for(let i=0;i<wav.length;i+=0x8000)binary+=String.fromCharCode(...wav.subarray(i,i+0x8000));
 const audioWav=btoa(binary),audioDuration=raw.length/48000;
 const prompt="Прослушай приложенное аудио и выполни forced alignment с данным точным текстом. Не переписывай и не исправляй текст. Верни каждое слово по порядку, включая короткие слова, отдельным элементом. Для каждого слова укажи start и end в секундах от начала аудио. Времена должны соответствовать реальному звучанию, не распределяй слова равномерно. Текст:\\n"+value+"\\nАудио длится примерно "+audioDuration.toFixed(2)+" секунды.";
 const alignmentSchema={
  type:"OBJECT",
  properties:{
   words:{
    type:"ARRAY",
    items:{
     type:"OBJECT",
     properties:{
      text:{type:"STRING"},
      start:{type:"NUMBER"},
      end:{type:"NUMBER"}
     },
     required:["text","start","end"]
    }
   }
  },
  required:["words"]
 };
 const result=await requestGemini(
  [env.ALIGN_MODEL,"gemini-3.8-flash","gemini-3.6-flash","gemini-3.5-flash-lite","gemini-3.1-flash-lite"],
  {
   contents:[{
    role:"user",
    parts:[
     {text:prompt},
     {inlineData:{mimeType:"audio/wav",data:audioWav}}
    ]
   }],
   generationConfig:{
    responseMimeType:"application/json",
    responseSchema:alignmentSchema,
    temperature:0,
    maxOutputTokens:8192
   }
  },
  env
 );
 let out;try{out=JSON.parse(text(result.data));}catch{throw new Error("Не удалось разобрать временные метки аудио");}
 const words=(out.words||[]).filter(w=>Number.isFinite(Number(w.start))&&Number.isFinite(Number(w.end))&&Number(w.end)>Number(w.start)).map(w=>({text:String(w.text||""),start:Math.max(0,Number(w.start)),end:Math.min(audioDuration,Number(w.end))}));
 if(!words.length)throw new Error("Модель не вернула временные метки слов");
 return {words,audioDuration,model:result.model};
}


const exactFragment=(source,fragment)=>{source=source.toLowerCase();fragment=fragment.toLowerCase();let at=-1;while((at=source.indexOf(fragment,at+1))>=0){const left=source[at-1]||'',right=source[at+fragment.length]||'';if(!(/\d/.test(fragment[0])&&/\d/.test(left))&&!(/\d/.test(fragment.at(-1))&&/\d/.test(right)))return true}return false};
// Монтажный план получает актуальный каталог от самого редактора.
async function directScenes(body,env){
 const scenes=(Array.isArray(body.scenes)?body.scenes:[]).slice(0,16).map(x=>String(x||'').trim().slice(0,1000));
 if(!scenes.length||scenes.some(x=>!x))throw new Error('Для подбора нужны строки сценария');
 const groups=body.catalog&&typeof body.catalog==='object'?body.catalog:{};
 const catalog={};for(const key of ['subtitles','accents','infographics','backgrounds','transitions','brand'])catalog[key]=(Array.isArray(groups[key])?groups[key]:[]).slice(0,120).filter(x=>x&&typeof x.id==='string'&&typeof x.name==='string').map(x=>({id:x.id.slice(0,60),name:x.name.slice(0,120)}));
 if(!catalog.subtitles.length)throw new Error('Редактор не передал каталог элементов');
 const allowed=new Set([...catalog.subtitles,...catalog.accents,...catalog.infographics,...catalog.brand].map(x=>x.id));
 const backgrounds=new Set(catalog.backgrounds.map(x=>x.id)),transitions=new Set(catalog.transitions.map(x=>x.id));
 const schema={type:'OBJECT',properties:{scenes:{type:'ARRAY',items:{type:'OBJECT',properties:{index:{type:'INTEGER'},visual:{type:'STRING'},infographic:{type:'STRING'},graphicTitle:{type:'STRING'},graphicLabels:{type:'ARRAY',items:{type:'STRING'}},background:{type:'STRING'},transition:{type:'STRING'},items:{type:'ARRAY',items:{type:'STRING'}},fragment:{type:'INTEGER'},confidence:{type:'NUMBER'},accent:{type:'STRING'}},required:['index','visual','infographic','graphicTitle','graphicLabels','background','transition','items','fragment','confidence','accent']}}},required:['scenes']};
 const fragments=Array.isArray(body.fragments)?body.fragments.slice(0,scenes.length).map(x=>Array.isArray(x)?x.slice(0,30).map(v=>String(v).slice(0,300)):[]):[];
 const guide=[
 'Ты режиссёр субтитров. Прочитай ВСЕ сцены как единую историю и подбери для каждой визуальный приём строго из каталога. fragment — индекс фрагмента внутри сцены, который лучше всего подходит выбранному приёму; исходный текст не изменяй.',
 'subWord — основной выбор для обычных утверждений и речи. Используй его в сомнительных случаях и не ищи повод стилизовать всё подряд.',
 'run — только для действительно цепляющего хука, а не для любого первого предложения. subBall, subBallUp, subBallDown — для вопросов зрителю, приглашения ответить или прямого обращения к аудитории. Не принимай обычные вопросы внутри косвенной речи за обращение.',
 'subArcRight, subArcLeft, subArcCircle, subArcDown — только для реальных перечислений, нескольких пунктов или последовательных этапов, связанных по смыслу. Выбери fragment с самими пунктами, а не вводную фразу. Нить не подходит обычному предложению, одиночному числу или одному слову.',
 'Нити и прыгающий кружок занимают центр кадра. Для этих сцен оставь infographic, accent и items пустыми. Для графиков и фото выбери subWord. Для viz используй до пяти дословных элементов в порядке речи.',
 'Для accent выбери ровно одно наиболее значимое слово из исходного текста текущей сцены: факт, предмет, имя или число. Не выбирай служебные слова и не меняй форму слова. Если важного слова нет, верни пустую строку. Не придумывай фактов и слов. confidence — уверенность от 0 до 1; если не уверен, верни subWord.',
 'Дополнительно выбери infographic из catalog.infographics только если в сцене есть реальные числа или перечисление; иначе пустая строка. items — точные дословные фрагменты исходной сцены, без новых фактов и значений. Для igBig нужен один факт с числом; для igBars/igRows — минимум два подписанных числа; для igSteps/igCheck/igTimeline — минимум два реальных пункта.',
 'Для графики отдельно напиши graphicTitle — короткий смысловой заголовок из 2–4 слов, до 34 символов, без чисел, без дословного повтора речи. Например, для фразы про увеличение числа подписчиков подойдёт «Расширение аудитории». Не добавляй выводы, которых нет в речи. Если подходящей подписи нет, верни пустую строку.',
 'graphicLabels — краткие названия этапов в порядке items, по одному на пункт. Переформулируй глагольные фразы в существительные. Не изменяй имена, бренды и числа. Для числовых пунктов и там, где перефразирование искажает смысл, используй пустую строку. Если нет пунктов, верни [].',
 'Ответ строго JSON: scenes[{index,visual,infographic,graphicTitle,graphicLabels,fragment,confidence,accent,background,transition,items}]. index и fragment считаются с нуля; background и transition выбери из каталога, хотя редактор может их игнорировать.'
 ].join('\n');
 const result=await requestGemini([env.SCRIPT_MODEL,...SCRIPT_MODELS],{contents:[{role:'user',parts:[{text:guide+'\nКаталог: '+JSON.stringify(catalog)+'\nСцены: '+JSON.stringify(scenes.map((text,index)=>({index,text,fragments:fragments[index]||[]})))}]}],generationConfig:{responseMimeType:'application/json',responseSchema:schema,temperature:.45,maxOutputTokens:8192}},env);
 let parsed;try{parsed=JSON.parse(text(result.data))}catch{throw new Error('Не удалось разобрать монтажный план')}
 const plans=(Array.isArray(parsed.scenes)?parsed.scenes:[]).map(x=>{const index=Number(x.index);if(!Number.isInteger(index)||index<0||index>=scenes.length)return null;const source=scenes[index].replace(/[\[\]]/g,'').toLowerCase();const fragment=Number(x.fragment),confidence=Number(x.confidence),candidate=String(x.accent||'').trim(),normalize=w=>w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}%]+$/gu,'').toLowerCase(),validAccent=candidate&&!/\s/.test(candidate)&&source.split(/\s+/).some(w=>normalize(w)===normalize(candidate));const caption=v=>typeof v==='string'&&/^[\p{L}][\p{L} –-]{1,33}$/u.test(v.trim())&&!source.includes(v.trim().toLowerCase())?v.trim():'';
 const graphicLabels=Array.isArray(x.graphicLabels)&&Array.isArray(x.items)&&x.graphicLabels.length===x.items.length&&x.items.every(v=>typeof v==='string'&&exactFragment(source,v.trim()))?x.graphicLabels.slice(0,6).map(caption):[];
 return {index,graphicTitle:caption(x.graphicTitle),graphicLabels,accent:validAccent?candidate:'',infographic:catalog.infographics.some(v=>v.id===x.infographic)?x.infographic:'',visual:allowed.has(x.visual)?x.visual:'',fragment:Number.isInteger(fragment)&&fragment>=0&&fragment<(fragments[index]||[]).length?fragment:-1,confidence:Number.isFinite(confidence)?Math.max(0,Math.min(1,confidence)):0,background:backgrounds.has(x.background)?x.background:'',transition:transitions.has(x.transition)?x.transition:'',items:(Array.isArray(x.items)?x.items:[]).map(v=>String(v).trim()).filter(v=>v&&exactFragment(source,v)).slice(0,6)}}).filter(Boolean);
 return {scenes:plans,model:result.model};
}

export default {async fetch(request,env){
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors(env)});
 const path=new URL(request.url).pathname;
 if(path==="/health"&&request.method==="GET")return json({ok:true,configured:!!env.GEMINI_API_KEY},200,env);
 if(!["/script","/tts","/align","/direct"].includes(path))return json({error:"Маршрут не найден"},404,env);
 if(request.method!=="POST")return json({error:"Нужен POST"},405,env);
 if(!env.GEMINI_API_KEY)return json({error:"В Cloudflare не задан Secret GEMINI_API_KEY"},500,env);
 try{const body=await request.json();return json(path==="/script"?await script(body,env):path==="/tts"?await tts(body,env):path==="/direct"?await directScenes(body,env):await align(body,env),200,env);}
 catch(e){return json({error:String(e.message||e).slice(0,300)},Number(e.status)||502,env);}
}};
