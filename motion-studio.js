// Motion studio. All drawing is a pure function of the timeline, including seeks and export.
const Studio=(()=>{
'use strict';
const el=id=>document.getElementById(id);
const groups=['Типографика','Интерфейсы','Объём и физика','Данные','Истории','VPN в кадре'];
const tiles=[
 ['echo','Контур и свет',0,'Снова пауза?'],['punch','Пружинный удар',0,'Вот это поворот'],['roll','Словесный барабан',0,'Снова и снова'],['focus','Кольцо фокуса',0,'Всего одно движение'],['fold','Разворот букв',0,'Всё меняется'],['trail','Путь слова',0,'Идём дальше'],['pulse','Точка в конце',0,'Без лишних слов'],
 ['query','Строка поиска',1,'Найти вечерний сеанс'],['edit','Монтажная шкала',1,'Монтирую новый ролик'],['player','Плеер и пауза',1,'Кадр снова застыл'],['message','Сообщение',1,'Ты уже здесь?'],['wave','Голосовое',1,'Слышишь этот звук?'],['file','Передача файла',1,'Отправляю новый проект'],['dial','Входящий звонок',1,'Звонок из дома'],['tabs','Вкладки браузера',1,'Сколько окон открыто?'],
 ['blocks','Волна кубиков',2,'Под ногами целый город'],['split','Жидкая капля',2,'Одно целое'],['spring','Отскок',2,'Снова в движении'],['orbit','Орбиты',2,'У каждого свой маршрут'],['iris','Диафрагма',2,'Всё в фокусе'],['ribbon','Лента сигнала',2,'Лови волну'],['keys','Клавиши',2,'Нажми пробел'],['field','Магнитное поле',2,'Сигнал рядом'],
 ['bars','Световой график',3,'За неделю 112 тысяч просмотров'],['curve','Линия скорости',3,'Как меняется скорость?'],['ring','Кольцо загрузки',3,'Осталось 2%'],['timer','Секундомер',3,'Жду уже 5 секунд'],['network','Узлы сети',3,'Между нами тысячи километров'],['signal','Индикатор сети',3,'Четыре деления сети'],['beat','Ритм',3,'Трек на 120 BPM'],
 ['cinema','Возврат к фильму',4,'Фильм продолжается'],['record','Винил',4,'Наш любимый трек'],['ticket','Посадочный талон',4,'Вылет уже утром'],['match','Решающий момент',4,'Последний удар по воротам'],['map','Ночной маршрут',4,'Пора менять маршрут'],['mosaic','Девять окон',4,'Соберём всё вместе'],['sent','Доставлено',4,'Вот и ответ'],['play','Кнопка воспроизведения',4,'Продолжим?'],
 ['unlock','Пауза → VPN → пуск',5,'Пауза превратилась в переключатель'],['route','Новый маршрут',5,'Выбираю другой маршрут'],['vinyl','Центр пластинки',5,'Точка меняет мелодию'],['send','Кнопка отправки',5,'Нажимаю на стрелку'],['switch','Капля → переключатель',5,'Одно касание и я в сети'],['portal','Кубики → тоннель',5,'Здесь есть другой путь'],['pass','Билет → подключение',5,'Переключаюсь прямо в аэропорту'],['cut','Дорожка редактора',5,'На шкале появился новый слой']
].map(([id,name,group,sample])=>({id,name,group,sample}));
const byId=new Map(tiles.map(v=>[v.id,v]));
const stages={studio:'Студийный свет',ivory:'Фарфор',eclipse:'Затмение',mesh:'Чертёж',softbox:'Свет из окна',sunset:'Апероль',radar:'Эхо сигнала',dunes:'Дюны'};
const bridges={zoom:'Приближение',wipe:'Оранжевая капля',rise:'Подъём камеры',spin:'Поворот',soft:'Перефокусировка'};
const stories=[
 ['Побег точки','blocks','echo query edit blocks portal bars split mosaic pulse',['Куда сбежала точка?','Найти точку','Проверим запись по кадрам.','Прыжок. Ещё один.','Вот её тайный тоннель.','А здесь она рисует график.','Стоп. Их теперь две?','Посмотри в центр.','Нашлась.']],
 ['Фильм на паузе','player','echo player unlock cinema play',['Пауза. На самом интересном месте.','Этот кружок я уже знаю наизусть.','А если нажать на него?','Так, где мы остановились?','Погоди. Это же дворецкий!']],
 ['Матч в пути','match','match signal route map match',['До финального свистка один удар.','Вместо мяча слежу за сигналом.','Отправляю трансляцию в обход.','Успел к самому пенальти.','Лучше бы я не смотрел.']],
 ['Музыка в дороге','record','record beat vinyl ribbon record',['Узнаешь песню без звука?','Подсказка — смотри на ритм.','Теперь нажми на центр пластинки.','А вот и знакомая волна.','Уже напеваешь?']],
 ['Голосовое из отпуска','message','dial wave send sent message',['Мама спрашивает, как я долетел.','Записал ей целую минуту.','Сначала нажимаю сюда.','Голосовое ушло.','Она ответила одним сердцем.']],
 ['Аэропорт','ticket','ticket query pass network message',['Посадка через двадцать минут.','Ищу сеть в аэропорту.','Сканирую билет. А это что?','Подключаюсь перед вылетом.','Напишу, когда приземлюсь.']],
 ['Монтаж ночью','edit','keys edit cut file mosaic',['Последняя правка. Честно.','Собираю проект по кусочкам.','Эту дорожку зритель не увидит.','Отправляю финальную версию.','И прилетает ещё одна правка.']],
 ['Игра с кубиками','blocks','punch blocks portal orbit spring',['Сможешь уследить за шариком?','Он прыгает по кубикам.','А здесь у него секретный ход.','Выходит с другой стороны.','Так где он был?']],
 ['Оптический трюк','split','focus split switch iris pulse',['Видишь эту точку?','Она умеет менять форму.','А теперь это выключатель.','Моргни один раз.','И снова просто точка.']]
].map(([name,cover,ids,lines])=>({name,cover,ids:ids.split(' '),lines}));
const isVPN=id=>byId.get(id)?.group===5;
const hint=[
 [/монтаж|правк|шкал|рендер|редактор|слой/iu,'edit keys mosaic','cut'],
 [/самол[её]т|посадк|аэропорт|билет|вылет|перел[её]т/iu,'ticket map','pass'],
 [/музык|трек|наушник|песн|ритм|бас|плейлист|мелоди/iu,'record beat ribbon','vinyl'],
 [/матч|спорт|стадион|футбол|гол[ау]? |тайм|свисток/iu,'match','route'],
 [/голосов|слуша|звук/iu,'wave ribbon','send'],
 [/сообщен|чат|телеграм|telegram|написа|пишу|отправ|достав|ответил/iu,'message sent','send'],
 [/путешеств|маршрут|город|границ|страна|сервер|географ|локаци/iu,'map network','route'],
 [/завис|пауз|тормоз|буфер|фильм|кин[оа]|серия|сериал|ютуб|youtube|ролик|видео|трансляц/iu,'player cinema play','unlock'],
 [/браузер|вкладк|страниц|сайт/iu,'tabs query','switch'],
 [/найти|поиск|ищ[уе]|запрос/iu,'query tabs','switch'],
 [/файл|скач|загруз|проект/iu,'file ring','cut'],
 [/звон|созвон|звони/iu,'dial wave','send'],
 [/скорост|пинг|мбит|задержк|динамик/iu,'curve bars','route'],
 [/процент|%/iu,'ring bars','switch'],
 [/время|секунд|минут|таймер/iu,'timer','switch'],
 [/куб|шарик|туннел|тоннел|игр/iu,'blocks spring','portal'],
 [/точк|капл|превращ|форму/iu,'split iris','switch'],
 [/сигнал|интернет|сети|wi.?fi|вай.?фай|связ|подключ/iu,'signal network field','switch'],
 [/\d/,'bars','switch']
];
const containsVPN=/vpn|впн|ви[ -]?пи[ -]?эн/iu;
let active=true,seed=0,mode='auto',manual=new Map(),preset=null,reveal=null,group=-1;
const brand=()=>el('brand').value.trim()||'VPN';
const product=()=>containsVPN.test(brand())?brand():brand()+' VPN';
function pin(index,id,line){manual.set(index,{id,line})}
function autoTwist(lines){
 if(!lines.length||mode==='off')return -1;
 if(mode!=='auto'&&Number(mode)<lines.length)return Number(mode);
 if(lines.length===1)return 0;
 if(preset&&lines.length===preset.lines.length&&lines.every((line,i)=>line===preset.lines[i]))return preset.ids.findIndex(isVPN);
 const middle=lines.length===2?0:Math.floor(lines.length*.5);
 const rank=lines.map((l,i)=>{
  const explicit=containsVPN.test(l)||(brand()!=='VPN'&&l.toLowerCase().includes(brand().toLowerCase()));
  const action=/наж[аи]|включ|меняю|касани|переключ|подключ|маршрут|запуск/iu.test(l);
  return {i,score:(explicit?12:action?4:0)-Math.abs(i-middle)-(i===0?2:0)};
 }).slice(0,-1);
 return rank.sort((a,b)=>b.score-a.score)[0].i;
}
function twistKind(lines,i){
 if(reveal)return reveal;
 if(preset&&isVPN(preset.ids[i])&&preset.lines[i]===lines[i])return preset.ids[i];
 const context=lines.slice(Math.max(0,i-2),i+1).join(' ');
 const matches=hint.filter(([re])=>re.test(context));
 return matches.find(v=>v[2]!=='switch')?.[2]||matches[0]?.[2]||['switch','portal','route'][seed%3];
}
function plan(lines){
 const at=autoTwist(lines),seen=new Set();
 const pick=(ids,i)=>{
  const list=ids.split(' '),fresh=list.filter(x=>!seen.has(x)),set=fresh.length?fresh:list;
  return set[(seed+i)%set.length];
 };
 return lines.map((line,i)=>{
  const lock=manual.get(i);
  if(lock?.line!==line)manual.delete(i);
  const old=manual.get(i)?.id,match=hint.find(([re])=>re.test(line));
  let id=old;
  if(i===at)id=twistKind(lines,i);
  if(!id&&preset?.lines[i]===line&&!isVPN(preset.ids[i])&&!seed)id=preset.ids[i];
  if(!id&&i>at&&at>=0&&/продолж|досмотр|смотрю|к фильму|снова ид[её]т|смотрим/iu.test(line))id='cinema';
  if(!id&&/завис|буфер|тормоз|пауз/iu.test(line))id='player';
  if(!id&&/достав|ушло|отправлено/iu.test(line))id='sent';
  if(!id&&match)id=pick(match[1],seed?i:0);
  if(!id&&i>0&&i!==lines.length-1&&containsVPN.test(line))id='network';
  if(!id)id=pick(!i?'echo punch focus fold':i===lines.length-1?'pulse play trail mosaic':'roll orbit spring field fold iris split ribbon punch',i);
  seen.add(id);
  const bridge=el('msCut').value;
  return {id,line,motion:true,type:'subWord',styles:['subWord'],parts:[tokens(line).map(x=>x.word).join(' ')],icons:[],materials:[],shots:[],dark:true,bridge:bridge==='auto'?Object.keys(bridges)[(i+seed)%5]:bridge};
 });
}
function timing(s){
 const seg=s.segments[0];
 if(!s.voiced){
  const k=Math.max(1,(isVPN(s.id)?3:2.35)/Math.max(.01,seg.d));
  for(const cue of seg.cues){cue.at*=k;cue.until*=k}
  s.d=seg.d*=k;
 }
 const keys=seg.cues;
 const anchor=keys.find(k=>containsVPN.test(k.text)||k.text.toLowerCase().includes(brand().toLowerCase()))||keys.find(k=>/наж|включ|подключ|переключ|маршрут/iu.test(k.text));
 s.reveal=anchor?Math.min(.64,Math.max(.29,anchor.at/s.d)):.44;
}
function request(topic){
 const guide='Короткий вертикальный рекламный ролик про VPN в формате бытовой истории. Тема — '+topic.slice(0,600)+'. Начни с незавершённого действия. В середине истории один раз органично покажи включение '+brand().slice(0,60)+' внутри действия. Продолжи исходный сюжет и заверши его неожиданной развязкой. Без слогана, баннера и призыва в конце. Не выдумывай гарантии, скорости, цены или свойства. Одна строка — одно действие, 4–9 слов. Доступны '+tiles.map(v=>v.name).join(', ')+'. Названия эффектов в речь не вставляй.';
 return {topic:guide,prompt:guide,seconds:+el('sec').value,hasOutro:false};
}

// Drawing coordinates are relative to the optical centre of a 720 × 1280 frame.
const ink='#101725',paper='#fffdf9',red='#ff4916',amber='#ffad13',sub='#87909e',tau=2*Math.PI;
const sat=x=>Math.max(0,Math.min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),out=x=>1-(1-sat(x))**3;
const spring=x=>1-Math.exp(-7*sat(x))*Math.cos(10*sat(x)),mix=(a,b,p)=>a+(b-a)*p;
const frac=x=>x-Math.floor(x),rnd=i=>frac(Math.sin(i*37.217)*45183.432);
let c;
function at(x,y,f,angle=0,k=1,opacity=1){
 c.save();c.translate(x,y);c.rotate(angle);c.scale(k,k);c.globalAlpha*=sat(opacity);f();c.restore();
}
function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function linear(x,y,a,b,...colors){return stops(c.createLinearGradient(x,y,a,b),colors)}
function orange(w=300){return linear(-w,0,w,70,'#ffb617','#ff6819','#ff3707')}
function box(x,y,w,h,r,color,stroke='',lw=1){
 if(w<=0||h<=0)return;
 c.beginPath();c.roundRect(x,y,w,h,r);if(color){c.fillStyle=color;c.fill()}
 if(stroke){c.lineWidth=lw;c.strokeStyle=stroke;c.stroke()}
}
function rect(w,h,r,color,stroke,lw){box(-w/2,-h/2,w,h,r,color,stroke,lw)}
function arc(x,y,r,a,b,w,f){
 if(r<=0)return;
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=f;c.lineWidth=w;c.lineCap='round';c.stroke()
}
function dot(x,y,r,f){if(r>0){c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=f;c.fill()}}
function path(pts,w,f,closed=false){
 c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));c.lineCap=c.lineJoin='round';
 if(closed){c.closePath();c.fillStyle=f;c.fill()}else{c.lineWidth=w;c.strokeStyle=f;c.stroke()}
}
function txt(str,x,y,size,color=ink,max=610,weight=800,align='center',outline=false){
 c.font=weight+' '+size+'px Montserrat, Arial, sans-serif';c.textAlign=align;c.textBaseline='middle';
 if(outline){c.strokeStyle=color;c.lineWidth=1.6;c.strokeText(str,x,y,max)}
 else{c.fillStyle=color;c.fillText(str,x,y,max)}
}
function glow(x,y,r,rgb,opacity){
 const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'rgba('+rgb+','+opacity+')');g.addColorStop(1,'rgba('+rgb+',0)');
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);
}
function shadow(draw,blur=48,offset=26,color='#14213830'){
 c.save();c.shadowColor=color;c.shadowBlur=blur;c.shadowOffsetY=offset;draw();c.restore()
}
function orb(x,y,r,tail=0,light=true){
 if(light)glow(x,y,r*2.7,'255,101,12',.35);
 if(tail){
  const g=linear(x-tail,y,x,y,'#ff5e0000','#ff6d2480','#ffb125');
  path([[x-tail,y],[x,y-r*.88],[x,y+r*.88]],0,g,true)
 }
 const g=c.createRadialGradient(x-r*.32,y-r*.42,.01,x,y,r);
 dot(x,y,r,stops(g,['#fff4ad','#ffcc1a','#ff9811','#ff5006']));
 dot(x-r*.34,y-r*.45,r*.16,'#ffffff6b')
}
function glass(w,h,night=false,r=40){
 const g=night?linear(-w/2,-h/2,w/2,h/2,'#303a53','#131928','#202333'):linear(0,-h/2,80,h/2,'#ffffff','#f6f7fa');
 shadow(()=>rect(w,h,r,g,night?'#ffffff30':'#fff',2),50,24,night?'#0006':'#34211424');
}
function crop(x,y,w,h,r,f){c.save();c.beginPath();c.roundRect(x,y,w,h,r);c.clip();f();c.restore()}
function play(x,y,r,color){at(x,y,()=>path([[-.31*r,-.5*r],[.52*r,0],[-.31*r,.5*r]],0,color,true))}
function tick(x,y,r,color,p=1){
 const points=[[-r*.49,0],[-r*.12,r*.37],[r*.55,-r*.38]];
 at(x,y,()=>{if(p>0)path(points,Math.max(3,r*.14),color)},0,spring(p))
}
function icon(kind,x,y,r,color){
 at(x,y,()=>{
  if(kind==='arrow'){path([[-13,0],[13,0],[3,-10]],4,color);path([[13,0],[3,10]],4,color)}
  if(kind==='search'){arc(-3,-3,10,0,tau,3.8,color);path([[5,5],[14,14]],4,color)}
  if(kind==='power'){arc(0,1,14,-.91,Math.PI+.91,3.8,color);path([[0,-16],[0,0]],4,color)}
  if(kind==='plane')path([[-18,-2],[18,-16],[8,17],[-1,6],[9,-7],[-5,3]],0,color,true);
  if(kind==='heart'){c.beginPath();c.moveTo(0,15);c.bezierCurveTo(-40,-8,-12,-26,0,-10);c.bezierCurveTo(12,-26,40,-8,0,15);c.fillStyle=color;c.fill()}
  if(kind==='phone'){arc(0,-9,18,.3,Math.PI-.3,7,color);box(-21,-10,11,12,4,color);box(10,-10,11,12,4,color)}
 },0,r/20)
}
function pointer(x,y,p=0){
 at(x,y,()=>{
  const shape=[[0,0],[4,47],[15,36],[26,55],[34,50],[23,31],[39,29],[0,0]];
  path(shape,5,paper);path(shape,0,ink,true);
 },-.14,1-.23*p)
}
function badge(x,y,r,night=false){
 if(logo&&logo.naturalWidth){
  crop(x-r,y-r,2*r,2*r,r*.55,()=>{
   const k=r*2/Math.max(logo.naturalWidth,logo.naturalHeight);
   const w=logo.naturalWidth*k,h=logo.naturalHeight*k;
   box(x-r,y-r,2*r,2*r,0,paper);c.drawImage(logo,x-w/2,y-h/2,w,h)
  });
 }else{
  dot(x,y,r,night?paper:red);icon('power',x,y,r*.58,night?red:paper)
 }
}
function signature(x,y,w,night=false){
 const r=Math.min(w*.116,30);
 at(x,y,()=>{badge(-w/2+r,0,r,night);txt(product(),-w/2+r*2+14,2,Math.min(39,w*.146),night?paper:ink,w-2*r-14,800,'left')});
}
function base(night,t){
 c.fillStyle=night?linear(-360,-640,360,630,'#293654','#101724','#070b12'):linear(-360,-440,380,480,'#eeeae6','#ffffff','#f3f0ed');
 c.fillRect(-360,-640,720,1280);
 if(night){
  glow(-300+Math.sin(t*.68)*135,-310,555,'79,112,182',.36);
  glow(190*Math.cos(t*.9),120*Math.sin(t*.62)-65,416,'255,72,8',.36);
  glow(205,580,420,'98,37,8',.18);
 }else{
  glow(-200+Math.cos(t)*106,210,405,'255,171,89',.11);
  glow(280,-435,390,'255,255,255',.6);
 }
}
function stage(night,t,style){
 const a=t*.55;
 if(style==='sunset'){
  c.fillStyle=linear(-340,-480,300,600,'#ffb116','#ff6015','#e23a0a');c.fillRect(-360,-640,720,1280);
  glow(-70+180*Math.sin(a),80,478,'255,234,137',.54);
  for(let i=0;i<5;i++)arc(-540,610,590+i*88+48*Math.cos(a+i*.6),0,tau,2,'#fff3');
  return
 }
 base(night,t);
 if(style==='eclipse'){
  const x=202*Math.sin(a),y=-238+82*Math.cos(a);
  glow(x,y,411,'255,117,6',.81);dot(x,y,219,'#0e1221');
  arc(x,y,218,0,tau,2,'#ffb26a');glow(x+207*Math.cos(a),y+202*Math.sin(a),127,'255,192,77',.73)
 }else if(style==='mesh'){
  for(let i=-6;i<=6;i++)box(i*80,-640,1.3,1280,0,'#ffffff14');
  for(let j=-9;j<=9;j++)box(-360,j*80+frac(a)*80,720,1.3,0,'#ffffff14');
  for(let i=-4;i<=4;i+=2)for(let j=-9;j<=9;j+=2)dot(i*80,j*80+frac(a)*80,2,'#ffffff50')
 }else if(style==='softbox'){
  at(0,0,()=>{
   for(let j=-3;j<=3;j++){
    const x=260*j+Math.sin(a)*110;
    box(x,-955,230,1910,0,linear(x,0,x+230,0,'#fff0','#fff9','#a8a09b16'))
   }
  },.48)
 }else if(style==='radar'){
  for(let j=0;j<12;j++){
   const k=frac(a*.19+j/12);
   arc(170*Math.cos(a),-200,1090*k,0,tau,2,'rgba(255,215,132,'+(.25*(1-k))+')')
  }
 }else if(style==='dunes'){
  for(let j=0;j<11;j++){
   const points=[[-380,650]];
   for(let x=-380;x<=380;x+=12)points.push([x,386+j*32+92*Math.sin(.006*x+a+j*.23)]);
   points.push([380,650]);path(points,0,'#ad593809',true)
  }
 }
}
function labelOf(line){return line.replace(/[\[\]]/g,'').trim()}
function numberIn(line){
 const m=line.match(/\d+(?:[.,]\d+)?(?:\s*(?:%|мс|BPM|Мбит\/с|тыс(?:яч)?|мин|сек|км))?/iu);
 return m?m[0]:'';
}
function popText(text,y,size,fg,progress,w=608){
 at(0,y+23*(1-progress),()=>txt(text,0,0,size,fg,w,900),0,.87+.13*progress,progress)
}
function cardshell(name,w,h){
 glass(w,h,false,32);
 for(let i=0;i<3;i++)dot(-w/2+34+i*22,-h/2+34,6,i===0?red:'#d2d7de');
 txt(name,0,-h/2+35,17,'#687181',w-218,600);
 box(-w/2+16,-h/2+65,w-32,2,1,'#e6e9ef')
}
function typeScene(id,word,t,p,dark,phase){
 const text=word.toLocaleUpperCase('ru-RU'),fg=dark?paper:ink;
 const k=.55+.45*out(phase*3.1),f=1-k;
 const len=Math.max(1,text.length),size=Math.min(202,883/len),w=Math.min(546,size*len*.8);
 const light=orange();
 if(id==='echo'){
  for(const a of [-1,1])txt(text,a*20*Math.sin(t),a*(92-16*Math.cos(t)),size*1.35,dark?'#c7d7ff40':'#13172530',830,900,'center',true);
  at(-20,0,()=>{
   c.font='900 '+size+'px Montserrat, Arial, sans-serif';const m=Math.min(524,c.measureText(text).width);
   popText(text,0,size,fg,k,524);orb(m/2+40,19-84*Math.sin(Math.PI*k),26,100*f)
  });
 }else if(id==='punch'){
  const hit=spring(phase*2.1);
  for(let i=0;i<4;i++){const a=frac(t*.52+i/4);arc(0,0,65+390*a,0,tau,2,'rgba(255,104,17,'+(.35*(1-a))+')')}
  at(0,0,()=>txt(text,0,0,size,fg,542,900),0,.64+.36*hit);
  orb(-247+494*p,158-105*Math.abs(Math.sin(t*5)),30,60)
 }else if(id==='roll'){
  for(let i=-2;i<=2;i++){
   const j=i+f;at(0,j*142,()=>{c.scale(1,Math.max(.18,Math.cos(j*.53)));txt(text,0,0,size,Math.abs(j)<.55?orange():fg,580,900)},0,1,.95-Math.abs(j)*.42)
  }
 }else if(id==='focus'){
  const d=240-58*k;
  for(let i=0;i<4;i++)at(0,0,()=>arc(0,0,d+80,0,.68,9,light),i*Math.PI/2+t*.5);
  txt(text,0,0,size,fg,470,900);orb(Math.cos(t*2)*(d+80),Math.sin(t*2)*(d+80),21)
 }else if(id==='fold'){
  const chars=Array.from(text);
  const a=Math.min(132,590/len);
  chars.forEach((v,i)=>at((i-(len-1)/2)*a,0,()=>{
   const m=out((phase*2-i/len*.5)*2);c.scale(.11+.89*m,1);txt(v,0,(1-m)*85,a*1.25,i===len-1?red:fg,a,900)
  }))
 }else if(id==='trail'){
  for(let i=0;i<4;i++){
   const y=(1-p)*125-62+(i-1.5)*103;
   txt(text,0,y,114,i===1?fg:dark?'#ffffff33':'#151d3033',560,900,'center',i!==1)
  }
  orb(-270+540*p,148*Math.cos(p*Math.PI*2),28,125)
 }else{
  const side=Math.sin(t*2.4);
  orb(0,-148+37*side,63+9*side);
  popText(text,24,size,fg,k);
  box(-160,167,320,7,4,dark?'#ffffff25':'#151d3020');
  box(-160,167,320*p,7,4,light)
 }
}

