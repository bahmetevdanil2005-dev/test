/* Экраны Happ, YouTube и ошибок связи. Телефон рисуется в поле 428×918, ноутбук в 800×500. */
const clamp=v=>Math.max(0,Math.min(1,v)),eo=v=>1-(1-clamp(v))**3;
const rr=(x,a,b,w,h,r,f)=>{if(w<=0||h<=0)return;x.beginPath();x.roundRect(a,b,w,h,r);x.fillStyle=f;x.fill()};
const dot=(x,a,b,r,f)=>{if(r<=0)return;x.beginPath();x.arc(a,b,r,0,7);x.fillStyle=f;x.fill()};
const line=(x,a,b,p,w,f)=>{x.strokeStyle=f;x.lineWidth=w;x.lineCap='round';x.beginPath();x.moveTo(...a);x.lineTo(a[0]+(b[0]-a[0])*p,a[1]+(b[1]-a[1])*p);x.stroke()};
const ui=(x,t,a,b,size,color,weight=500,align='left',max=400)=>{x.font=weight+' '+size+'px system-ui,sans-serif';x.fillStyle=color;x.textAlign=align;x.textBaseline='middle';x.fillText(t,a,b,max)};
const wrap=(x,t,size,w)=>{x.font='500 '+size+'px system-ui,sans-serif';const out=[''];for(const word of t.split(' ')){const n=out.at(-1)?out.at(-1)+' '+word:word;x.measureText(n).width>w&&out.at(-1)?out.push(word):out[out.length-1]=n}return out};
const typed=(t,from,e,d)=>t.slice(0,Math.ceil(t.length*clamp((e-from)/d)));
const tap=(x,a,b,q)=>{if(q<=0||q>=1)return;x.save();x.globalAlpha=1-q;dot(x,a,b,18+q*46,'#8884');dot(x,a,b,18,'#fffc');x.restore()};
const button=(x,a,b,w,h,fill,label,color='#fff',size=18)=>{rr(x,a,b,w,h,h/2,fill);ui(x,label,a+w/2,b+h/2,size,color,700,'center',w-16)};
/* ---------- Экраны по образцу: Happ, YouTube и ошибки связи ---------- */
const flag=(x,id,px,py,r=15)=>{const F={at:['#d52b1e','#fff','#d52b1e'],fr:['#0055a4','#fff','#ef4135',1],nl:['#ae1c28','#fff','#21468b'],de:['#111','#d00','#fc0'],pl:['#fff','#fff','#dc143c']};
 x.save();x.beginPath();x.arc(px,py,r,0,7);x.clip();
 if(F[id]){const [a,b,c,v]=F[id];[a,b,c].forEach((col_,i)=>v?rr(x,px-r+i*r*2/3,py-r,r*2/3+1,r*2,0,col_):rr(x,px-r,py-r+i*r*2/3,r*2,r*2/3+1,0,col_))}
 else{const se=id==='se';rr(x,px-r,py-r,r*2,r*2,0,se?'#006aa7':'#fff');rr(x,px-r*.45,py-r,r*.4,r*2,0,se?'#fecc00':'#003580');rr(x,px-r,py-r*.2,r*2,r*.4,0,se?'#fecc00':'#003580')}
 x.restore()};