// Original miniature film for the player, with layers moving at different depths.
function landscape(x,y,w,h,t){
 at(x,y,()=>{
  c.fillStyle=linear(0,-h/2,0,h/2,'#19274c','#bf6862','#ffb947','#201032');c.fillRect(-w/2,-h/2,w,h);
  glow(58,-16,170,'255,120,21',.65);dot(58,-16,53,'#ffecb6');
  for(let j=0;j<4;j++){
   const pts=[[-w/2,h/2]];
   for(let xx=-w/2;xx<=w/2+8;xx+=8){
    const u=xx+t*(20+17*j);
    pts.push([xx,Math.min(h/2,22+j*h*.10+Math.sin(u*.013+j*7)*33+Math.sin(u*.034)*9+rnd(Math.floor(u/11))*(j+1)*1.3)])
   }
   pts.push([w/2+10,h/2]);path(pts,0,['#ab5046','#662e45','#31213f','#131936'][j],true)
  }
  for(let j=0;j<3;j++){const a=-100+j*50+t*15,b=-72+Math.sin(t*4+j)*7;path([[a-10,b-4],[a,b],[a+10,b-5]],2,ink)}
 })
}
function player(t,p,frozen=false,open=0){
 const w=590+52*open,h=362+226*open;
 shadow(()=>rect(w,h,37,ink),48,28,'#110e2a53');
 crop(-w/2,-h/2,w,h,37,()=>{
  landscape(0,0,w,h,frozen?0:t);
  if(frozen){rect(w,h,0,'#03081573');arc(0,0,45,t*4,t*4+4.4,10,paper);orb(45*Math.cos(t*4+4.4),45*Math.sin(t*4+4.4),10)}
  const y=h/2-39;box(-w/2+20,y-25,w-40,50,25,'#0006');
  if(frozen)play(-w/2+53,y,20,paper);else for(let j=0;j<2;j++)box(-w/2+48+j*8,y-9,5,18,2,paper);
  box(-w/2+84,y-3,w-207,6,3,'#ffffff50');
  const a=(w-207)*(frozen ? .35:.16+.72*p);
  box(-w/2+84,y-3,a,6,3,red);orb(-w/2+84+a,y,9);
  txt('HD',w/2-67,y,18,paper,54)
 });
 rect(w,h,37,null,'#ffffff59',2)
}
function waveform(x,y,w,h,t,p){
 const n=39;
 for(let i=0;i<n;i++){
  const k=i/(n-1),a=h*(.12+(.34+.54*rnd(i+3))*Math.abs(Math.sin(k*9+t*2))*Math.sin(Math.PI*k));
  box(x+k*w-3,y-a/2,6,a,4,k<p?red:'#cdd1db')
 }
}
function interfaceScene(id,t,p,line){
 const a=out(p*4),word=labelOf(line);
 if(id==='query'){
  const stretch=out(p*3.6),wid=104+478*stretch,typed=word.slice(0,Math.ceil(word.length*sat((p-.2)*1.7)));
  shadow(()=>rect(wid,104,52,orange(wid/2)),40,17,'#ff6a1939');
  dot(-wid/2+46,0,9,paper);
  if(wid>190){
   const room=wid-182;
   txt(typed,-wid/2+75,3,31,paper,room,600,'left');
   box(-wid/2+79+Math.min(room,c.measureText(typed).width),-15,2,34,2,Math.cos(t*13)>-.45?paper:'#ffffff50')
  }
  dot(wid/2-53,0,38,paper);icon('arrow',wid/2-53,0,22,red);
  pointer(334-100*smooth((p-.44)*3),130-123*smooth((p-.44)*3),Math.exp(-((p-.82)**2)*900))
 }else if(id==='edit'){
  editorStrip(p,false,t)
 }else if(id==='player'||id==='cinema'){
  player(t,p,id==='player',id==='cinema'?a:0)
 }else if(id==='message'||id==='sent'){
  const sent=id==='sent';
  const chat=(x,y,w,col,v,light,k)=>at(x,y,()=>{
   shadow(()=>rect(w,96,39,col),26,9,'#17101c12');
   txt(v,0,0,30,light?paper:ink,w-56,600)
  },0,.68+.32*spring(k),out(k));
  chat(-60,-118,448,paper,sent?'Получилось?':word,false,p*5);
  chat(74,5,414,orange(),sent?'Доставлено':'Печатает…',true,(p-.23)*5);
  if(sent)at(185,114,()=>{dot(0,0,62,paper);icon('heart',0,0,39,red)},0,spring((p-.56)*3.2));
  else at(0,169,()=>{glass(578,92,false,46);txt('Сообщение',-248,2,25,sub,340,600,'left');dot(240,0,34,red);icon('plane',240,0,20,paper)})
 }else if(id==='wave'){
  glass(586,208);dot(-217,0,48,red);play(-217,0,38,paper);waveform(-135,0,362,97,t,p);
  orb(-135+p*362,0,11);txt('Голосовое',-132,-70,18,sub,250,600,'left')
 }else if(id==='file'){
  const y=-95;
  for(let j=2;j>=0;j--)at(0,y-j*14,()=>{
   glass(231,275,false,25);
   if(!j){crop(-99,-120,198,154,17,()=>landscape(0,-43,198,155,0));txt('final.mp4',0,84,27,ink,199)}
  },(j-1)*.14*(1-p)+j*.16);
  at(0,162,()=>{
   glass(552,136);txt(p<.9?'Передача файла':'Готово',-232,-20,24,ink,352,800,'left');
   txt(Math.floor(100*smooth(p/.9))+'%',222,-20,22,red,95,800,'right');
   box(-230,21,460,12,8,'#e4e6ed');box(-230,21,460*smooth(p/.9),12,8,orange())
  })
 }else if(id==='dial'){
  for(let j=0;j<4;j++){const v=frac(t*.5+j/4);arc(0,-58,88+v*214,0,tau,2,'rgba(255,230,212,'+(.45-.45*v)+')')}
  at(0,-58,()=>{orb(0,0,94);icon('phone',0,-2,62,paper)},Math.sin(t*26)*.11);
  txt('Входящий вызов',0,139,36,paper);
  at(0,236,()=>{rect(289,80,40,'#ffffff22','#ffffff45');txt('Ответить',0,0,26,paper)})
 }else{
  for(let i=2;i>=0;i--)at(0,(i-1)*119+30*Math.sin(t+i),()=>{
   cardshell(['Обзор','Медиатека','Вкладки'][i],508,278);
   crop(-235,-56,470,174,16,()=>landscape(0,30,470,174,t));
   if(!i){box(-192,-9,384,76,38,'#fffffff2');icon('search',-149,28,21,ink);txt(word,15,28,22,ink,262)}
  },(i-1)*.048,.9+.1*a)
 }
}
function editorStrip(p,vpn,t){
 cardshell('Проект 01',584,414);
 const x=-171+402*p;
 for(let i=0;i<=6;i++){
  const px=i*68-173;txt(i+'с',px,-108,15,sub,50,600);
  box(px,-82,1,242,0,'#e3e5e9')
 }
 const layers=['Кадр','Текст','Звук','Цвет','Выход'];
 layers.forEach((v,i)=>{
  const y=i*47-54,l=-174+i*62;
  txt(v,-262,y,16,sub,73,600,'left');
  const width=[82,130,94,63,149][i]*out((p-i*.094)*5);
  if(vpn&&i===2){
   const f=smooth((p-.14)*4.5)*(1-smooth((p-.81)*6));
   box(l,y-17,Math.max(1,mix(width,269,f)),34,7,red);
   at(l+11,y,()=>{badge(5,0,13,true);txt(product(),26,0,18,paper,202,800,'left')},0,1,f);
  }else box(l,y-17,width,34,7,i===1?red:ink);
 });
 box(x,-91,3,262,2,red);dot(x,-91,6,red);
 pointer(vpn?mix(210,-32,smooth(p*3)):x,vpn?mix(139,53,smooth(p*3)):103,Math.sin(t*3)**6)
}
function ticket(p,native){
 at(0,0,()=>{
  shadow(()=>rect(556,486,36,paper));
  crop(-278,-243,556,486,36,()=>box(-278,-243,556,97,0,orange()));
  txt('Посадочный талон',-235,-190,28,paper,404,800,'left');icon('plane',212,-191,28,paper);
  txt('LED',-159,-40,68);txt('IST',159,-40,68);
  path([[-66,-43],[66,-43]],2,'#e4ad8c');
  at(-56+110*p,-43,()=>icon('plane',0,0,22,red),.5);
  for(let j=0;j<38;j++)dot(-259+j*14,53,2,'#d4d7da');
  for(let side of [-1,1])dot(side*278,53,19,ink);
  const scan=native?smooth((p-.14)*6)*(1-smooth((p-.79)*6)):0;
  if(scan)at(0,144,()=>signature(0,0,370),0,.8+.2*scan,scan);
  if(scan<1){c.save();c.globalAlpha*=1-scan;for(let j=0;j<79;j++)box(-221+j*5.7,99,1+3.8*rnd(j),80,0,ink);txt('GATE   08     /     SEAT   14A',0,209,15,sub,425);c.restore()}
 },-.08+.09*p)
}

// Orthographic projection. Each cell has a top face and a rounded extruded side.
// Height is driven by the travelling impact wave in grid coordinates.
function cubes(t,p,hole=0){
 const ang=-.2+.22*Math.sin(t*.8),sn=Math.sin(ang),cs=Math.cos(ang);
 const bx=Math.sin(t*2.35)*2.65,by=1.86*Math.cos(t*2.35);
 const jump=frac(t*1.35),height=4*jump*(1-jump);
 const tiles=[],pitch=69,tilt=.64;
 for(let i=-6;i<=6;i++)for(let j=-8;j<=8;j++){
  const dist=Math.hypot(i-bx,j-by),wave=Math.sin(Math.hypot(i,j)*.97-t*4.6);
  const a=hole?smooth((Math.hypot(i,j)-hole+.35)*1.5):1;
  if(!a)continue;
  const z=24+55*Math.max(0,wave)**3+55*Math.exp(-dist*dist*.5)*(1-height);
  tiles.push({i,j,z,a,dist,sort:i*sn+j*cs});
 }
 tiles.sort((a,b)=>a.sort-b.sort);
 const vx=sn/tilt,vy=cs/tilt;
 c.save();c.scale(1,tilt);c.rotate(ang);
 for(const {i,j,z,a,dist} of tiles){
  const x=i*pitch,y=j*pitch,lit=z>60||dist<1.6;
  const w=62*a,depth=z*a;
  for(let n=0;n<5;n++){
   const off=depth*n/5;
   box(x-w/2-off*vx,y-w/2-off*vy,w,w,9,lit?'#cc360d':'#bbb4ae');
  }
  const px=x-depth*vx,py=y-depth*vy;
  box(px-w/2,py-w/2,w,w,10,lit?linear(px,py-36,px+22,py+27,'#ffb03d','#ff4c11'):linear(px,py-32,px+32,py+32,'#fff','#e7e2dc'),lit?'#ff9b55':'#fff',1.8);
 }
 c.restore();
 if(!hole){
  const x=pitch*(bx*cs-by*sn),y=pitch*(by*cs+bx*sn)*tilt-80;
  at(x,y,()=>{c.scale(1,.43);dot(0,0,42+height*14,'#5d210632')});
  at(x,y-42-height*174,()=>{c.scale(1.11-.12*height,.85+.15*height);orb(0,0,45)},0,1)
 }
}
function vinyl(t,native,p){
 const spin=t*1.55;
 shadow(()=>dot(0,0,262,'#0e1119'),45,25,'#0006');
 at(0,0,()=>{
  const sheen=c.createConicGradient(0,0,0);
  stops(sheen,['#12151e','#656a78','#191923','#050916','#1c2335','#505465','#11141e','#12151e']);
  dot(0,0,260,sheen);
  for(let j=104;j<260;j+=5)arc(0,0,j,0,tau,2,'#0005');
  for(let j=0;j<20;j++)arc(0,0,249,j*tau/20,j*tau/20+.036,3,'#ffffff6a');
  dot(0,0,100,orange(95));dot(0,0,12,ink)
 },spin);
 if(native)at(0,0,()=>{dot(0,0,132,paper);badge(0,-37,41);txt(product(),0,46,34,ink,205)},0,spring((p-.14)*4)*(1-smooth((p-.77)*5)));
 at(232,-257,()=>{
  path([[0,0],[-46,178],[-113,254]],17,'#060915');
  path([[0,0],[-46,178],[-113,254]],10,'#c6c7d0');
  dot(0,0,29,'#aaaeb9');dot(0,0,16,ink);at(-111,251,()=>rect(41,82,9,red),.65)
 },-.24+.26*smooth(p*1.7))
}
function volume(id,t,p){
 if(id==='blocks'){at(0,0,()=>cubes(t,p),0,.87+.11*p);return}
 if(id==='split'){
  // Parametric liquid silhouette with a narrowing neck and curved highlights.
  const k=.5-.5*Math.cos(t*3.6),distance=215*k;
  at(0,0,()=>{
   const r=128-49*k,neck=r*(1-smooth(k/.71)),a=Math.min(distance,r*.89);
   const gradient=linear(-r,-r,r,r,'#ffd341','#ff8a0d','#ff4b0d','#e92c00');
   shadow(()=>{
    if(k<.71){
     const u=distance+r;
     c.beginPath();c.moveTo(-u,0);
     for(const side of [-1,1]){
      const x=-side;
      c.bezierCurveTo(-u*x,r*1.14*side,-distance*x,r*side,-distance*x,r*side);
      c.bezierCurveTo((a*.45-distance)*x,r*side,-a*.5*x,neck*side,0,neck*side);
      c.bezierCurveTo(a*.5*x,neck*side,(distance-a*.45)*x,r*side,distance*x,r*side);
      c.bezierCurveTo(distance*x,r*side,u*x,r*1.14*side,u*x,0);
     }
     c.closePath();c.fillStyle=gradient;c.fill()
    }else{
     for(const side of [-1,1])dot(distance*side,0,r,gradient)
    }
   },55,32,'#fe4a1236');
   for(const side of [-1,1]){
    const x=side*distance;
    at(x,0,()=>{
     arc(0,0,r*.79,-2.49,-1.69,9,'#ffffff8a');
     arc(0,0,r*.89,.64,1.56,6,'#a5291825');
     glow(-r*.34,-r*.51,60,'255,224,124',.5)
    },0,1,side===1?1:smooth(k*4))
   }
  },Math.sin(t*1.43)*.67);
  orb(208*Math.sin(t*3.6),211*Math.cos(t*3.6),18);
 }else if(id==='spring'){
  const u=frac(t*.92),bounce=4*u*(1-u),dx=-185*Math.cos(t*.92*Math.PI);
  at(0,158,()=>{c.scale(1,.24);for(let i=0;i<5;i++)arc(0,0,80+i*47,0,tau,3,'#ff642636')});
  at(dx,158,()=>{c.scale(1,.25);dot(0,0,69+bounce*33,'#51311d18')});
  const squash=1-smooth(bounce*2);
  at(dx,90-320*bounce,()=>{c.scale(1+.26*squash,.98-.29*squash);orb(0,0,75)});
 }else if(id==='orbit'){
  for(let j=0;j<5;j++)at(0,0,()=>{
   const r=164+j*40,q=t*(1+j*.21)+j;
   c.save();c.scale(1,.38);arc(0,0,r,0,tau,3,'#ffffff55');c.restore();
   orb(Math.cos(q)*r,Math.sin(q)*r*.38,13+7*Math.sin(q))
  },j*.65+t*.3);
  orb(0,0,87+7*Math.sin(t*3));
 }else if(id==='iris'){
  const radius=70+58*Math.cos(t*3);
  dot(0,0,269,ink);
  for(let i=0;i<9;i++)at(0,0,()=>{
   path([[radius,0],[219,142],[158,208],[radius*.76,radius*.64]],0,i%2?'#313d56':'#253148',true);
   path([[radius,0],[220,142]],2,'#afbddb6e')
  },i*tau/9+t*.72);
  orb(0,0,radius*.83)
 }else if(id==='keys'){
  const lines=['QWERTY','ASDFGH','ZXCVBN'];
  at(0,-34,()=>{
   lines.forEach((row,j)=>[...row].forEach((ch,i)=>{
    const press=Math.max(0,Math.sin(t*4-i*.64-j*2))**8,x=(i-2.5)*103,y=(j-1)*106;
    at(x,y,()=>{rect(94,100,19,'#9b9692');at(0,-14+press*14,()=>{
     rect(94,94,18,press>.23?orange(60):paper);txt(ch,0,0,30,press>.23?paper:ink,82)
    })})
   }));
   at(0,209,()=>{rect(428,96,23,orange(210));txt('ПРОБЕЛ',0,0,25,paper)})
  },-.16,.98);
 }else if(id==='ribbon'){
  for(let i=-27;i<=27;i++){
   const pts=[];
   for(let x=-369;x<=370;x+=7)pts.push([x,Math.sin(x*.012+t*3+i*.068)*114+Math.cos(x*.005-t+i*.05)*62+i*6]);
   path(pts,1.8,linear(-370,0,370,0,'#ff48154d','#ffd060','#ff410858'))
  }
  const x=p*800-400;orb(x,Math.sin(x*.012+t*3)*114+Math.cos(x*.005-t)*62,23,87)
 }else{
  const x=Math.cos(t*2.15)*221,y=Math.sin(t*2.75)*205;
  for(let i=-11;i<=11;i++)for(let j=-13;j<=13;j++){
   const a=30*i,b=30*j,d=Math.hypot(x-a,y-b),k=Math.exp(-d*d/30000);
   dot(a+(x-a)*.53*k,b+(y-b)*.53*k,2.1+7*k,k>.3?amber:'#fff6')
  }
  orb(x,y,40,74)
 }
}
function grid(){
 for(let i=0;i<6;i++)box(-273,-134+i*77,546,1,1,'#ffffff23');
 for(let i=0;i<10;i++)box(-273+i*60,-146,1,406,1,'#ffffff10');
}
function route(t,p,native=false){
 const pts=[[-251,49],[-181,-128],[-31,-76],[43,54],[141,-62],[252,-128]];
 for(let i=0;i<475;i++){
  const x=(rnd(i)-.5)*610,y=(rnd(i*4+77)-.5)*440;
  if(Math.sin(x*.026)+Math.sin(y*.033)+Math.cos((x-y)*.036)>.06)dot(x,y,2.7,'#bcd9ff65')
 }
 const progress=native?(p<.6?3*smooth(p/.6):3+2*smooth((p-.6)/.4)):(pts.length-1)*smooth(p);
 for(let i=0;i<pts.length;i++){
  const [x,y]=pts[i],b=pts[i+1];
  if(b){
   const f=sat(progress-i),at=q=>[mix(x,b[0],q),mix(y,b[1],q)-Math.sin(q*Math.PI)*46];
   const track=a=>Array.from({length:36},(_,k)=>at(a*k/35));
   path(track(1),2,'#ffffff44');if(f>0)path(track(f),5,orange());
   if(progress>=i&&progress<=i+1)orb(...at(f),17)
  }
  dot(x,y,7,progress>=i?amber:paper)
 }
 if(native){
  const k=out((p-.19)*4)*(1-smooth((p-.82)*6));
  path([[43,54],[43,54+66*k],[43-37*k,54+86*k]],2,'#ffb25d');
  at(-15,187,()=>{signature(0,0,344,true)},0,k);
  arc(43,54,10+39*frac(t),0,tau,2,'rgba(255,157,49,'+(1-frac(t))+')');
 }
}
function dataScene(id,t,p,line){
 const metric=numberIn(line),n=parseFloat(metric.replace(',','.')),ratio=metric.includes('%')?sat(n/100):.82;
 if(id==='network'){route(t,p);return}
 if(id==='bars'||id==='curve'){
  const v=out(p*1.44),value=metric||(id==='bars'?'РОСТ':'СИГНАЛ');
  txt(value,-277,-244,93,paper,558,900,'left');grid();
  const line=[];
  for(let j=0;j<10;j++){
   const x=-251+j*55;
   const h=[64,129,82,98,153,176,154,201,262,347][j]*out((p-j*.044)*2.55);
   if(id==='bars')box(x-18,238-h,36,h,7,j===9?linear(x,-100,x,238,'#ffcc2c','#ff4913'):linear(x,238-h,x,238,'#fff','#ffffff24'));
   line.push([x,199-h])
  }
  const pts=[];
  for(let i=0;i<=100;i++){
   const k=i*.09*v,j=Math.min(8,Math.floor(k)),u=k-j;
   pts.push([mix(line[j][0],line[j+1][0],u),mix(line[j][1],line[j+1][1],smooth(u))])
  }
  path(pts,5,orange());orb(...pts.at(-1),17,66)
 }else if(id==='ring'||id==='timer'){
  const k=out(p*1.5)*ratio;
  for(let j=0;j<60;j++)at(0,0,()=>box(-2,-266,4,j%5?10:21,2,'#fff6'),j*tau/60);
  arc(0,0,213,0,tau,24,'#ffffff18');arc(0,0,213,-Math.PI/2,-Math.PI/2+tau*k,24,orange());
  orb(Math.sin(tau*k)*213,-Math.cos(tau*k)*213,22);
  txt(metric||(id==='timer'?'0:0'+Math.min(9,Math.floor(t)):'•••'),0,5,89,paper,345,900)
 }else if(id==='beat'){
  at(0,0,()=>{rect(550,379,50,orange());txt(metric||'РИТМ',0,-44,93,paper,473,900);
   for(let j=0;j<50;j++){const h=9+70*rnd(j)*Math.abs(Math.sin(j*.5+t*4));box(j*9-225,91-h/2,5,h,2,'#fff9')}
  },0,1+.03*Math.sin(t*12))
 }else{
  for(let i=0;i<4;i++){const h=92+i*82,k=out((p-i*.07)*3);box(-248+i*129,192-h*k,103,h*k,24,i===3?orange():linear(0,-180,0,190,'#fff','#a1b3d2'))}
  orb(-192+386*smooth(p),-210-33*Math.sin(t*3),21,90)
 }
}