const servers=[['at','Австрия'],['fr','Франция'],['se','Швеция'],['fi','Финляндия'],['nl','Нидерланды'],['de','Германия'],['pl','Польша']];
const clockText=t=>'0:27:'+String(14+Math.floor(t)%45).padStart(2,'0');
const ring=(x,cx,cy,r,color,start=0,len=6.283,width=2)=>{x.strokeStyle=color;x.lineWidth=width;x.beginPath();x.arc(cx,cy,r,start,start+len);x.stroke()};
const power=(x,cx,cy,r,color)=>{x.lineCap='round';ring(x,cx,cy,r,color,-1.1,5.35,r*.24);line(x,[cx,cy-r*1.25],[cx,cy-r*.25],1,r*.24,color)};
const happ=(x,w,h,t,mode)=>{
 const desk=w>600,done=t>2.4,wait=t>.9&&!done,ok=mode==='ok',good=ok&&(done||t<=.9),bad=!ok&&done,accent=bad?'#ff4d61':'#7b70f5';
 const label=good?'ПОДКЛЮЧЁН':wait?'ПОДКЛЮЧЕНИЕ…':bad?'НЕТ СОЕДИНЕНИЯ':'ОТКЛЮЧЁН';
 const orb=(cx,cy,r,face_,ink)=>{ring(x,cx,cy,r*1.45,desk?'#33334a':'#d5d5dc');ring(x,cx,cy,r*1.2,bad?'#ff4d6166':desk?'#3a3f55':'#e2e2e8',0,6.283,r*.16);
  if(wait)ring(x,cx,cy,r*1.2,accent,t*6,1.7,5);dot(x,cx,cy,r,face_);power(x,cx,cy-r*.28,r*.16,accent);ui(x,label,cx,cy+r*.2,desk?12:18,ink,700,'center',r*1.8);if(good)ui(x,clockText(t),cx,cy+r*.48,desk?13:20,desk?'#eee':'#111',600,'center')};
 if(!desk){
  rr(x,0,0,w,h,0,'#eeeef1');ui(x,'⚙',40,96,36,'#111',500,'center');ui(x,'+',w-40,96,44,'#111',300,'center');
  orb(w/2,240,88,'#fafafa',bad?accent:'#8a80e8');tap(x,w/2,240,(t-.7)/.5);
  ui(x,'Проверить текущее соединение',24,400,16,'#555');ui(x,'Скрыть все',w-24,400,16,'#555',500,'right');
  rr(x,18,420,w-36,h-420,18,'#fff');ui(x,'⌄  🦖 Dino | @dino_vpnbot',32,448,21,'#111',800,'left',270);ui(x,'↻  ◔  •••',w-32,448,20,'#667',600,'right');ui(x,'Автообновление — 1 ч.',58,474,13,'#999');
  rr(x,18,490,w-36,38,0,'#eef0ff');rr(x,78,498,140,22,11,'#fff');ui(x,'38 GB/∞',148,510,13,'#222',700,'center');ui(x,'Истекает: 28.01.2027',232,510,12,'#222',600,'left',140);ui(x,'➤',w-36,510,18,'#2a9bd8',700,'center');
  ['📱 LTE обходы не гарантированы 👇','📺 — YouTube без рекламы','🛟 — запасные локации','🤖 Поддержка @dino_vpnbot'].forEach((v,i)=>ui(x,v,w/2,542+i*18,12,'#222',600,'center',380));
  servers.forEach(([id,name],i)=>{const y=614+i*62;if(y>h-30)return;const sel=id==='fi';rr(x,18,y,w-36,61,0,sel?(bad?'#ffecee':'#eef0ff'):'#fafafa');if(sel)rr(x,18,y,4,61,2,accent);flag(x,id,50,y+31);ui(x,name,82,y+21,19,'#111',700);ui(x,'VLESS | TCP | Reality | JSON',82,y+45,14,'#888');if(bad)ui(x,'n/a',w-36,y+31,16,'#ff4d61',700,'right')});
 }else{
  rr(x,0,0,w,h,0,'#1b1b1d');ui(x,'H  Happ 4.8.17',10,11,11,'#ddd');ui(x,'—   ▢   ✕',w-14,11,12,'#bbb',500,'right');
  ['→','⊞','◎','⚙','⌁','▣'].forEach((v,i)=>{if(i===2){rr(x,4,100,30,30,6,'#000');rr(x,2,108,3,14,1,'#7b70f5')}ui(x,v,19,45+i*35,17,'#ddd',500,'center')});
  ui(x,'Серверы',46,48,20,'#fff',700);rr(x,46,66,340,28,4,'#222226');ui(x,'Введите текст для поиска',56,81,12,'#999');ui(x,'⌕',374,80,17,'#ccc',500,'center');
  rr(x,46,104,366,80,6,'#33333d');ui(x,'🦖 Dino | @dino_vpnbot',60,120,14,'#fff',700);ui(x,'38GB / ∞   ·   Истекает: 28.01.2027',60,142,11,'#ccc');ui(x,'📺 — YouTube без рекламы · 🛟 — запасные',229,168,11,'#ccc',500,'center');
  servers.forEach(([id,name],i)=>{const y=186+i*45,sel=id==='fi';rr(x,46,y,366,44,0,sel?'#474749':'#28282a');if(sel)rr(x,46,y,3,44,1,accent);flag(x,id,66,y+22,10);ui(x,name,84,y+15,13,'#fff',600);ui(x,'VLESS / TCP / REALITY / JSON',84,y+33,9,'#aaa');if(bad)ui(x,'n/a',400,y+22,12,'#ff4d61',700,'right')});
  rr(x,430,26,w-430,h-26,0,'#202026');rr(x,w-100,40,88,26,4,'#444448');ui(x,'TUN · Xray  ⌄',w-56,54,11,'#eee',600,'center');
  orb(615,160,62,'#262a3d','#bbb');tap(x,615,160,(t-.7)/.5);flag(x,'fi',615,378,18);ui(x,'Финляндия',615,412,14,'#fff',500,'center');rr(x,518,434,194,32,5,'#7b70f5');ui(x,bad?'Повторить':'Тест пинга',615,451,13,'#fff',600,'center');
  if(bad){rr(x,470,250,290,70,10,'#3a2229');ui(x,'⚠ Не удалось подключиться',615,274,15,'#ff8a96',700,'center');ui(x,'Сервер не отвечает (timeout)',615,300,12,'#ddd',500,'center')}
 }
};
const spinner=(x,cx,cy,r,t,color='#fff')=>{x.lineCap='round';ring(x,cx,cy,r,color,t*7,4.2,r*.16)};
// Каждый ролик получает свою иллюстрацию и тип композиции.
const thumb=(x,px,py,w,h,i,title)=>{
 const n=i%6,palettes=[['#132e45','#e4a95c'],['#211842','#795cd9'],['#244750','#ec9b4c'],['#1b4e58','#b4d6c6'],['#3a253c','#ec936d'],['#142f45','#59bad7']];
 const [top,bottom]=palettes[n],g=x.createLinearGradient(0,py,0,py+h);g.addColorStop(0,top);g.addColorStop(1,bottom);
 x.save();x.beginPath();x.roundRect(px,py,w,h,8);x.clip();x.fillStyle=g;x.fillRect(px,py,w,h);
 const X=v=>px+w*v,Y=v=>py+h*v,poly=(points,color)=>{x.fillStyle=color;x.beginPath();points.forEach(([a,b],j)=>j?x.lineTo(X(a),Y(b)):x.moveTo(X(a),Y(b)));x.closePath();x.fill()};
 const circ=(a,b,r,color)=>dot(x,X(a),Y(b),h*r,color);
 if(n===0){
  // Город на закате.
  circ(.76,.27,.15,'#ffd88e');poly([[0,.72],[.17,.49],[.26,.55],[.38,.29],[.51,.60],[.65,.43],[.78,.57],[1,.37],[1,1],[0,1]],'#102434');
  for(let k=0;k<8;k++){let a=.05+k*.13,hh=.22+(k%3)*.10;x.fillStyle=k%2?'#203c48':'#182f3a';x.fillRect(X(a),Y(.93-hh),w*.08,h*hh);for(let j=0;j<3;j++){x.fillStyle='#ffcf79';x.fillRect(X(a+.02),Y(.95-hh+j*.06),w*.012,h*.018)}}
 }else if(n===1){
  // Технология и схема.
  x.save();x.strokeStyle='#98aaff55';x.lineWidth=Math.max(1,w*.008);for(let k=0;k<6;k++){x.beginPath();x.moveTo(X(.1),Y(.18+k*.12));x.lineTo(X(.92),Y(.18+k*.12));x.stroke()}x.restore();
  rr(x,X(.52),Y(.18),w*.33,h*.55,Math.max(3,h*.04),'#121529');rr(x,X(.55),Y(.22),w*.27,h*.46,3,'#5544a2');
  for(let j=0;j<3;j++)for(let k=0;k<3;k++)circ(.59+k*.09,.3+j*.14,.027,'#b4a1f3');
  x.strokeStyle='#a5e8ff';x.lineWidth=Math.max(1,h*.025);x.beginPath();x.moveTo(X(.12),Y(.68));x.lineTo(X(.27),Y(.48));x.lineTo(X(.38),Y(.57));x.lineTo(X(.5),Y(.31));x.stroke();
 }else if(n===2){
  // Завод и линия производства.
  poly([[0,.75],[.08,.75],[.08,.38],[.20,.38],[.20,.23],[.28,.23],[.28,.67],[.42,.51],[.52,.62],[.64,.49],[.74,.61],[.90,.47],[.96,.52],[.96,1],[0,1]],'#162a2c');
  for(let k=0;k<6;k++){x.fillStyle='#f9c477';x.fillRect(X(.38+k*.085),Y(.70),w*.05,h*.075)}
  circ(.74,.22,.11,'#ffd18d');
 }else if(n===3){
  // Горы, лес и река.
  circ(.77,.22,.10,'#fff2c7');poly([[0,.72],[.23,.25],[.38,.57],[.58,.16],[.88,.67],[1,.52],[1,1],[0,1]],'#b2c8c0');
  poly([[0,.8],[.27,.48],[.45,.75],[.65,.44],[1,.76],[1,1],[0,1]],'#28616a');
  poly([[.46,1],[.66,.68],[.76,.66],[.63,1]],'#9cc9ce');
 }else if(n===4){
  // Рабочее место создателя.
  rr(x,X(.10),Y(.13),w*.8,h*.68,Math.max(2,h*.05),'#1c1b29');rr(x,X(.14),Y(.18),w*.72,h*.54,3,'#4e6178');
  rr(x,X(.18),Y(.23),w*.27,h*.22,3,'#e1a56f');circ(.315,.30,.055,'#594252');poly([[.23,.45],[.25,.36],[.38,.36],[.42,.45]],'#414c69');
  for(let k=0;k<3;k++)rr(x,X(.50),Y(.25+k*.09),w*(.27-k*.05),h*.025,2,'#ced4d8');
  rr(x,X(.18),Y(.54),w*.60,h*.07,3,'#283548');rr(x,X(.18),Y(.54),w*.39,h*.07,3,'#df8b77');
 }else{
  // Космос и орбиты.
  for(let k=0;k<25;k++)circ((k*47%97)/100,(k*31%79)/100,.006+(k%3)*.002,'#d7f4ff');
  circ(.67,.45,.30,'#317f9d');circ(.62,.38,.20,'#55bed2');
  x.save();x.translate(X(.67),Y(.45));x.rotate(-.28);x.strokeStyle='#c9f4f2aa';x.lineWidth=Math.max(1,h*.025);x.beginPath();x.ellipse(0,0,w*.31,h*.15,0,0,Math.PI*2);x.stroke();x.restore();
 }
 const shade=x.createLinearGradient(0,Y(.35),0,Y(1));shade.addColorStop(0,'#0000');shade.addColorStop(1,'#000b');x.fillStyle=shade;x.fillRect(px,py,w,h);
 if(w>250)ui(x,title,X(.06),Y(.77),h*.105,'#fff',800,'left',w*.80);
 rr(x,px+w-38,py+h-19,32,14,3,'#000d');ui(x,(8+i*7)+':0'+i,px+w-22,py+h-12,9,'#fff',600,'center');x.restore();
};
const videos=['ИТОГИ ГОДА','КАК ЭТО РАБОТАЕТ','НА ЗАВОД БЕЗ ОПЫТА','ГОРЫ И РЕКИ','ПЕРВЫЙ ПРОЕКТ','НОВЫЕ ТЕХНОЛОГИИ'];
const noNet=(x,px,py,w,h,t)=>{rr(x,px,py,w,h,8,'#000d');if(t<2.2)spinner(x,px+w/2,py+h/2,26,t);else{ui(x,'⚠',px+w/2,py+h/2-48,34,'#fff',500,'center');ui(x,'Нет подключения к интернету',px+w/2,py+h/2-6,17,'#fff',700,'center',w-30);button(x,px+w/2-65,py+h/2+20,130,34,'#fff','Повторить','#111',14)}};
const tube=(x,w,h,t,fail)=>{
 rr(x,0,0,w,h,0,'#0f0f0f');
 if(w>600){
  rr(x,0,0,w,22,0,'#1b2433');rr(x,40,3,110,19,6,'#35435c');ui(x,'▶ YouTube',50,13,10,'#fff');rr(x,0,22,w,22,0,'#35435c');rr(x,90,24,w-180,18,9,'#1b2433');ui(x,'youtube.com',104,33,10,'#ddd');ui(x,'‹  ›  ↻',14,33,14,'#bbb');
  ui(x,'YouTube',40,62,17,'#fff',800);ui(x,'☰',18,62,15,'#fff',500,'center');rr(x,250,50,270,25,12,'#222');ui(x,'Поиск',264,63,11,'#999');ui(x,'⌕',502,62,16,'#fff',500,'center');rr(x,w-130,50,70,25,12,'#272727');ui(x,'+ Создать',w-95,63,11,'#fff',700,'center');dot(x,w-26,62,11,'#6a3ab2');
  ['⌂  Главная','⟐  Shorts','◉  Вы','↺  История','≡  Плейлисты','◷  Смотреть позже','▤  Подписки'].forEach((v,i)=>{if(!i)rr(x,8,84,96,24,8,'#272727');ui(x,v,16,96+i*28,11,'#fff',i?500:700,'left',90)});
  ['Все','Подкасты','Видеоигры','Туризм','Ремесла','Новое для вас'].forEach((v,i)=>button(x,116+i*90,84,84,22,i?'#272727':'#fff',v,i?'#fff':'#111',10));
  videos.forEach((v,i)=>{const px=116+i%3*226,py=116+Math.floor(i/3)*176;if(fail&&t>.6){rr(x,px,py,214,118,8,'#272727');rr(x,px+30,py+128,170,10,4,'#272727')}else{x.globalAlpha=eo((t-i*.12)/.4);thumb(x,px,py,214,118,i,v);dot(x,px+11,py+136,10,`hsl(${i*80},55%,50%)`);ui(x,'Разбор: '+v.toLocaleLowerCase('ru-RU'),px+28,py+132,11,'#fff',700,'left',182);ui(x,'Канал · 115 тыс. · 2 дн. назад',px+28,py+148,9,'#aaa');x.globalAlpha=1}});
  if(fail&&t>.9)noNet(x,250,150,380,200,t-.6);
  rr(x,0,h-26,w,26,0,'#1d2430');['⊞','⌕','✈','▣','◉'].forEach((v,i)=>ui(x,v,w/2-60+i*30,h-13,14,'#7cc4ff',700,'center'));ui(x,'РУС  11:46',w-12,h-13,10,'#fff',500,'right');
 }else{
  rr(x,0,56,w,244,0,'#000');if(fail&&t>.8)noNet(x,0,56,w,244,t-.8);else{ui(x,'2027',w/2,180,90,'#ffffff99',900,'center');rr(x,0,296,w,3,1,'#555');rr(x,0,296,w*Math.min(1,.1+t*.08),3,1,'#f00')}
  ui(x,'2027 будет особенным. Почему?',18,332,22,'#fff',800,'left',392);ui(x,'116 тыс. просмотров  1,6 тыс. отметок  ещё',18,362,14,'#aaa');dot(x,38,408,21,'#47627a');rr(x,70,390,78,36,18,'#272727');ui(x,'♢ ⌄',109,408,18,'#fff',600,'center');ui(x,'👍    👎    ↪    •••',w-18,408,19,'#fff',500,'right');
  x.save();x.beginPath();x.rect(0,444,w,h-444);x.clip();
  x.translate(0,-eo((t-2.8)/1.1)*285);
  rr(x,14,444,w-28,108,14,'#222');ui(x,'Комментарии 335',30,470,17,'#fff',800);dot(x,44,518,16,'#b9a8e8');ui(x,'Спасибо за позитивный разбор!',70,508,14,'#eee');ui(x,'Очень жду продолжение…',70,530,14,'#eee');
  [1,3,5].forEach((item,i)=>{const y=574+i*330;thumb(x,0,y,w,230,item,videos[item]);dot(x,34,y+259,17,['#c9861f','#388a8c','#845bc2'][i]);ui(x,['Как это работает','Горы и реки','Новые технологии'][i],62,y+250,17,'#fff',700,'left',340);ui(x,'Канал · просмотр видео',62,y+276,13,'#aaa')});
  x.restore();
 }
};
const browserError=(x,w,h,t,title,code,hint)=>{
 const desk=w>600,m=desk?110:32,top=desk?60:150;rr(x,0,0,w,h,0,'#fff');rr(x,0,desk?0:52,w,44,0,'#eceef1');rr(x,60,desk?8:60,w-120,28,14,'#fff');ui(x,'example-site.ru',76,desk?22:74,14,'#333');ui(x,'↻',w-36,desk?23:75,20,'#555',600,'center');
 if(t<1.4){rr(x,0,desk?44:96,w*(t/1.7),4,2,'#1a73e8');spinner(x,w/2,h/2,26,t,'#1a73e8');return}
 rr(x,m,top+20,44,56,5,'#9aa0a6');ui(x,':(',m+22,top+50,22,'#fff',800,'center');ui(x,title,m,top+120,desk?28:24,'#202124',700,'left',w-m*2);
 wrap(x,hint,17,w-m*2).forEach((r,i)=>ui(x,r,m,top+166+i*26,17,'#5f6368'));ui(x,code,m,top+250,13,'#80868b');button(x,m,top+280,160,42,'#1a73e8','Перезагрузить','#fff',15)};