function mosaic(t,p){
 const ids=['echo','edit','blocks','iris','spring','bars','beat','curve','split'];
 at(0,0,()=>{
  for(let i=0;i<9;i++){
   const id=ids[i],dark=[0,4,5,7].includes(i),x=(i%3-1)*218,y=(Math.floor(i/3)-1)*224;
   at(x,y,()=>{
    rect(205,209,18,dark?ink:paper,'#ffffff25',2);
    crop(-102,-104,204,208,18,()=>at(0,0,()=>{
     const f=frac(t*.27+i*.125);
     if(id==='echo')typeScene(id,'ФИНАЛ',t,f,true,.5);
     else if(id==='edit')editorStrip(f,false,t);
     else if(id==='bars'||id==='beat'||id==='curve')dataScene(id,t,f,id==='beat'?'РИТМ':'');
     else volume(id,t,f)
    },0,.28));
   },0,.74+.26*out(p*5-i*.09))
  }
 },.09*(1-p),1+.9*(1-out(p*2.7)))
}
function storyScene(id,t,p){
 if(id==='record')vinyl(t,false,p);
 if(id==='ticket')ticket(p,false);
 if(id==='map'){
  at(0,0,()=>{
   for(let i=-6;i<7;i++)for(let j=-5;j<6;j++){
    const y=95*j+frac(p*2)*95;
    box(95*i,y,86,86,13,rnd(i*17+j)>.5?'#29354e':'#222c41');
   }
   const y=125-264*p;
   path([[-55,422],[-55,y+56],[40,y-24],[40,-529]],11,'#172038');
   path([[-55,422],[-55,y+56],[40,y-24],[40,-529]],6,'#ff9411');
   orb(0,y+11,26)
  },-.37,.82)
 }
 if(id==='mosaic')mosaic(t,p);
 if(id==='play'){
  arc(0,0,180,0,tau,2,'#fff5');arc(0,0,180,-Math.PI/2,p*tau-Math.PI/2,6,orange());
  orb(Math.sin(p*tau)*180,-Math.cos(p*tau)*180,20);
  at(0,0,()=>{dot(0,0,112,red);play(8,0,99,paper)},0,1+.07*Math.sin(t*4));
 }
 if(id==='match'){
  at(0,0,()=>{
   shadow(()=>rect(529,648,42,linear(-280,-340,260,320,'#304d61','#101728'),'#ffffff48',2));
   rect(459,576,0,'','#ffffff66',3);path([[-230,0],[230,0]],3,'#ffffff60');arc(0,0,80,0,tau,3,'#ffffff66');
   for(const side of [-1,1]){
    box(-127,side===1?184:-288,254,104,0,null,'#ffffff65',3);
    for(let i=0;i<6;i++)dot(166*Math.sin(i*2.4+side*.65+t*.1),side*(31+202*rnd(i+5))+Math.cos(t*2+i)*28,13,side===1?paper:red)
   }
   const k=smooth(p);orb(130*Math.sin(k*8)*(1-k),245-527*k,19,32)
  },.12-.25*p,.89)
 }
}
// A single product moment is embedded in an object already on screen.
function nativeScene(id,t,p){
 const open=smooth((p-.11)/.24),close=smooth((p-.76)/.22),hold=open*(1-close),press=Math.exp(-((p-.45)**2)*460);
 if(id==='unlock'){
  // The stalled playhead becomes the connection control, then returns to the film.
  player(Math.max(0,t*(p-.65)),.24+.4*smooth((p-.59)*2.5),false,.56*close);
  rect(590+29*close,362+126*close,37,'rgba(5,10,20,'+(.63*(1-close))+')');
  const radius=46+16*hold;
  at(0,-21,()=>{
   arc(0,0,radius,t*4*(1-open)-1.57,t*4*(1-open)-1.57+4.4+1.88*open,8,open>.58?amber:paper);
   if(open>.01)at(0,0,()=>{
    if(p<.48)badge(0,0,46);else tick(0,0,58,paper,(p-.48)*11)
   },0,open-.09*press,open);
   txt(product(),0,102,34,paper,466,800)
  },0,1-close,open);
  if(open<1)at(0,-21,()=>arc(0,0,46,t*4,t*4+4.5,9,paper),0,1,1-open);
  if(p<.68)at(0,0,()=>pointer(13+201*(1-open),-2+142*(1-open),press),0,1,open*(1-smooth((p-.51)*6)))
 }else if(id==='route'){
  route(t,p,true);
 }else if(id==='vinyl'){
  vinyl(t,true,p)
 }else if(id==='send'){
  at(0,-152*close,()=>{
   glass(602,193,false,60);
   at(-232,0,()=>{
    dot(0,0,44,red);
    if(p<.55)icon('plane',0,0,26,paper);else tick(0,0,37,paper,(p-.55)*9)
   },0,1-.16*press);
   waveform(-144,26,381,74,t,p);
   if(hold>0)at(-134,-44,()=>{
    badge(0,0,23);txt(product(),36,0,26,ink,319,800,'left')
   },0,1,hold);
   if(hold<1)at(-142,-42,()=>txt(p>.6?'Доставлено':'Голосовое',0,0,24,sub,292,600,'left'),0,1,1-hold)
  },0,1-.18*close);
  at(-208,17,()=>pointer(76*(1-open),141*(1-open),press),0,1,hold*(1-smooth((p-.55)*5)))
 }else if(id==='switch'){
  const w=154+375*hold,h=154;
  shadow(()=>rect(w,h,h/2,p>.47?orange():linear(-280,0,280,0,'#292f42','#101827')),46,23);
  const x=(w-h)*(.5-(1-smooth((p-.39)*7)));
  const side=p<.46?77:-77;
  at(side,0,()=>signature(0,0,278,true),0,1,smooth((hold-.51)*3)*(1-Math.exp(-((p-.45)**2)*500)));
  at(x,0,()=>{dot(0,0,63,paper);icon('power',0,0,38,p>.47?red:ink)},0,1-press*.23);
  at(0,0,()=>pointer(x+9,22+152*(1-open),press),0,1,open*(1-smooth((p-.46)*4)))
 }else if(id==='portal'){
  at(0,0,()=>cubes(t,p,6.6*hold),0,.86+.18*p);
  at(0,0,()=>{
   for(let j=0;j<4;j++)arc(0,0,135+j*19,0,tau,2,'#ffc1776b');
   dot(0,0,150,ink);badge(0,-36,53,true);txt(product(),0,56,41,paper,233);
  },0,hold);
  orb(-224+448*p,248*Math.sin(tau*p+.4),29*(1-.5*hold),94);
 }else if(id==='pass'){
  ticket(p,true);
  const y=69+169*smooth((p-.06)*4);
  if(p<.48)at(0,y,()=>{glow(0,0,160,'255,108,16',.33);rect(525,4,2,red)},0,1,1-smooth((p-.34)*7));
 }else editorStrip(p,true,t)
}
const lightIds=new Set('query edit message wave file tabs sent split spring keys player cinema vinyl switch send cut'.split(' '));
function activeWord(s,u){
 const cues=s.segments[0].cues;
 const i=Math.max(0,cues.findLastIndex(w=>u>=w.at)),k=cues[i];
 const next=cues[i+1]?.at??s.d;
 return {text:k.text,phase:sat((u-k.at)/Math.max(.01,next-k.at)),visible:u>=k.at&&u<k.until+.065};
}
function scene(ctx,s,u,showText=true,stageOverride=''){
 const style=stageOverride||el('msStage').value;
 c=ctx;const id=s.id,group=byId.get(id).group;
 const p=sat(u/s.d),t=u+(.127*s.a||0),dark=style==='auto'?!lightIds.has(id):!['ivory','dunes','softbox'].includes(style);
 const word=activeWord(s,u);
 c.save();c.translate(360,640);stage(dark,s.a+u,style);
 if(!dark&&['bars','curve','signal','timer','ring','map','network','field','ribbon','orbit','play','dial','route','portal'].includes(id))glow(0,-75,672,'9,15,32',.98);
 if(group===0){
  if(word.visible||!s.voiced)typeScene(id,word.text,t,p,dark,word.phase)
 }else{
  const reveal=s.reveal||.44;
  const phase=p<reveal ? .44*p/reveal:.44+.56*(p-reveal)/(1-reveal);
  const enter=out(p/.16),exit=smooth((p-.91)/.09);
  const lift=showText?(id==='mosaic'||id==='blocks'?-94:-74):0;
  at(0,lift+41*(1-enter)-22*exit,()=>{
   if(group===1||id==='cinema'||id==='sent')interfaceScene(id,t,p,s.line);
   else if(group===2)volume(id,t,p);
   else if(group===3)dataScene(id,t,p,s.line);
   else if(group===4)storyScene(id,t,p);
   else nativeScene(id,t,phase)
  },(id==='query'||id==='switch'||id==='unlock'?0:.026*Math.sin(t*1.9)-.042*(1-enter)),.86+.12*enter+.028*p-.06*exit);
  if(showText&&word.visible){
   const y=id==='blocks'?1066:1015;
   if(id==='blocks')glow(0,y-640,285,'10,15,27',.98);
   const v=out(word.phase*3.4);
   at(0,y-640+13*(1-v),()=>{
    txt(word.text.toLocaleUpperCase('ru-RU'),0,0,79,dark||id==='blocks'?paper:ink,586,900);
   },0,.95+.05*v,.48+.52*v)
  }
 }
 c.restore()
}
const surface=()=>{const cv=document.createElement('canvas');cv.width=720;cv.height=1280;return cv};
const left=surface(),right=surface();
function bridge(ctx,a,b,f,id){
 const p=smooth(f);
 ctx.save();ctx.translate(360,640);
 const put=(img,x,y,k,opacity=1,angle=0)=>{
  ctx.save();ctx.translate(x,y);ctx.rotate(angle);ctx.scale(k,k);ctx.globalAlpha=sat(opacity);ctx.drawImage(img,-360,-640);ctx.restore()
 };
 if(id==='wipe'){
  put(a,0,0,1+.15*p);
  const r=825*p;
  ctx.save();ctx.beginPath();ctx.arc(0,0,r,0,tau);ctx.clip();put(b,0,0,1+.18*(1-p));ctx.restore();
  c=ctx;arc(0,0,r,0,tau,26*Math.sin(Math.PI*p)+.01,orange());
 }else if(id==='rise'){
  put(a,0,-p*1280,1.005);put(b,0,(1-p)*1280,1.005)
 }else if(id==='spin'){
  put(a,0,0,1+p*.75,1,p*.31);put(b,0,0,1+.75*(1-p),p,(p-1)*.31)
 }else if(id==='zoom'){
  put(a,0,0,1+p*.73);put(b,0,0,1+(1-p)*.33,p)
 }else{
  put(a,0,0,1+.04*p);put(b,0,0,1+.04*(1-p),p)
 }
 c=ctx;
 if(id!=='soft'){
  const q=Math.sin(Math.PI*f);
  const x=id==='rise'?96*Math.sin(tau*f):mix(-377,377,p);
  const y=id==='rise'?mix(621,-621,p):Math.sin(p*tau)*95;
  orb(x,y,3+q*28,id==='rise'?0:q*133)
 }
 ctx.restore()
}
function render(ctx,list,i,u){
 const s=list[i],prev=list[i-1],next=list[i+1],captions=el('msCaptions').checked;
 const j=prev&&u<prev.half?i-1:next&&s.d-u<s.half?i:-1;
 if(j<0)scene(ctx,s,u,captions);
 else{
  const from=list[j],to=list[j+1],delta=s.a+u-to.a;
  const pos=sat(.5+delta/(2*from.half));
  scene(left.getContext('2d'),from,Math.min(from.d-.001,from.d+delta),captions);
  scene(right.getContext('2d'),to,Math.max(0,delta),captions);
  const pair=from.id+'-'+to.id;
  const continuous=['player-unlock','unlock-cinema','record-vinyl','vinyl-record','ticket-pass','blocks-portal','edit-cut','wave-send'];
  bridge(ctx,left,right,pos,continuous.includes(pair)&&el('msCut').value==='auto'?'soft':from.bridge)
 }
 const note=el('msNote').value.trim();
 const backdrop=el('msStage').value;
 if(note){c=ctx;txt(note,46,76,19,(backdrop==='auto'?lightIds.has(s.id):['ivory','softbox','dunes'].includes(backdrop))?'#302a26':'#e0e3eb',620,600,'left')}
}

// Library and editor
let frame=0,playing=null,observer=null,selection=0,restore=null,highlight=null;
const poster=surface();
function demo(id,line){
 const value=line||byId.get(id).sample;
 const seg=makeSegment('subWord',value,0,null,true);
 const s={id,line:value,segments:[seg],a:0,d:seg.d};
 timing(s);return s
}
function empty(ctx){
 c=ctx;c.save();c.translate(360,640);base(true,1.3);
 at(0,177,()=>cubes(.45,.5),0,.62);
 const grad=linear(0,-195,0,410,'#10162400','#10162420','#10162400');
 rect(720,1150,0,grad);
 txt('MOTION',0,-249,126,'#ffffff3a',763,900,'center',true);
 txt('MOTION',-21,-213,122,paper,510,900);
 orb(273,-186,25);c.restore();
}
function halt(){
 cancelAnimationFrame(frame);frame=0;
 if(playing){playing.setAttribute('aria-pressed','false');playing.querySelector('span').textContent='▶';playing=null}
}
function leave(){halt();observer?.disconnect()}
function preview(card,item,atTime,still){
 const canvas=card.querySelector('canvas'),ctx=canvas.getContext('2d');
 const pc=poster.getContext('2d');
 if(item.stage){
  c=pc;c.save();c.translate(360,640);stage(!['ivory','dunes','softbox'].includes(item.stage),still?1:atTime,item.stage);c.restore();
 }else if(item.cut){
  const [a,b]=item.samples;
  const p=still ? .5:sat(((atTime%2)-.5)/.94);
  scene(left.getContext('2d'),a,a.d*.4,false);
  scene(right.getContext('2d'),b,b.d*.53,false);
  bridge(pc,left,right,p,item.cut)
 }else if(item.story){
  if(still){const cover=item.samples.find(s=>s.id===item.story.cover)||item.samples[0];scene(pc,cover,cover.d*.6,false)}
  else{
   const t=atTime%item.duration,i=Math.max(0,item.samples.findLastIndex(s=>t>=s.a));
   render(pc,item.samples,i,t-item.samples[i].a)
  }
 }else{
  const s=item.samples[0];scene(pc,s,still?s.d*(isVPN(s.id) ? .58:.55):atTime%s.d,false)
 }
 ctx.imageSmoothingQuality='high';ctx.drawImage(poster,0,0,canvas.width,canvas.height)
}
function libItems(){
 if(group===-1)return stories.map(story=>{
  let d=0;
  const samples=story.ids.map((id,i)=>{const s=demo(id,story.lines[i]);s.a=d;s.half=.21;s.bridge=Object.keys(bridges)[i%5];d+=s.d;return s});
  return {story,samples,duration:d,name:story.name}
 });
 if(group===groups.length+1)return Object.entries(stages).map(([stage,name])=>({stage,name}));
 if(group===groups.length)return Object.entries(bridges).map(([cut,name])=>({cut,name,samples:[demo('echo'),demo('edit')]}));
 return tiles.filter(v=>v.group===group).map(v=>({...v,samples:[demo(v.id)]}))
}
function apply(item){
 halt();
 if(item.story){useStory(stories.indexOf(item.story));return}
 if(item.stage){el('msStage').value=item.stage;direct();el('msStatus').textContent='Фон выбран для всего ролика.';return}
 if(item.cut){el('msCut').value=item.cut;direct();el('msStatus').textContent='Переход выбран для всего ролика.';return}
 const i=+el('msTarget').value;
 if(!scenes[i]){
  el('msStatus').textContent='Сначала выберите сюжет или введите реплики в редакторе.';return
 }
 const was=isVPN(scenes[i].id);
 if(isVPN(item.id)){
  mode=String(i);reveal=item.id;manual.delete(i)
 }else{
  if(was){mode='off';reveal=null}
  pin(i,item.id,scenes[i].line)
 }
 direct();selection=i;showPosition(scenes[i].a+scenes[i].d*.54);
 el('msStatus').textContent='Сцена '+(i+1)+' · '+item.name+(was&&!isVPN(item.id)?'. VPN отключён. Выберите другую сцену для подключения.':'');
 el('msTarget').value=String(i)
}
function showGroup(g){
 group=g;leave();el('msStatus').textContent='';
 const host=el('msGrid'),items=libItems();
 el('msTargets').hidden=g<0||g>=groups.length;
 el('msHint').textContent=g===-1?'Выберите сюжет для сборки ролика. Исходный текст можно вернуть кнопкой «Отменить».':
 g===5?'Выберите одну реплику для VPN. Название и логотип появятся внутри действия.':
 g>groups.length?'Фон для всех сцен можно вернуть в режим «Авто» в редакторе.':g===groups.length?'Выбранный переход свяжет сцены всего видео.':'Нажмите на изображение для просмотра. Примените сцену к выбранной реплике.';
 [...el('msTabs').children].forEach((b,j)=>b.setAttribute('aria-pressed',String(j===g+1)));
 host.replaceChildren();
 const cards=items.map((item,i)=>{
  const div=document.createElement('article');
  div.innerHTML='<button class="msPreview" aria-pressed="false"><canvas width="288" height="512"></canvas><span>▶</span></button><strong></strong><button class="msAdd"></button>';
  const b=div.firstElementChild;
  b.setAttribute('aria-label','Предпросмотр · '+item.name);
  div.querySelector('strong').textContent=item.name;
  div.lastElementChild.textContent=item.story?'Собрать ролик':(item.cut||item.stage)?'Для всего ролика':'Применить';
  div.lastElementChild.onclick=()=>apply(item);
  b.onclick=()=>{
   if(playing===b){halt();preview(b,item,0,true);return}
   halt();playing=b;b.setAttribute('aria-pressed','true');b.querySelector('span').textContent='Ⅱ';
   const start=performance.now();let last=-50;
   function loop(now){
    if(playing!==b||document.hidden){halt();return}
    if(now-last>30){preview(b,item,(now-start)/1000,false);last=now}
    frame=requestAnimationFrame(loop)
   }
   loop(start)
  };
  host.append(div);b.dataset.index=i;return b
 });
 if(window.IntersectionObserver){
  observer=new IntersectionObserver(entries=>{
   for(const e of entries)if(e.isIntersecting&&e.target.isConnected){
    const button=e.target;observer.unobserve(button);if(button!==playing)preview(button,items[+button.dataset.index],0,true)
   }
  },{rootMargin:'140px'});
  cards.forEach(b=>observer.observe(b))
 }else cards.forEach((b,i)=>preview(b,items[i],0,true))
}
function targets(){
 const opts=()=>scenes.map((s,i)=>new Option((i+1)+' · '+s.line.slice(0,42),i));
 const target=el('msTarget'),pin=el('msAt');
 selection=Math.min(selection,Math.max(0,scenes.length-1));
 target.replaceChildren(...opts());target.value=String(selection);
 pin.replaceChildren(new Option('Авто · по смыслу','auto'),new Option('Не показывать','off'),...opts());
 if(mode!=='off'&&mode!=='auto'&&Number(mode)>=scenes.length)mode='auto';
 pin.value=mode;
 el('msKind').value=reveal||'auto';el('msKind').disabled=mode==='off'
}
function board(){
 targets();
 const host=el('msBoard');
 host.replaceChildren();highlight=null;
 el('msLength').textContent=scenes.length?dur.toFixed(1)+' с · '+scenes.length+' сцен':'Ждём сценарий';
 for(const [i,s] of scenes.entries()){
  const row=document.createElement('div');row.className='msScene';
  row.classList.toggle('msVPN',isVPN(s.id));
  const b=document.createElement('button'),edit=document.createElement('button');
  b.innerHTML='<time></time><span></span>';
  b.querySelector('time').textContent=s.a.toFixed(1)+' с';
  b.querySelector('span').textContent=s.line;
  b.title='Перейти к реплике';
  b.onclick=()=>{stop();selection=i;showPosition(s.a+s.d*.53)};
  edit.textContent=byId.get(s.id).name+'  ↗';edit.title='Заменить сцену';
  edit.onclick=()=>{selection=i;open(byId.get(s.id).group)};
  row.append(b,edit);host.append(row)
 }
 if(!scenes.length)empty(el('cv').getContext('2d'));
 el('msReset').hidden=!scenes.length;
 el('msUndo').hidden=!restore;
}
function indicate(i){
 if(highlight===i)return;
 const list=el('msBoard').children;
 if(highlight!==null)list[highlight]?.classList.remove('msCurrent');
 list[i]?.classList.add('msCurrent');highlight=i
}
function reset(){
 manual=new Map();mode='auto';seed=0;preset=null;reveal=null;selection=0;el('msCut').value='auto'
}
function useStory(i){
 if(i<0||!stories[i])return;
 stop();
 if(el('script').value.trim())restore={text:el('script').value,manual,mode,preset,reveal,seed,cut:el('msCut').value,voice:voicePlan,status:el('voiceStatus').textContent};
 reset();preset=stories[i];
 el('script').value=preset.lines.join('\n');el('msStory').value=String(i);
 el('script').dispatchEvent(new Event('input'));
 editPage();if(matchMedia('(max-width:760px)').matches)el('cv').scrollIntoView({block:'start'});el('msg').textContent='Сюжет собран. Текст и сцены можно редактировать.';
}
function open(g=-1){
 stop();stopPreview();el('editor').hidden=true;el('libraryPage').hidden=true;
 el('msLibrary').hidden=false;el('libraryTab').setAttribute('aria-current','page');el('editorTab').removeAttribute('aria-current');
 targets();showGroup(g);window.scrollTo(0,0)
}
function editPage(){
 leave();el('msLibrary').hidden=true;
 el('editorTab').click();window.scrollTo(0,0)
}
function shuffle(){
 seed++;el('msg').textContent='Сцены обновлены. Закреплённые вручную сохранены.'
}
function mount(){
 const oldLibrary=el('libraryTab').onclick,oldEditor=el('editorTab').onclick;
 const oldAnalyze=el('analyze').onclick;
 const settings=el('msSettings'), settingsEnd=el('msDetails');
 el('script').nextElementSibling?.classList.add('msOld');
 const brandRow=el('brand').closest('.row'),durationRow=el('sec').closest('.row');
 const logoLabel=document.querySelector('label[for="logo"]');
 // Keep the original inputs and event handlers in both editor modes.
 const anchor=document.createComment('identity');
 brandRow.before(anchor);
 function controls(){
  const controls=[brandRow,logoLabel,el('logo'),el('assets'),settingsEnd];
  if(active){settings.append(...controls);el('msAi').children[0].after(durationRow)}
  else{anchor.after(brandRow,durationRow,controls[1],controls[2],controls[3],settingsEnd)}
  el('msAi').open=!active;
 }
 controls();
 el('libraryTab').onclick=()=>active?open():oldLibrary();
 el('editorTab').onclick=()=>{leave();el('msLibrary').hidden=true;oldEditor();if(active&&!scenes.length)empty(el('cv').getContext('2d'))};
 el('msMode').onchange=()=>{
  stop();leave();resetMaterials(true);active=el('msMode').value==='motion';
  document.body.classList.toggle('motion',active);controls();
  el('analyze').textContent=active?'Подобрать сцены':'Подобрать анимации по смыслу';
  el('brand').placeholder=active?'Название VPN':'Название бренда';
  el('editorTab').click();autoScenes=[];direct();showPosition(0);
  el('msg').textContent=''
 };
 el('msAt').onchange=e=>{stop();mode=e.target.value;direct();const s=scenes.find(v=>isVPN(v.id));if(s)showPosition(s.a+s.d*.58)};
 el('msTarget').onchange=e=>selection=+e.target.value;
 el('msKind').append(...tiles.filter(v=>isVPN(v.id)).map(v=>new Option(v.name,v.id)));
 el('msKind').onchange=e=>{reveal=e.target.value==='auto'?null:e.target.value;el('msAt').onchange({target:el('msAt')})};
 el('msCut').append(...Object.entries(bridges).map(([id,name])=>new Option(name,id)));
 el('msStage').append(...Object.entries(stages).map(([id,name])=>new Option(name,id)));
 for(const id of ['msCut','msCaptions','msNote','msStage'])el(id).oninput=()=>{stop();direct()};
 el('msStory').append(...stories.map((v,i)=>new Option(v.name,i)));
 el('msBuild').onclick=()=>useStory(+el('msStory').value);
 el('msUndo').onclick=()=>{
  if(!restore)return;stop();
  const r=restore;restore=null;manual=r.manual;mode=r.mode;seed=r.seed;preset=r.preset;reveal=r.reveal;voicePlan=r.voice;
  el('msCut').value=r.cut;el('voiceStatus').textContent=r.status;el('script').value=r.text;
  el('script').dispatchEvent(new Event('input'));el('msg').textContent='Предыдущий сценарий восстановлен.'
 };
 el('msReset').onclick=()=>{stop();reset();direct()};
 el('msBack').onclick=editPage;
 el('msBrowse').onclick=()=>open();
 el('analyze').onclick=()=>{
  if(!active)return oldAnalyze();
  stop();seed=0;direct();el('msg').textContent=scenes.length?'Реплики разобраны. Нажмите на название сцены в плане для замены.':'Сначала введите сценарий.'
 };
 ['Сюжеты',...groups,'Переходы','Фоны'].forEach((name,i)=>{
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>showGroup(i-1);el('msTabs').append(b)
 });
 el('msCount').textContent=tiles.length+' сцен · '+stories.length+' сюжетов · '+Object.keys(stages).length+' фонов · '+Object.keys(bridges).length+' переходов';
 el('brand').placeholder='Название VPN';el('analyze').textContent='Подобрать сцены'
}
// The unvoiced Motion preview is rendered off the wall clock too. A single
// AVC track with fixed-duration samples; older browsers keep MediaRecorder.
const avc={codec:'avc1.42001f',avc:{format:'avc'},width:720,height:1280,framerate:30,bitrate:7200000,latencyMode:'quality'};
async function supportsMP4(){
 if(!globalThis.VideoEncoder)return false;
 try{return (await VideoEncoder.isConfigSupported(avc)).supported}catch{return false}
}
function mp4File(frames,keys,config){
 const bytes=(...arr)=>new Uint8Array(arr),empty=n=>new Uint8Array(n),ascii=t=>new TextEncoder().encode(t);
 const ints=(...numbers)=>{
  const data=empty(numbers.length*4),view=new DataView(data.buffer);
  numbers.forEach((v,i)=>view.setUint32(4*i,v));return data;
 };
 const word=n=>bytes(n>>8,n);
 const box=(name,...parts)=>{
  const size=8+parts.reduce((s,p)=>s+p.length,0),b=empty(size);b.set(ints(size));b.set(ascii(name),4);
  let i=8;for(const p of parts){b.set(p,i);i+=p.length}return b;
 };
 const full=(id,flags,...parts)=>box(id,ints(flags),...parts);
 const identity=ints(65536,0,0,0,65536,0,0,0,1073741824);
 const n=frames.length,w=avc.width,h=avc.height,scale=30000,duration=1000*n;
 const ftyp=box('ftyp',ascii('isom'),ints(512),ascii('isomiso2avc1mp41'));
 const mvhd=full('mvhd',0,ints(0,0,scale,duration,65536),word(256),empty(10),identity,empty(24),ints(2));
 const tkhd=full('tkhd',7,ints(0,0,1,0,duration),empty(16),identity,ints(w*65536,h*65536));
 const mdhd=full('mdhd',0,ints(0,0,scale,duration),word(0x55c4),word(0));
 const hdlr=full('hdlr',0,ints(0),ascii('vide'),empty(12),ascii('ClipsVi'),bytes(0));
 const dinf=box('dinf',full('dref',0,ints(1),full('url ',1)));
 const vmhd=full('vmhd',1,empty(8));
 const entry=box('avc1',empty(6),word(1),empty(16),word(w),word(h),ints(0x480000,0x480000,0),word(1),empty(32),word(24),word(65535),box('avcC',config));
 const stsd=full('stsd',0,ints(1),entry),stts=full('stts',0,ints(1,n,1000)),stss=full('stss',0,ints(keys.length,...keys));
 const stsc=full('stsc',0,ints(1,1,n,1)),stsz=full('stsz',0,ints(0,n),ints(...frames.map(f=>f.length)));
 const moov=offset=>{
  const stbl=box('stbl',stsd,stts,stss,stsc,stsz,full('stco',0,ints(1,offset)));
  return box('moov',mvhd,box('trak',tkhd,box('mdia',mdhd,hdlr,box('minf',vmhd,dinf,stbl))))
 };
 const header=moov(ftyp.length+moov(0).length+8);
 const size=8+frames.reduce((n,f)=>n+f.length,0);
 if(size>=2**32)throw Error('Размер файла превысил 4 ГБ.');
 return new Blob([ftyp,header,ints(size),ascii('mdat'),...frames],{type:'video/mp4'})
}
async function renderMP4({duration,canvas,paint,signal}){
 const count=Math.ceil(duration*30-1e-6),frames=[],keys=[];
 let config,error;
 const encoder=new VideoEncoder({error:e=>{error=e},output(chunk,meta){
  const desc=meta?.decoderConfig?.description;
  if(desc)config=new Uint8Array(desc);
  const bytes=new Uint8Array(chunk.byteLength);chunk.copyTo(bytes);
  if(chunk.type==='key')keys.push(frames.length+1);
  frames.push(bytes)
 }});
 try{
  encoder.configure(avc);
  for(let i=0;i<count;i++){
   signal.throwIfAborted();if(error)throw error;
   paint(i/30,i,count);
   const timestamp=Math.round(i*1e6/30),frame=new VideoFrame(canvas,{timestamp,duration:Math.round((i+1)*1e6/30)-timestamp});
   try{encoder.encode(frame,{keyFrame:i%60===0})}finally{frame.close()}
   if(encoder.encodeQueueSize>8)await encoder.flush();
   if(i%4===0)await new Promise(r=>setTimeout(r,0));
  }
  await encoder.flush();signal.throwIfAborted();
  if(error)throw error;
  if(!config||frames.length!==count||keys[0]!==1)throw Error('Не удалось сохранить все кадры MP4.');
  return mp4File(frames,keys,config)
 }finally{if(encoder.state!=='closed')encoder.close()}
}

return {get active(){return active},renderMP4,supportsMP4,mount,plan,timing,board,render,indicate,request,reset,shuffle};
})();