const stuck=(x,w,h,t)=>{rr(x,0,0,w,h,0,'#eef2f5');rr(x,0,0,w,130,0,'#fff');spinner(x,38,88,11,t,'#2a9bd8');ui(x,'Ожидание сети…',62,88,22,'#111',800);
 rr(x,90,h-330,w-110,64,18,'#d9fdd3');ui(x,'Отправляю вам макет',110,h-298,19,'#111');if(t<3){ring(x,w-42,h-285,7,'#888');line(x,[w-42,h-285],[w-42,h-291],1,2,'#888')}else{const s=Math.sin(t*40)*5*Math.max(0,3.5-t);dot(x,62+s,h-298,17,'#ff3b30');ui(x,'!',62+s,h-297,21,'#fff',900,'center');ui(x,'Не отправлено. Нет соединения',w-20,h-246,15,'#d92d20',700,'right')}
 rr(x,16,h-100,w-32,58,29,'#fff');ui(x,'Сообщение',40,h-71,18,'#999')};
const wifi=(x,w,h,t)=>{rr(x,0,0,w,h,0,'#f2f2f7');ui(x,'Wi-Fi',24,110,38,'#111',800);rr(x,18,160,w-36,90,18,'#fff');ui(x,'Домашняя сеть',40,190,21,'#111',600);const bad=t>1.6;
 ui(x,bad?'Без доступа к интернету':'Подключение…',40,222,16,bad?'#ff9500':'#888',600);if(bad){ui(x,'⚠',w-48,205,30,'#ff9500',600,'center')}else spinner(x,w-48,205,13,t,'#888');
 ['Сеть соседей','Кафе на углу','Гостевая'].forEach((v,i)=>{rr(x,18,280+i*66,w-36,64,14,'#fff');ui(x,v,40,312+i*66,19,'#111');ui(x,'🔒',w-46,312+i*66,16,'#888',500,'center')})};
const scr={
 offline:['Нет подключения',(x,w,h,t)=>{
  rr(x,0,0,w,h,0,'#f8f8f8');
  const mobile=w<600,scale=mobile?1.35:1.55,top=mobile?h*.29:h*.17,left=mobile?30:88;
  // Пиксельный силуэт по образцу страницы об отсутствии сети.
  const pixels=[
   '            1111111',
   '           111011111',
   '           111111111',
   '           11111111 ',
   '           111111   ',
   '1         11111     ',
   '11       11111111   ',
   '111     1111111 11  ',
   '1111   11111111     ',
   ' 1111111111111      ',
   '  11111111111       ',
   '   111111111        ',
   '    111 111         ',
   '    11   11         ',
   '    111  111        '
  ];
  x.save();x.fillStyle='#565656';pixels.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='1')x.fillRect(Math.round(left+i*scale*2),Math.round(top+j*scale*2),Math.ceil(scale*2),Math.ceil(scale*2))}));x.restore();
  const y=top+76*scale;
  ui(x,'Нет подключения к сети',left,y,mobile?23:28,'#242424',500,'left',w-left*2);
  ui(x,'Попробуйте сделать следующее:',left,y+44,mobile?15:16,'#444',400,'left',w-left*2);
  ['•  Отключите режим полёта.','•  Включите Wi-Fi или передачу','   данных по мобильной сети.','•  Проверьте уровень сигнала','   сети.'].forEach((v,i)=>ui(x,v,left+10,y+72+i*25,mobile?15:16,'#3f3f3f',400,'left',w-left*2-10));
  ui(x,'ERR_INTERNET_DISCONNECTED',left,y+220,mobile?11:13,'#6a6a6a',400,'left',w-left*2);
 }],
 term:['Терминал: смена сервера',(x,w,h,t)=>{rr(x,0,0,w,h,0,'#0b0e14');['#ff5f57','#febc2e','#28c840'].forEach((v,i)=>dot(x,28+i*24,62,7,v));ui(x,'терминал — демонстрация',w/2,96,14,'#6b7280',500,'center');
  [['$ vpn connect server-1','#e5e7eb'],['✗ timeout: сервер не отвечает','#ff6b6b'],['$ vpn list','#e5e7eb'],['  server-2  48 ms','#9ca3af'],['$ vpn connect server-2','#e5e7eb'],['✓ подключено','#4ade80']].forEach(([v,color],i)=>{x.font='600 19px monospace';x.fillStyle=color;x.textAlign='left';x.fillText(typed(v,.3+i*.65,t,.45),24,140+i*40,w-40)})}]
};
const browser=(title,code,hint)=>(x,w,h,t)=>browserError(x,w,h,t,title,code,hint);
export const screens={
 x_happok:(x,w,h,t)=>happ(x,w,h,t,'ok'),
 x_happfail:(x,w,h,t)=>happ(x,w,h,t,'fail'),
 x_youtube:(x,w,h,t)=>tube(x,w,h,t,false),
 x_youtubefail:(x,w,h,t)=>tube(x,w,h,t,true),
 x_offline:scr.offline[1],
 x_terminal:scr.term[1],
 x_timeout:browser('Не удаётся получить доступ к сайту','ERR_CONNECTION_TIMED_OUT','Сервер слишком долго не отвечает. Проверьте подключение.'),
 x_dns:browser('Сайт не найден','DNS_PROBE_FINISHED_NXDOMAIN','Не удалось найти IP-адрес сервера.'),
 x_502:browser('502 Bad Gateway','HTTP ERROR 502','Сервер временно недоступен. Попробуйте позже.'),
 x_stuck:stuck,
 x_wifi:wifi
};
const dark=['x_happok','x_happfail','x_youtube','x_youtubefail','x_terminal'];
export function paintExtra(c,w,h,kind,t,phone){
 const base=phone?428:800,k=w/base,H=h/k;c.scale(k,k);screens[kind](c,base,H,t);
 if(phone){const ink=kind.startsWith('x_youtube')||kind==='x_terminal'?'#fff':'#111';ui(c,'11:53',54,30,17,ink,700,'center');rr(c,base-64,23,30,14,4,ink);rr(c,base/2-62,12,124,36,18,'#000')}
}
