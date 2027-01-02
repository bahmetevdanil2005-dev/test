import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { RoundedBoxGeometry } from 'https://unpkg.com/three@0.160.0/examples/jsm/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'https://unpkg.com/three@0.160.0/examples/jsm/environments/RoomEnvironment.js';
import { screens, paintExtra } from './screens.js?v=20270103-thumbnails';
function paintScreen(c,canvas,kind,content,t,phone){
const w=canvas.width,h=canvas.height;
c.clearRect(0,0,w,h);c.save();c.beginPath();c.roundRect(0,0,w,h,phone?106:68);c.clip();c.fillStyle='#080d17';c.fillRect(0,0,w,h);
if(kind==='off'){c.restore();return}
if(screens[kind]){paintExtra(c,w,h,kind,t,phone);c.restore();return}
const unit=w/760;c.scale(unit,unit);const W=760,H=h/unit,blue='#2481cc',green='#60d88b';
const rr=(x,y,w,h,r,f)=>{if(w<=0||h<=0)return;c.fillStyle=f;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
const tx=(s,x,y,size,color='#f5f8ff',weight=500,max=650)=>{c.font=weight+' '+size+'px system-ui';c.fillStyle=color;c.textAlign='left';c.textBaseline='middle';c.fillText(String(s),x,y,max)};
const ln=(x,y,w,h=7,color='#42516a')=>rr(x,y,w,h,h/2,color);
const circle=(x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()};
const title=phone?174:74;
if(phone){rr(0,0,W,150,0,'#1b2e45');tx('9:41',43,56,28,'#fff',700);tx('●  ▰',647,56,24);rr(265,18,230,65,33,'#030507')}
else{rr(0,0,W,75,0,'#212b3c');['#ff6a5d','#f4bd4f','#55cb70'].forEach((v,i)=>circle(38+i*28,38,9,v));rr(171,16,430,43,17,'#121b2a');tx(kind==='browser'?'Поиск в интернете':'Рабочее пространство',190,37,19,'#9bacc3')}
const cursor=(x,y)=>{c.save();c.translate(x,y);c.shadowColor='#0009';c.shadowBlur=6;c.beginPath();c.moveTo(0,0);c.lineTo(0,40);c.lineTo(11,29);c.lineTo(19,46);c.lineTo(26,42);c.lineTo(18,25);c.lineTo(35,25);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle='#101722';c.lineWidth=2;c.stroke();c.restore()};
const telegramIcon=(x,y)=>{circle(x,y,28,blue);c.fillStyle='#fff';c.beginPath();c.moveTo(x-17,y);c.lineTo(x+17,y-14);c.lineTo(x+10,y+17);c.lineTo(x-1,y+7);c.lineTo(x-7,y+13);c.lineTo(x-7,y+3);c.closePath();c.fill()};
const sample=content||'';
const typed=(v,start=.5,speed=16)=>v.slice(0,Math.max(0,Math.floor((t-start)*speed)));
const footer=H-(phone?170:105);
if(!phone&&(kind==='browser'||kind==='desktop'||kind==='typing')){
 rr(0,0,W,H,0,'#f8f9fa');rr(0,0,W,74,0,'#dee3e9');['#ff6258','#ffbd40','#31c858'].forEach((v,i)=>circle(35+i*28,36,9,v));
 rr(132,14,500,44,22,'#fff');tx(kind==='browser'?'⌕  Поиск в интернете':kind==='desktop'?'✦  Ассистент':'▤  Документ',153,36,20,'#66737f');
 const input=sample||'Найди нужную информацию';
 if(kind==='browser'){
  tx('Поиск',309,149,35,'#4084d6',700);rr(105,183,550,64,32,'#fff');c.strokeStyle='#d9dfe6';c.lineWidth=2;c.stroke();
  tx('⌕',126,214,29,'#7c8998');tx(typed(input,.4,20),166,214,22,'#263341',500,420);
  if(t>1.5){for(let i=0;i<2;i++){let y=291+i*85;tx(['Страница','Найденный материал'][i],120,y,21,'#2b65b0',650);ln(120,y+20,380-i*40,6,'#bbc7d1');ln(120,y+34,310+i*50,5,'#d0d8df')}}
  cursor(600,214);
 }else if(kind==='desktop'){
  rr(0,74,155,H-74,0,'#edf0f3');tx('✦  Новый чат',20,112,19,'#303a43',650);for(let i=0;i<3;i++)ln(23,160+i*40,88+i*12,6,'#b7c3ca');
  tx('Чем я могу помочь?',221,165,32,'#20272d',650);rr(193,H-125,500,74,24,'#fff');c.strokeStyle='#dce2e5';c.lineWidth=2;c.stroke();tx(typed(input,.4,20),213,H-88,20,'#283139',500,410);circle(658,H-89,23,'#242b32');tx('↑',651,H-89,25,'#fff');if(t>3){tx('✦',208,255,25,'#16a784',700);ln(252,252,Math.min(350,(t-3)*300),7,'#aab6bd')}
 }else{
  rr(110,95,540,H-115,10,'#fff');tx('Документ',140,132,22,'#303942',700);for(let i=0;i<5;i++)ln(145,178+i*34,Math.min(410,110+i*45)*Math.min(1,Math.max(0,(t-i*.2)*2)),6,'#b7c3cc');if(sample)tx(typed(sample,.4,18),145,H-65,20,'#283139');
 }
 c.restore();return;
}
// Изображения, имена и сообщения в интерфейсах ниже демонстрационные.
if(['tglist','chat','reply'].includes(kind)&&phone){
 rr(0,0,W,H,0,'#fff');tx('9:41',43,56,28,'#10151b',700);tx('●  ▰',647,56,24,'#10151b');rr(265,18,230,65,33,'#030507');
 const open=kind==='tglist'?0:Math.min(1,Math.max(0,(t-1.25)/.55)), slide=(1-open)*W;
 c.save();c.translate(-open*W,0);
 tx('Telegram',45,168,43,'#3095c8',700);tx('⌕    ⋮',622,168,47,'#1b2025');
 rr(17,223,726,75,38,'#f3f5f6');rr(28,231,124,59,30,'#d7effc');tx('Все',50,262,23,'#2087b7',650);tx('Личные     Чаты     Каналы     Боты',180,262,22,'#616970',600);
 const entries=[['А','Анна','Сегодня-завтра'],['К','Команда','Новое сообщение'],['М','Михаил','Спасибо!'],['Д','Дизайн','Отправил материалы'],['С','София','До встречи'],['И','Идеи','Новая публикация'],['П','Проект','Файл загружен']];
 const colours=['#4795c5','#a775b6','#5ebbb7','#e8a96f','#8b9ac4','#69a8ce','#bc8b92'];
 c.save();c.beginPath();c.rect(0,310,760,H-450);c.clip();c.translate(0,-Math.min(90,Math.max(0,t-.2)*28));
 entries.forEach((v,i)=>{let y=370+i*155;circle(75,y,52,colours[i]);tx(v[0],59,y,37,'#fff',700);tx(v[1],150,y-18,29,'#171c21',650);tx(v[2],150,y+24,24,'#7c858c');tx('пт',680,y-17,19,'#9ba1a5')});c.restore();
 rr(28,H-155,704,115,55,'#f8f9fa');tx('Чаты       Контакты       Настройки       Профиль',70,H-100,21,'#45515b',650);c.restore();
 if(open>0){c.save();c.translate(slide,0);rr(0,135,W,H-135,0,'#e6edf2');rr(0,135,W,125,0,'#fff');tx('‹',36,196,55,'#2795d0');circle(112,196,37,'#65adc8');tx('А',99,197,27,'#fff',700);tx('Анна',170,178,30,'#151c22',700);tx('в сети',170,214,21,'#748493');
 rr(36,330,480,100,24,'#fff');tx('Привет!',62,380,27,'#20272d');
 let sent=sample&&t>3.1;if(sent){rr(190,490,535,102,24,'#d8f6cd');tx(sample,215,536,26,'#1b2527',500,460);tx('✓✓',658,565,18,'#5aa5d2')}
 rr(20,H-163,720,92,46,'#fff');tx('＋',48,H-117,40,'#8e9ba3');tx(sent?'Сообщение':sample?typed(sample,1.8,25):'Сообщение',110,H-117,24,'#61727a',500,480);circle(679,H-117,34,'#349fd5');tx('↑',668,H-119,34,'#fff',700);c.restore()}
 c.restore();return;
}
if((kind==='prompt'||kind==='desktop')&&phone){
 rr(0,0,W,H,0,'#f8f8f8');tx('9:41',43,56,28,'#181b1e',700);tx('●  ▰',647,56,24,'#181b1e');rr(265,18,230,65,33,'#030507');
 circle(67,178,42,'#fff');tx('☰',49,176,32,'#20252a');rr(130,136,260,83,42,'#e6f4ff');tx('✦  Подключить',153,178,25,'#4c94d3',650);circle(690,178,42,'#fff');tx('◉',674,176,30,'#21262a');
 const input=sample||'Объясни идею простыми словами';
 if(t<1.6){tx('▧   Создать изображение',66,H-370,26,'#64696e',650);tx('✎   Напиши или отредактируй',66,H-280,26,'#64696e',650)}
 if(t>=3.1){rr(150,300,560,95,32,'#e9edf0');tx(input,178,348,24,'#202429',500,500);tx('✦',53,472,31,'#151a1e');tx('Вот несколько идей',105,474,26,'#202429',650);let progress=Math.min(1,Math.max(0,(t-3.25)/1.2));for(let i=0;i<3;i++)ln(106,520+i*43,(480-i*90)*progress,7,'#b4bbc1')}
 rr(43,H-175,674,95,48,'#fff');tx('＋',66,H-128,46,'#1d2328');tx(t>=3.1?'Спроси что угодно':typed(input,.4,20),142,H-127,25,'#727a80',500,450);tx('♩',580,H-128,37,'#1d2328');circle(660,H-127,33,'#3568e4');tx(t>=3.1?'◼':'↑',649,H-128,31,'#fff',700);rr(270,H-26,220,8,4,'#adb1b4');
 c.restore();return;
}
if(kind==='video'&&phone){
 // Стилизованный демонстрационный кадр без чужого видео.
 let bg=c.createLinearGradient(0,120,W,H);bg.addColorStop(0,'#6b8a8b');bg.addColorStop(.52,'#d4ad8c');bg.addColorStop(1,'#243444');rr(0,0,W,H,0,bg);
 c.save();c.translate(380+20*Math.sin(t*.6),H*.53);c.rotate(-.08);rr(-195,-285,390,540,180,'#d0baa5');circle(0,-225,155,'#e2cbb7');circle(-60,-245,12,'#273640');circle(60,-245,12,'#273640');rr(-25,-196,50,17,8,'#895f57');c.restore();
 rr(0,100,W,85,0,'#11111155');tx('LIVE',35,145,24,'#fff',700);tx('Подписки     Рекомендации',175,145,27,'#fff',700);tx('⌕',691,145,40);
 const side=['●','♥','●','▣','➤'];side.forEach((v,i)=>{let y=H-720+i*100;circle(682,y,34,i===0?'#4d6c7d':'#ffffff22');tx(v,661,y,35,'#fff',700);if(i>0)tx(['','24,8 тыс.','328','1 204','2 581'][i],620,y+54,18,'#fff',650)});
 rr(25,H-260,460,95,22,'#111a');tx('Видео для вдохновения',44,H-220,24,'#fff',650);
 rr(0,H-122,W,122,0,'#07090d');tx('⌂       ♙          ＋          ▢        ♙',56,H-70,39,'#fff');tx('Главная         Друзья          Входящие       Профиль',35,H-25,17,'#d5d9de');c.restore();return;
}
if(['verify','transfer'].includes(kind)&&phone){
 rr(0,0,W,H,0,'#f4f4f7');tx('9:41',43,56,28,'#16191d',700);tx('●  ▰',647,56,24,'#16191d');rr(265,18,230,65,33,'#030507');
 tx(kind==='verify'?'Подтверждение':'Перевод',48,190,39,'#17191c',700);rr(35,270,690,kind==='verify'?590:690,34,'#fff');
 let stage=Math.min(1,Math.max(0,(t-1.2)/.7));
 if(kind==='verify'){
 circle(380,420,75,stage?'#32bb76':'#eaf0f5');tx(stage?'✓':'⌁',stage?352:359,420,62,stage?'#fff':'#3b7ab5',700);
 tx(stage?'Подтверждено':'Подтвердите действие',180,570,32,'#161d25',700);tx(stage?'Проверка завершена':'Смотрите на экран',225,635,24,'#7d858c');
 }else{
 tx('Получатель',85,345,23,'#89939c');tx('Контакт',85,392,32,'#17191c',650);tx('Сумма',85,485,23,'#89939c');tx('••• ₽',85,539,50,'#17191c',700);rr(75,660,610,90,45,stage?'#37b678':'#2d8de0');tx(stage?'✓   Перевод выполнен':'Подтвердить',stage?230:280,705,27,'#fff',700);
 }
 rr(275,H-32,210,8,4,'#a5a9ae');c.restore();return;
}

if(['chat','reply','prompt','desktop'].includes(kind)){
 const ai=kind==='prompt'||kind==='desktop';
 rr(0,title,W,94,0,'#1d2b3f');
 if(ai){circle(65,title+47,27,'#17a986');tx('✦',52,title+49,32)}
 else telegramIcon(65,title+47);
 tx(ai?'AI Ассистент':'Сообщения',110,title+34,29,'#fff',650);
 tx(ai?'Новый диалог':'в сети',110,title+65,20,'#9fb5cb');
 tx('⋯',690,title+47,32);
 if(kind==='reply'){rr(38,title+142,445,90,25,'#253950');tx('Новое сообщение',65,title+186,24);if(t>1){rr(490,title+270,225,78,32,'#267ea8');for(let i=0;i<3;i++)circle(545+i*50,title+309+4*Math.sin(t*5-i),6,'#fff')}}
 if(ai){tx('Чем я могу помочь?',58,title+164,phone?36:28,'#f3f6fc',650);tx('Опишите задачу в поле ниже',58,title+210,22,'#95a8bd')}
 if(kind==='chat'&&sample&&t>1+sample.length/16){rr(152,title+155,560,94,28,'#2682b0');tx(sample,180,title+202,24,'#fff',500,500);tx('✓✓',661,title+224,17,'#d9f1ff')}
 rr(20,footer,720,92,42,'#26384d');tx(sample?typed(sample):ai?'Введите запрос…':'Сообщение…',47,footer+46,25,sample?'#fff':'#9dafc2',500,560);
 circle(681,footer+46,31,ai?'#18a986':blue);tx('↑',671,footer+45,34,'#fff',700);
 if(phone)rr(270,H-33,220,8,4,'#e0e8ef');
}else if(kind==='search'||kind==='browser'){
 tx('Поиск',55,title+70,34,'#f8faff',650);rr(38,title+120,684,82,42,'#27384c');tx('⌕',58,title+161,37,'#a9bad0');
 tx(sample?typed(sample):'Введите запрос…',112,title+161,25,sample?'#fff':'#9fb0c4');
 for(let i=0;i<(phone?3:2);i++){let y=title+260+i*150;tx(['Страница','Материал','Сервис'][i],58,y,24,'#8dc6f9');ln(58,y+30,400,8);ln(58,y+51,550-i*44,6,'#34445a')}
 if(!phone)cursor(610,footer-60);
}else if(kind==='notify'){
 const q=Math.min(1,Math.max(0,(t-.3)*2));let y=title+90+90*(1-q);
 rr(35,y,690,195,34,'#dce8f4');telegramIcon(95,y+62);tx('Telegram',145,y+49,26,'#18273a',650);tx('сейчас',555,y+49,20,'#657c93');tx('Новое уведомление',65,y+112,27,'#243246');
}else if(kind==='profile'){
 circle(380,title+205,100,blue);circle(380,title+183,33,'#d3e2ef');rr(320,title+224,120,54,30,'#d3e2ef');tx('Профиль',310,title+340,36,'#fff',700);
 rr(100,title+415,560,75,38,blue);tx('Открыть профиль',247,title+452,25,'#fff',650);
 for(let i=0;i<3;i++){let x=74+i*218;rr(x,title+555,190,150,20,['#425f7b','#4a607d','#34516c'][i])}
}else if(kind==='feed'||kind==='video'){
 if(kind==='video'){let gr=c.createLinearGradient(0,title,0,H);gr.addColorStop(0,'#1a4c73');gr.addColorStop(.55,'#1f385e');gr.addColorStop(1,'#0b1020');c.fillStyle=gr;c.fillRect(0,title,W,H-title);circle(380,H*.48,60,'#ffffff50');tx('▶',365,H*.48,42);tx('Видео',55,H-180,26)}
 else{c.save();c.beginPath();c.rect(0,title,W,H-title);c.clip();c.translate(0,-Math.min(260,Math.max(0,t-.7)*80));for(let i=0;i<3;i++){let y=title+30+i*485;rr(25,y,710,455,25,'#1c2a3d');circle(78,y+58,30,blue);tx('Публикация',125,y+52,24);rr(50,y+110,660,245,18,['#365f7d','#546e80','#335568'][i]);tx('♡     ◇     ↗',55,y+398,35,'#c7d7e8')}c.restore()}
}else if(kind==='card'){
 tx('Способ оплаты',55,title+70,32,'#fff',650);let gr=c.createLinearGradient(40,title+130,700,title+470);gr.addColorStop(0,'#324f82');gr.addColorStop(.55,'#27365d');gr.addColorStop(1,'#111a30');rr(40,title+130,680,360,35,gr);
 rr(90,title+205,70,50,10,'#c4b995');tx('••••  ••••  ••••  ••••',95,title+370,31);tx('Карта',95,title+440,22,'#c9d8e9');
 rr(42,title+570,675,80,40,blue);tx(t>2?'Готово':'Оплатить',305,title+610,27,'#fff',650);
}else if(kind==='upload'){
 tx('Файлы',55,title+70,32,'#fff',650);rr(35,title+130,690,265,30,'#233348');tx('↑',340,title+208,60,'#72bdf8');tx('Загрузка файла',235,title+280,27);rr(75,title+470,610,18,9,'#35465b');rr(75,title+470,610*Math.min(1,Math.max(0,(t-.4)/2.4)),18,9,blue);
}else if(kind==='calendar'){
 tx('Календарь',55,title+70,32,'#fff',650);['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'].forEach((v,i)=>tx(v,58+i*100,title+150,18,'#95a8bd'));
 for(let i=0;i<28;i++){let x=72+i%7*100,y=title+220+Math.floor(i/7)*90;if(i===16&&t>1)circle(x+10,y,33,blue);tx(String(i+1),x,y,25)} 
}else if(kind==='settings'){
 tx('Настройки',55,title+70,32,'#fff',650);for(let i=0;i<4;i++){let y=title+140+i*115;rr(32,y,695,92,20,'#25354a');circle(82,y+46,22,['#61c69a','#78b8f5','#d88bab','#e4ba70'][i]);tx(['Уведомления','Экран','Приложения','Конфиденциальность'][i],125,y+46,24);rr(617,y+28,76,38,20,i===1&&t>1?green:'#62758a');circle(i===1&&t>1?675:635,y+47,16,'#fff')}
}else if(kind==='dashboard'){
 for(let i=0;i<3;i++){let x=30+i*235;rr(x,title+50,210,125,16,'#22334a');tx(['Обзор','Активность','Проекты'][i],x+20,title+78,19,'#adbdcf');ln(x+20,title+111,90,9,'#75b9ee')}
 for(let i=0;i<8;i++){let bh=50+40*(i%3);rr(65+i*80,H-60-bh,39,bh,7,'#4289c0')}
}else{
 tx('Документ',48,title+43,23,'#d8e5f3');for(let i=0;i<7;i++)ln(55,title+88+i*37,Math.min(560,130+i*48)*Math.min(1,Math.max(0,(t-i*.18)*3)),7,'#8ca1b7');
 if(sample)tx(typed(sample),55,H-50,22);
}
c.restore();
}
function createphone(){
/* ═══════════════════════════ SCENE ═══════════════════════════ */

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(35, 720 / 1280, 0.1, 200);
camera.position.set(16, 9, 26);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(900, 1600);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.outputColorSpace = THREE.SRGBColorSpace;


/* ═══════════════════════ ENVIRONMENT ═══════════════════════ */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* ═════════════════════════ LIGHTS ══════════════════════════ */
const keyLight = new THREE.DirectionalLight(0xffffff, 2.3);
keyLight.position.set(10, 16, 12);
scene.add(keyLight);
const studioFill = new THREE.HemisphereLight(0xe0e8f4, 0x45495a, 0.85);scene.add(studioFill);
const frontal = new THREE.DirectionalLight(0xffffff,0.8);frontal.position.set(3,8,28);scene.add(frontal);

const rimLight = new THREE.DirectionalLight(0x7aa8ff, 1.6);
rimLight.position.set(-14, 8, -12);
scene.add(rimLight);

const warmFill = new THREE.DirectionalLight(0xffb080, 0.9);
warmFill.position.set(-8, -6, 10);
scene.add(warmFill);

const backAccent = new THREE.DirectionalLight(0xa8b4c8, 1.0);
backAccent.position.set(6, -4, -14);
scene.add(backAccent);

/* ═════════════════════════ HELPERS ═════════════════════════ */
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function makePlate(w, h, r, depth, bevel) {
  const bw = w - 2 * bevel;
  const bh = h - 2 * bevel;
  const br = Math.max(0.01, r - bevel);
  const geo = new THREE.ExtrudeGeometry(roundedRectShape(bw, bh, br), {
    depth: depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 32,
    steps: 1,
  });
  geo.center();
  return geo;
}

function roundedRectCanvasPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/* ═════════════════════ APPLE LOGO — из SVG ═════════════════ */
const APPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 814 1000">
<path fill="#ffffff" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
</svg>`;

function makeAppleTexture() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const img = new Image();
  img.onload = () => {
    const pad = S * 0.12;
    const maxDim = S - pad * 2;
    const scale = Math.min(maxDim / 814, maxDim / 1000);
    const w = 814 * scale, h = 1000 * scale;
    ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
    tex.needsUpdate = true;
  };
  img.onerror = () => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.3, 0, Math.PI * 2); ctx.fill();
    tex.needsUpdate = true;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(APPLE_SVG);
  return tex;
}

/* ═════════════════════ WALLPAPER ════════════════════════════ */
function drawIOSWallpaper(ctx, x, y, w, h) {
  const bg = ctx.createLinearGradient(0, y, 0, y + h);
  bg.addColorStop(0,    '#c9e4ff');
  bg.addColorStop(0.30, '#d8e2ff');
  bg.addColorStop(0.58, '#e6d6ff');
  bg.addColorStop(0.82, '#ffd6ea');
  bg.addColorStop(1,    '#ffe8f2');
  ctx.fillStyle = bg; ctx.fillRect(x, y, w, h);

  const CX = x + w / 2, CY = y + h * 0.50;
  const ANGLES = [-90, -30, 30, 90, 150, 210];
  const HUES   = [195, 222, 265, 325, 295, 178];
  const LIGHT  = [64, 68, 72, 74, 70, 66];

  ctx.save(); ctx.filter = 'blur(24px)';
  for (let i = 0; i < 6; i++) {
    const a = ANGLES[i] * Math.PI / 180;
    const px = CX + Math.cos(a) * 175;
    const py = CY + Math.sin(a) * 175;
    const hue = HUES[i], lig = LIGHT[i];
    ctx.save(); ctx.translate(px, py); ctx.rotate(a + Math.PI / 4);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, 340);
    grad.addColorStop(0,    `hsla(${hue}, 100%, ${lig + 8}%, 0.78)`);
    grad.addColorStop(0.45, `hsla(${hue}, 98%,  ${lig}%,     0.58)`);
    grad.addColorStop(1,    `hsla(${hue}, 92%,  ${lig - 12}%, 0)`);
    ctx.fillStyle = grad;
    roundedRectCanvasPath(ctx, -290, -290, 580, 580, 185);
    ctx.fill(); ctx.restore();
  }
  ctx.restore();

  const glow = ctx.createRadialGradient(CX, CY, 0, CX, CY, 400);
  glow.addColorStop(0,    'rgba(255,255,255,0.90)');
  glow.addColorStop(0.35, 'rgba(255,255,255,0.38)');
  glow.addColorStop(1,    'rgba(255,255,255,0)');
  ctx.fillStyle = glow; ctx.fillRect(x, y, w, h);

  const vg = ctx.createRadialGradient(x + w/2, y + h/2, h * 0.32, x + w/2, y + h/2, h * 0.78);
  vg.addColorStop(0, 'rgba(255,255,255,0)');
  vg.addColorStop(1, 'rgba(150,175,225,0.30)');
  ctx.fillStyle = vg; ctx.fillRect(x, y, w, h);
}

/* ═════════════════════ APP ICONS — TWEMOJI IMPORT ═══════════ */
const loadedIcons = {};

const TWEMOJI_CODES = {
  phone: '1f4f1', messages: '1f4ac', safari: '1f9ed', music: '1f3b5',
  mail: '2709', photos: '1f33b', camera: '1f4f7', calendar: '1f4c5',
  clock: '1f570', weather: '26c5', maps: '1f5fa', notes: '1f4dd',
  reminders: '1f4cb', stocks: '1f4c8', appstore: '1f6d2', books: '1f4da',
  podcasts: '1f3a7', tv: '1f4fa', health: '2764', wallet: '1f45b',
  settings: '2699', files: '1f4c1', shortcuts: '26a1', translate: '1f504',
  voicememos: '1f3a4', compass: '1f9ed', measure: '1f4cf', findmy: '1f4cd',
};

function loadTwemoji(key, code) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { loadedIcons[key] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${code}.svg`;
  });
}

function iconBase(ctx, x, y, s, c1, c2) {
  const r = s * 0.225;
  const g = ctx.createLinearGradient(x, y, x + s, y + s);
  g.addColorStop(0, c1); g.addColorStop(1, c2);
  ctx.fillStyle = g;
  roundedRectCanvasPath(ctx, x, y, s, s, r); ctx.fill();
  ctx.save(); roundedRectCanvasPath(ctx, x, y, s, s, r); ctx.clip();
}

const FALLBACK_ICONS = {
  phone: { c1: '#5ef08a', c2: '#1fa65a', label: 'Phone', draw(ctx, x, y, s) {
    ctx.save(); ctx.translate(x + s/2, y + s/2); ctx.rotate(-Math.PI/4);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s * 0.13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(0, 0, s * 0.27, Math.PI * 0.08, Math.PI * 0.92); ctx.stroke();
    ctx.restore();
  }},
  messages: { c1: '#5ef08a', c2: '#2bb765', label: 'Messages', draw(ctx, x, y, s) {
    const bx = x + s*0.20, by = y + s*0.24, bw = s*0.60, bh = s*0.42;
    ctx.fillStyle = '#fff'; roundedRectCanvasPath(ctx, bx, by, bw, bh, bh*0.44); ctx.fill();
    ctx.beginPath(); ctx.moveTo(bx + bw*0.22, by + bh*0.92);
    ctx.lineTo(bx + bw*0.12, by + bh*1.26); ctx.lineTo(bx + bw*0.42, by + bh*0.98);
    ctx.closePath(); ctx.fill();
  }},
  safari: { c1: '#4fb8ff', c2: '#1a66e0', label: 'Safari', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2, r = s*0.36;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI*0.25);
    ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.moveTo(0, -r*0.80); ctx.lineTo(r*0.22, 0); ctx.lineTo(-r*0.22, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#2b6cff'; ctx.beginPath(); ctx.moveTo(0, r*0.80); ctx.lineTo(r*0.22, 0); ctx.lineTo(-r*0.22, 0); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r*0.10, 0, Math.PI*2); ctx.fill();
  }},
  music: { c1: '#ff5f7a', c2: '#e0104a', label: 'Music', draw(ctx, x, y, s) {
    ctx.fillStyle = '#fff';
    const cx = x + s*0.40, cy = y + s*0.68, cx2 = x + s*0.66, cy2 = y + s*0.62;
    ctx.beginPath(); ctx.ellipse(cx, cy, s*0.13, s*0.10, -0.3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx2, cy2, s*0.13, s*0.10, -0.3, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.055;
    ctx.beginPath(); ctx.moveTo(cx + s*0.11, cy); ctx.lineTo(cx + s*0.11, y + s*0.30); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx2 + s*0.11, cy2); ctx.lineTo(cx2 + s*0.11, y + s*0.26); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + s*0.11, y + s*0.30); ctx.lineTo(cx2 + s*0.11, y + s*0.26); ctx.stroke();
  }},
  mail: { c1: '#4fb8ff', c2: '#1a66e0', label: 'Mail', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.26, bw = s*0.64, bh = s*0.46;
    ctx.fillStyle = '#fff'; roundedRectCanvasPath(ctx, bx, by, bw, bh, s*0.08); ctx.fill();
    ctx.strokeStyle = '#2a6cff'; ctx.lineWidth = s*0.05;
    ctx.beginPath(); ctx.moveTo(bx + s*0.04, by + s*0.05);
    ctx.lineTo(bx + bw/2, by + bh*0.60); ctx.lineTo(bx + bw - s*0.04, by + s*0.05); ctx.stroke();
  }},
  photos: { c1: '#f0f0f5', c2: '#cfd0d8', label: 'Photos', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    const colors = ['#ffb340','#ff5f5f','#c65bff','#5f8cff','#38d5d5','#4fe38a','#ffd23f','#ff7ad9'];
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI/4; ctx.fillStyle = colors[i];
      ctx.beginPath(); ctx.ellipse(cx + Math.cos(a)*s*0.16, cy + Math.sin(a)*s*0.16, s*0.13, s*0.085, a, 0, Math.PI*2); ctx.fill();
    }
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, s*0.075, 0, Math.PI*2); ctx.fill();
  }},
  camera: { c1: '#8e8e96', c2: '#4a4a52', label: 'Camera', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, s*0.25, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#4a4a52'; ctx.beginPath(); ctx.arc(cx, cy, s*0.175, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, s*0.07, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(cx + s*0.17, cy - s*0.17, s*0.045, 0, Math.PI*2); ctx.fill();
  }},
  calendar: { c1: '#f6f6fa', c2: '#d8d8e0', label: 'Calendar', draw(ctx, x, y, s) {
    const bx = x + s*0.20, by = y + s*0.18, bw = s*0.60, bh = s*0.64;
    ctx.fillStyle = '#fff'; roundedRectCanvasPath(ctx, bx, by, bw, bh, s*0.11); ctx.fill();
    ctx.fillStyle = '#ff3b30'; roundedRectCanvasPath(ctx, bx, by, bw, bh*0.36, s*0.11); ctx.fill();
    ctx.fillRect(bx, by + bh*0.18, bw, bh*0.18);
    ctx.fillStyle = '#ff3b30'; ctx.font = `700 ${s*0.30}px -apple-system, "SF Pro Text", sans-serif`;
    ctx.fillText('17', bx + bw/2, by + bh*0.68);
  }},
  clock: { c1: '#2a2a30', c2: '#0a0a10', label: 'Clock', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2, r = s*0.36;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#1a1a20'; ctx.lineWidth = s*0.035;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI/6, r1 = r * (i % 3 === 0 ? 0.72 : 0.82), r2 = r * 0.92;
      ctx.beginPath(); ctx.moveTo(cx + Math.cos(a)*r1, cy + Math.sin(a)*r1);
      ctx.lineTo(cx + Math.cos(a)*r2, cy + Math.sin(a)*r2); ctx.stroke();
    }
    ctx.lineWidth = s*0.05; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - r*0.55); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + r*0.40, cy + r*0.15); ctx.stroke();
    ctx.fillStyle = '#ff9500'; ctx.beginPath(); ctx.arc(cx, cy, s*0.035, 0, Math.PI*2); ctx.fill();
  }},
  weather: { c1: '#4fb8ff', c2: '#1a66e0', label: 'Weather', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.fillStyle = '#ffd340'; ctx.beginPath(); ctx.arc(cx - s*0.10, cy - s*0.10, s*0.16, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx + s*0.02, cy + s*0.10, s*0.14, 0, Math.PI*2);
    ctx.arc(cx + s*0.18, cy + s*0.08, s*0.12, 0, Math.PI*2);
    ctx.arc(cx - s*0.08, cy + s*0.12, s*0.10, 0, Math.PI*2); ctx.fill();
  }},
  maps: { c1: '#5fd38f', c2: '#2aa065', label: 'Maps', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy - s*0.05, s*0.17, Math.PI, 0);
    ctx.lineTo(cx, cy + s*0.28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(cx, cy - s*0.05, s*0.09, 0, Math.PI*2); ctx.fill();
  }},
  notes: { c1: '#ffe680', c2: '#ffcc33', label: 'Notes', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.16, bw = s*0.64, bh = s*0.68;
    ctx.fillStyle = '#fff'; roundedRectCanvasPath(ctx, bx, by, bw, bh, s*0.08); ctx.fill();
    ctx.fillStyle = '#ffcc33'; ctx.fillRect(bx, by, bw, bh*0.16);
    ctx.strokeStyle = '#c8c8d0'; ctx.lineWidth = s*0.03;
    for (let i = 1; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(bx + s*0.08, by + bh*0.16 + i*bh*0.18);
      ctx.lineTo(bx + bw - s*0.08, by + bh*0.16 + i*bh*0.18); ctx.stroke();
    }
  }},
  reminders: { c1: '#f0f0f5', c2: '#d8d8e0', label: 'Reminders', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.20;
    [['#ff3b30', 0], ['#ff9500', 1], ['#5f8cff', 2], ['#4fe38a', 3]].forEach(([color, i]) => {
      const yy = by + i * s*0.17;
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(bx + s*0.06, yy + s*0.06, s*0.045, 0, Math.PI*2); ctx.fill();
      ctx.fillStyle = '#c8c8d0'; ctx.fillRect(bx + s*0.16, yy + s*0.02, s*0.42, s*0.05);
    });
  }},
  stocks: { c1: '#2a2a30', c2: '#0a0a10', label: 'Stocks', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.24, bw = s*0.64, bh = s*0.52;
    ctx.strokeStyle = '#4fe38a'; ctx.lineWidth = s*0.06; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(bx, by + bh*0.70); ctx.lineTo(bx + bw*0.25, by + bh*0.45);
    ctx.lineTo(bx + bw*0.50, by + bh*0.60); ctx.lineTo(bx + bw*0.75, by + bh*0.20);
    ctx.lineTo(bx + bw, by + bh*0.30); ctx.stroke();
  }},
  appstore: { c1: '#4fb8ff', c2: '#1a66e0', label: 'App Store', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.08; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s*0.18, cy + s*0.18); ctx.lineTo(cx, cy - s*0.22);
    ctx.lineTo(cx + s*0.18, cy + s*0.18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s*0.09, cy + s*0.04); ctx.lineTo(cx + s*0.09, cy + s*0.04); ctx.stroke();
  }},
  books: { c1: '#ffb347', c2: '#e07010', label: 'Books', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.20, bw = s*0.30, bh = s*0.60;
    ctx.fillStyle = '#fff'; roundedRectCanvasPath(ctx, bx, by, bw, bh, s*0.04); ctx.fill();
    ctx.fillStyle = '#e07010'; roundedRectCanvasPath(ctx, bx + bw + s*0.06, by + s*0.06, bw*0.9, bh - s*0.06, s*0.04); ctx.fill();
  }},
  podcasts: { c1: '#c060ff', c2: '#6a20a0', label: 'Podcasts', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s*0.60;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy - s*0.10, s*0.14, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.055; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx, cy - s*0.10, s*0.22, Math.PI*0.15, Math.PI*0.85); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx, cy + s*0.12); ctx.lineTo(cx, cy + s*0.28); ctx.stroke();
  }},
  tv: { c1: '#2a2a30', c2: '#0a0a10', label: 'TV', draw(ctx, x, y, s) {
    ctx.fillStyle = '#fff'; ctx.font = `700 ${s*0.42}px -apple-system, "SF Pro Text", sans-serif`;
    ctx.fillText('tv', x + s/2, y + s*0.52);
  }},
  health: { c1: '#f6f6fa', c2: '#e8e8f0', label: 'Health', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2, k = s*0.24;
    ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.moveTo(cx, cy + k*0.90);
    ctx.bezierCurveTo(cx - k*1.30, cy + k*0.20, cx - k*1.20, cy - k*0.80, cx - k*0.50, cy - k*0.55);
    ctx.bezierCurveTo(cx - k*0.15, cy - k*0.40, cx - k*0.05, cy - k*0.20, cx, cy - k*0.10);
    ctx.bezierCurveTo(cx + k*0.05, cy - k*0.20, cx + k*0.15, cy - k*0.40, cx + k*0.50, cy - k*0.55);
    ctx.bezierCurveTo(cx + k*1.20, cy - k*0.80, cx + k*1.30, cy + k*0.20, cx, cy + k*0.90);
    ctx.fill();
  }},
  wallet: { c1: '#2a2a30', c2: '#0a0a10', label: 'Wallet', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.26, bw = s*0.64, bh = s*0.50;
    ctx.fillStyle = '#ff9500'; roundedRectCanvasPath(ctx, bx, by, bw, bh, s*0.08); ctx.fill();
    ctx.fillStyle = '#5f8cff'; ctx.fillRect(bx, by + bh*0.10, bw, bh*0.20);
    ctx.fillStyle = '#fff'; ctx.fillRect(bx, by + bh*0.32, bw, bh*0.20);
    ctx.fillStyle = '#4fe38a'; ctx.fillRect(bx, by + bh*0.54, bw, bh*0.20);
  }},
  settings: { c1: '#9a9aa0', c2: '#5a5a62', label: 'Settings', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, s*0.30, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#5a5a62'; ctx.beginPath(); ctx.arc(cx, cy, s*0.20, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx, cy, s*0.10, 0, Math.PI*2); ctx.fill();
  }},
  files: { c1: '#4fb8ff', c2: '#1a66e0', label: 'Files', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.26, bw = s*0.64, bh = s*0.44;
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(bx, by + bh*0.10);
    ctx.lineTo(bx + bw*0.40, by + bh*0.10); ctx.lineTo(bx + bw*0.40, by);
    ctx.lineTo(bx + bw, by); ctx.lineTo(bx + bw, by + bh); ctx.lineTo(bx, by + bh);
    ctx.closePath(); ctx.fill();
  }},
  shortcuts: { c1: '#c060ff', c2: '#ff5f7a', label: 'Shortcuts', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.08; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - s*0.18, cy + s*0.10); ctx.lineTo(cx + s*0.18, cy - s*0.10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - s*0.18, cy - s*0.10); ctx.lineTo(cx + s*0.18, cy + s*0.10); ctx.stroke();
  }},
  translate: { c1: '#4fb8ff', c2: '#1a66e0', label: 'Translate', draw(ctx, x, y, s) {
    ctx.fillStyle = '#fff';
    ctx.font = `700 ${s*0.32}px -apple-system, "SF Pro Text", sans-serif`;
    ctx.fillText('A', x + s*0.36, y + s*0.42);
    ctx.font = `700 ${s*0.28}px -apple-system, "SF Pro Text", sans-serif`;
    ctx.fillText('文', x + s*0.66, y + s*0.62);
  }},
  voicememos: { c1: '#ff3b30', c2: '#a00010', label: 'Voice Memos', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.06; ctx.lineCap = 'round';
    for (let i = -3; i <= 3; i++) {
      const h = s * (0.10 + Math.abs(3 - Math.abs(i)) * 0.04);
      ctx.beginPath(); ctx.moveTo(cx + i * s*0.10, cy - h); ctx.lineTo(cx + i * s*0.10, cy + h); ctx.stroke();
    }
  }},
  compass: { c1: '#2a2a30', c2: '#0a0a10', label: 'Compass', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2, r = s*0.34;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.05; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI*2); ctx.stroke();
    ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.moveTo(cx + s*0.14, cy - s*0.14);
    ctx.lineTo(cx - s*0.04, cy - s*0.04); ctx.lineTo(cx - s*0.14, cy + s*0.14);
    ctx.lineTo(cx + s*0.04, cy + s*0.04); ctx.closePath(); ctx.fill();
  }},
  measure: { c1: '#ffe680', c2: '#ffcc33', label: 'Measure', draw(ctx, x, y, s) {
    const bx = x + s*0.18, by = y + s*0.36, bw = s*0.64, bh = s*0.28;
    ctx.fillStyle = '#fff'; roundedRectCanvasPath(ctx, bx, by, bw, bh, s*0.04); ctx.fill();
    ctx.strokeStyle = '#5a5a62'; ctx.lineWidth = s*0.03;
    for (let i = 0; i < 5; i++) {
      ctx.beginPath(); ctx.moveTo(bx + bw*(0.10 + i*0.18), by);
      ctx.lineTo(bx + bw*(0.10 + i*0.18), by + bh*0.50); ctx.stroke();
    }
  }},
  findmy: { c1: '#5fd38f', c2: '#1a66e0', label: 'Find My', draw(ctx, x, y, s) {
    const cx = x + s/2, cy = y + s/2;
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s*0.055;
    for (let i = 1; i <= 3; i++) { ctx.beginPath(); ctx.arc(cx, cy, s*0.10 * i, 0, Math.PI*2); ctx.stroke(); }
    ctx.fillStyle = '#ff3b30'; ctx.beginPath(); ctx.arc(cx, cy, s*0.05, 0, Math.PI*2); ctx.fill();
  }},
};

function drawIcon(ctx, key, x, y, size) {
  const img = loadedIcons[key];
  if (img) {
    const r = size * 0.225;
    const g = ctx.createLinearGradient(x, y, x + size, y + size);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#e8e8f0');
    ctx.fillStyle = g;
    roundedRectCanvasPath(ctx, x, y, size, size, r);
    ctx.fill();
    ctx.save();
    roundedRectCanvasPath(ctx, x, y, size, size, r);
    ctx.clip();
    const pad = size * 0.14;
    ctx.drawImage(img, x + pad, y + pad, size - pad * 2, size - pad * 2);
    ctx.restore();
  } else {
    const icon = FALLBACK_ICONS[key];
    if (icon) {
      iconBase(ctx, x, y, size, icon.c1, icon.c2);
      icon.draw(ctx, x, y, size);
      ctx.restore();
    }
  }
}

/* ═════════════════════ iOS UI ═══════════════════════════════ */
function drawStatusBar(ctx, bx, by, sw, sh) {
  const CY = by + 44;
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const timeStr = hh + ':' + mm;

  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.font = '600 34px -apple-system, "SF Pro Text", "Segoe UI", sans-serif';
  ctx.fillStyle = 'rgba(15, 18, 35, 0.95)';
  ctx.fillText(timeStr, bx + 46, CY);

  const rx = bx + sw - 46;
  const batW = 46, batH = 22;
  const batLeft = rx - batW;
  const gapBatTo5G = 16, gap5GToBars = 12;
  const BAR_COUNT = 4, BAR_W = 5, BAR_GAP = 4;
  const barsW = BAR_COUNT * BAR_W + (BAR_COUNT - 1) * BAR_GAP;

  ctx.font = '700 26px -apple-system, "SF Pro Text", sans-serif';
  const w5G = ctx.measureText('5G').width;
  const right5G = batLeft - gapBatTo5G;
  const left5G = right5G - w5G;
  const barsRight = left5G - gap5GToBars;
  const barsLeft = barsRight - barsW;

  ctx.fillStyle = 'rgba(15, 18, 35, 0.85)';
  for (let i = 0; i < BAR_COUNT; i++) {
    const bh = 10 + i * 4;
    ctx.fillRect(barsLeft + i * (BAR_W + BAR_GAP), CY + batH / 2 - bh, BAR_W, bh);
  }

  ctx.textAlign = 'right';
  ctx.font = '700 26px -apple-system, "SF Pro Text", sans-serif';
  ctx.fillStyle = 'rgba(15, 18, 35, 0.95)';
  ctx.fillText('5G', right5G, CY);

  ctx.strokeStyle = 'rgba(15, 18, 35, 0.85)';
  ctx.lineWidth = 3;
  ctx.strokeRect(batLeft, CY - batH / 2, batW, batH);
  ctx.fillStyle = 'rgba(15, 18, 35, 0.85)';
  ctx.fillRect(batLeft + 3, CY - batH / 2 + 3, batW * 0.78, batH - 6);
  ctx.fillRect(rx + 3, CY - 4, 3, 8);
}

function drawAppGrid(ctx, bx, by, sw, sh) {
  const grid = [
    ['mail', 'photos', 'camera', 'calendar'],
    ['clock', 'weather', 'maps', 'notes'],
    ['reminders', 'stocks', 'appstore', 'books'],
    ['podcasts', 'tv', 'health', 'wallet'],
    ['settings', 'files', 'shortcuts', 'translate'],
    ['voicememos', 'compass', 'measure', 'findmy'],
  ];
  const ICON = 110, GAP_X = 60, STRIDE_Y = 194, MARGIN_X = 51, TOP = 154;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  grid.forEach((row, rowIdx) => {
    row.forEach((key, colIdx) => {
      const x = bx + MARGIN_X + colIdx * (ICON + GAP_X);
      const y = by + TOP + rowIdx * STRIDE_Y;
      drawIcon(ctx, key, x, y, ICON);
      const icon = FALLBACK_ICONS[key];
      if (icon) {
        ctx.font = '500 17px -apple-system, "SF Pro Text", "Segoe UI", sans-serif';
        ctx.fillStyle = 'rgba(15, 18, 35, 0.88)';
        ctx.fillText(icon.label || key, x + ICON / 2, y + ICON + 22);
      }
    });
  });
}

function drawPageDots(ctx, bx, by, sw, sh) {
  const y = by + 1300, cx = bx + sw / 2;
  for (let i = 0; i < 2; i++) {
    const dx = cx + (i === 0 ? -8 : 8);
    ctx.fillStyle = i === 0 ? 'rgba(15,18,35,0.85)' : 'rgba(15,18,35,0.35)';
    ctx.beginPath(); ctx.arc(dx, y, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawDock(ctx, bx, by, sw, sh) {
  const DOCK_X = bx + 20, DOCK_Y = by + 1348, DOCK_W = sw - 40, DOCK_H = 160, DOCK_R = 60;
  ctx.fillStyle = 'rgba(255,255,255,0.32)';
  roundedRectCanvasPath(ctx, DOCK_X, DOCK_Y, DOCK_W, DOCK_H, DOCK_R); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 2;
  roundedRectCanvasPath(ctx, DOCK_X, DOCK_Y, DOCK_W, DOCK_H, DOCK_R); ctx.stroke();

  const dockApps = ['phone', 'messages', 'safari', 'music'];
  const ICON = 110, PAD = 40;
  const innerW = DOCK_W - PAD * 2;
  const gap = (innerW - 4 * ICON) / 3;
  dockApps.forEach((key, i) => {
    const x = DOCK_X + PAD + i * (ICON + gap);
    const y = DOCK_Y + (DOCK_H - ICON) / 2;
    drawIcon(ctx, key, x, y, ICON);
  });
}

function drawHomeIndicator(ctx, bx, by, sw, sh) {
  const y = by + sh - 22;
  ctx.fillStyle = 'rgba(15, 18, 35, 0.72)';
  roundedRectCanvasPath(ctx, bx + sw/2 - 140, y, 280, 9, 4.5); ctx.fill();
}

/* ═════════════════════ DISPLAY TEXTURE ══════════════════════ */
let displayCanvas, displayCtx, displayTex;

function renderDisplay() {
  const CW = 760, CH = 1600;
  const ctx = displayCtx;
  ctx.clearRect(0, 0, CW, CH);

  const OUTER_R = 106, SCREEN_R = 86, BX = 19, BY = 19;
  const SW = CW - 2 * BX, SH = CH - 2 * BY;

  ctx.fillStyle = '#050507';
  roundedRectCanvasPath(ctx, 0, 0, CW, CH, OUTER_R); ctx.fill();

  ctx.save();
  roundedRectCanvasPath(ctx, BX, BY, SW, SH, SCREEN_R); ctx.clip();
  drawIOSWallpaper(ctx, BX, BY, SW, SH);
  drawStatusBar(ctx, BX, BY, SW, SH);
  drawAppGrid(ctx, BX, BY, SW, SH);
  drawPageDots(ctx, BX, BY, SW, SH);
  drawDock(ctx, BX, BY, SW, SH);
  drawHomeIndicator(ctx, BX, BY, SW, SH);
  ctx.restore();

  const iw = 230, ih = 66, ix = CW / 2 - iw / 2, iy = 26;
  ctx.fillStyle = '#000000';
  roundedRectCanvasPath(ctx, ix, iy, iw, ih, ih / 2); ctx.fill();
  ctx.fillStyle = '#0a0a18';
  ctx.beginPath(); ctx.arc(CW / 2 + 62, iy + ih / 2, 8, 0, Math.PI * 2); ctx.fill();

  if (displayTex) displayTex.needsUpdate = true;
}

function makeDisplayTexture() {
  const CW = 760, CH = 1600;
  displayCanvas = document.createElement('canvas');
  displayCanvas.width = CW; displayCanvas.height = CH;
  displayCtx = displayCanvas.getContext('2d');
  displayTex = new THREE.CanvasTexture(displayCanvas);
  displayTex.colorSpace = THREE.SRGBColorSpace;
  displayTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  renderDisplay();



  return displayTex;
}

/* ═════════════════════════ МАТЕРИАЛЫ ═══════════════════════ */
const TITANIUM_COLOR = 0x535b68;

const bodyMat = new THREE.MeshPhysicalMaterial({
  color: TITANIUM_COLOR, metalness: 0.65, roughness: 0.38,
  clearcoat: 0.55, clearcoatRoughness: 0.12, envMapIntensity: 1.5,
});
const backMat = new THREE.MeshPhysicalMaterial({
  color: TITANIUM_COLOR, metalness: 0.92, roughness: 0.30,
  clearcoat: 0.55, clearcoatRoughness: 0.20, envMapIntensity: 1.35,
});

/* ═════════════════════════ PHONE ═══════════════════════════ */
const phoneGroup = new THREE.Group();
scene.add(phoneGroup);

const W = 7.0, H = 14.6, D = 0.72, R = 1.02;

const body = new THREE.Mesh(makePlate(W, H, R, D - 0.06, 0.03), bodyMat);
phoneGroup.add(body);

const FRONT_W = W - 0.12, FRONT_H = H - 0.12;
const FRONT_Z = D / 2 + 0.006;

const displayGeo = new THREE.PlaneGeometry(FRONT_W, FRONT_H);
const displayMat = new THREE.MeshBasicMaterial({
  map: makeDisplayTexture(), transparent: true, alphaTest: 0.01,
  toneMapped: false, depthWrite: false,
});
const display = new THREE.Mesh(displayGeo, displayMat);
display.position.z = FRONT_Z; display.renderOrder = 1;
phoneGroup.add(display);

function makeRoundedAlphaMap(w, h, r) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = S; c.height = Math.round(S * h / w);
  const x = c.getContext('2d');
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#fff';
  roundedRectCanvasPath(x, 0, 0, c.width, c.height, r * S / w); x.fill();
  return new THREE.CanvasTexture(c);
}

const overlayMat = new THREE.MeshPhysicalMaterial({
  color: 0x000000, metalness: 0.35, roughness: 0.012,
  clearcoat: 1.0, clearcoatRoughness: 0.006, envMapIntensity: 2.6,
  transparent: true, opacity: 0.12,
  alphaMap: makeRoundedAlphaMap(FRONT_W, FRONT_H, 0.96),
  depthWrite: false,
});
const overlay = new THREE.Mesh(displayGeo.clone(), overlayMat);
overlay.position.z = FRONT_Z + 0.004; overlay.renderOrder = 2;
overlay.visible=false;phoneGroup.add(overlay);

const backGlass = new THREE.Mesh(makePlate(W - 0.12, H - 0.12, R - 0.06, 0.03, 0.012), backMat);
backGlass.position.z = -(D / 2 - 0.025);
phoneGroup.add(backGlass);

/* ── Apple logo ── */
const appleMat = new THREE.MeshPhysicalMaterial({
  map: makeAppleTexture(), transparent: true, alphaTest: 0.5,
  color: 0x55555c, metalness: 0.9, roughness: 0.28,
  clearcoat: 0.5, clearcoatRoughness: 0.15, envMapIntensity: 1.2,
  depthWrite: false,
});
const apple = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), appleMat);
apple.position.set(0, -0.5, -(D / 2 + 0.006));
apple.rotation.y = Math.PI;
apple.renderOrder = 1;
phoneGroup.add(apple);

/* ══════════════════════ КАМЕРА ═════════════════════════════
   Полностью переделана под фото:
   • BUMP = 2.95 (≈42% ширины телефона) — как на референсе
   • 3 больших объектива LR = 0.68 с толстыми тёмными ободками
   • Три объектива: верхний-левый, нижний-левый, центр-правый
   • Вспышка: сверху-справа, серебристое кольцо + тёплый центр
   • LiDAR: снизу-справа, тёмное кольцо + глянцевый диск
   • Микрофон: снизу по центру
   • Всё вынесено НАРУЖУ от лицевой поверхности блока — не тонет
*/
const cameraModule = new THREE.Group();
cameraModule.position.set(1.85, 5.65, -0.405);
phoneGroup.add(cameraModule);

const BUMP = 2.95;
const BUMP_DEPTH = 0.08;
const BUMP_BEVEL = 0.015;
const BUMP_HALF = BUMP_DEPTH / 2 + BUMP_BEVEL;   /* 0.055 */

const bumpMat = new THREE.MeshPhysicalMaterial({
  color: TITANIUM_COLOR, metalness: 0.92, roughness: 0.30,
  clearcoat: 0.60, clearcoatRoughness: 0.20, envMapIntensity: 1.35,
});
const bump = new THREE.Mesh(makePlate(BUMP, BUMP, 0.75, BUMP_DEPTH, BUMP_BEVEL), bumpMat);
cameraModule.add(bump);

/* ── материалы объективов ── */
const lensRimMat = new THREE.MeshPhysicalMaterial({
  color: 0x28282c, metalness: 1.0, roughness: 0.20,
  clearcoat: 0.6, clearcoatRoughness: 0.08, envMapIntensity: 2.4,
});
const lensInnerRimMat = new THREE.MeshPhysicalMaterial({
  color: 0x111115, metalness: 1.0, roughness: 0.25,
  clearcoat: 0.4, clearcoatRoughness: 0.15, envMapIntensity: 1.4,
});
const lensGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0x020206, metalness: 0.95, roughness: 0.015,
  clearcoat: 1.0, clearcoatRoughness: 0.004, envMapIntensity: 4.0,
  polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1,
});
const lensInnerGlassMat = new THREE.MeshPhysicalMaterial({
  color: 0x10103a, metalness: 0.92, roughness: 0.02,
  clearcoat: 1.0, clearcoatRoughness: 0.006, envMapIntensity: 3.0,
  polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
});
const pupilMat = new THREE.MeshPhysicalMaterial({
  color: 0x000002, metalness: 1.0, roughness: 0.04,
  envMapIntensity: 3.8,
  polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
});

/* ── объектив ──
   Толстый тёмный ободок (TUBE = 0.135 ≈ 20% R),
   стекло recessed, внутри — сине-фиолетовая линза и зрачок. */
function createLens(Rr) {
  const g = new THREE.Group();
  const TUBE = 0.135;

  /* внешний толстый ободок */
  const outerRing = new THREE.Mesh(
    new THREE.TorusGeometry(Rr - TUBE, TUBE, 24, 72),
    lensRimMat
  );
  outerRing.position.z = 0.025;      /* протрузия ≈0.055 над блоком */
  g.add(outerRing);

  /* стекло — заполняет внутреннее отверстие ободка */
  const glassRadius = Rr - TUBE * 2;
  const glass = new THREE.Mesh(
    new THREE.CircleGeometry(glassRadius, 64),
    lensGlassMat
  );
  glass.position.z = -0.075;         /* recessed 0.035 от верха ободка */
  glass.rotation.x = Math.PI;
  glass.renderOrder = 1;
  g.add(glass);

  /* сине-фиолетовая внутренняя линза */
  const innerGlass = new THREE.Mesh(
    new THREE.CircleGeometry(glassRadius * 0.65, 48),
    lensInnerGlassMat
  );
  innerGlass.position.z = -0.075;
  innerGlass.rotation.x = Math.PI;
  innerGlass.renderOrder = 2;
  g.add(innerGlass);

  /* зрачок */
  const pupil = new THREE.Mesh(
    new THREE.CircleGeometry(glassRadius * 0.28, 32),
    pupilMat
  );
  pupil.position.z = -0.075;
  pupil.rotation.x = Math.PI;
  pupil.renderOrder = 3;
  g.add(pupil);

  return g;
}

const LR = 0.68;

const lensTL = createLens(LR); lensTL.position.set(0.72, 0.72, 0); cameraModule.add(lensTL);
const lensBL = createLens(LR); lensBL.position.set(0.72, -0.72, 0); cameraModule.add(lensBL);
const lensCR = createLens(LR); lensCR.position.set(-0.72, 0, 0); cameraModule.add(lensCR);

/* ── Вспышка (сверху-справа): серебристое кольцо + тёплый центр ── */
const flashGroup = new THREE.Group();
flashGroup.position.set(-0.92, 0.92, 0);
cameraModule.add(flashGroup);

const flashSilverRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.17, 0.035, 16, 40),
  new THREE.MeshPhysicalMaterial({
    color: 0xd4d4da, metalness: 1.0, roughness: 0.12,
    clearcoat: 0.8, clearcoatRoughness: 0.06, envMapIntensity: 2.6,
  })
);
flashSilverRing.position.z = -0.065;   /* 0.01 proud of surface */
flashGroup.add(flashSilverRing);

const flashDisc = new THREE.Mesh(
  new THREE.CircleGeometry(0.145, 32),
  new THREE.MeshPhysicalMaterial({
    color: 0xfff0c0, emissive: 0xffd070, emissiveIntensity: 0.65,
    roughness: 0.35, metalness: 0.0,
    clearcoat: 1.0, clearcoatRoughness: 0.10, envMapIntensity: 1.2,
  })
);
flashDisc.position.z = -0.072;
flashDisc.rotation.x = Math.PI;
flashDisc.renderOrder = 1;
flashGroup.add(flashDisc);

const flashCore = new THREE.Mesh(
  new THREE.CircleGeometry(0.070, 24),
  new THREE.MeshBasicMaterial({ color: 0xfffbe8 })
);
flashCore.position.z = -0.074;
flashCore.rotation.x = Math.PI;
flashCore.renderOrder = 2;
flashGroup.add(flashCore);

/* ── LiDAR (снизу-справа) ── */
const lidarGroup = new THREE.Group();
lidarGroup.position.set(-0.92, -0.92, 0);
cameraModule.add(lidarGroup);

const lidarRing = new THREE.Mesh(
  new THREE.TorusGeometry(0.155, 0.028, 14, 36),
  lensInnerRimMat
);
lidarRing.position.z = -0.065;
lidarGroup.add(lidarRing);

const lidarDisc = new THREE.Mesh(
  new THREE.CircleGeometry(0.135, 28),
  new THREE.MeshPhysicalMaterial({
    color: 0x0a0a10, metalness: 0.9, roughness: 0.05,
    clearcoat: 1.0, clearcoatRoughness: 0.02, envMapIntensity: 2.4,
  })
);
lidarDisc.position.z = -0.072;
lidarDisc.rotation.x = Math.PI;
lidarDisc.renderOrder = 1;
lidarGroup.add(lidarDisc);

/* ── Микрофон внизу по центру ── */
const mic = new THREE.Mesh(
  new THREE.CircleGeometry(0.05, 16),
  new THREE.MeshBasicMaterial({ color: 0x000000 })
);
mic.position.set(-0.30, -1.28, -0.062);
mic.rotation.x = Math.PI;
mic.renderOrder = 1;
cameraModule.add(mic);

/* ══════════════════════ КНОПКИ ═════════════════════════════
   Тонкие вытянутые капсулы — пропорционально тонкому телефону. */
function createSideButton(length, depthZ, thicknessX) {
  const r = depthZ / 2;
  const shape = roundedRectShape(depthZ, length, r);
  const bevel = 0.008;
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thicknessX,
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 8,
    curveSegments: 32,
    steps: 1,
  });
  geo.center();
  geo.rotateY(Math.PI / 2);
  const mat = new THREE.MeshPhysicalMaterial({
    color: TITANIUM_COLOR, metalness: 1.0, roughness: 0.24,
    clearcoat: 0.5, clearcoatRoughness: 0.12, envMapIntensity: 1.5,
  });
  return new THREE.Mesh(geo, mat);
}

const BTN_DEPTH_Z = 0.26;
const BTN_THICK = 0.016;      /* + 2*0.008 bevel = 0.032 в X */
const BTN_X = W / 2 + 0.004;

/* Action button — короткая капсула-тумблер */
const actionBtn = createSideButton(0.50, BTN_DEPTH_Z, BTN_THICK);
actionBtn.position.set(-BTN_X, 5.15, 0);
phoneGroup.add(actionBtn);

const volUpBtn = createSideButton(1.05, BTN_DEPTH_Z, BTN_THICK);
volUpBtn.position.set(-BTN_X, 3.95, 0);
phoneGroup.add(volUpBtn);

const volDownBtn = createSideButton(1.05, BTN_DEPTH_Z, BTN_THICK);
volDownBtn.position.set(-BTN_X, 2.70, 0);
phoneGroup.add(volDownBtn);

const powerBtn = createSideButton(1.45, BTN_DEPTH_Z, BTN_THICK);
powerBtn.position.set(BTN_X, 3.85, 0);
phoneGroup.add(powerBtn);

/* ═══════════════════════ МЯГКАЯ ТЕНЬ ═══════════════════════ */
const shadowCanvas = document.createElement('canvas');
shadowCanvas.width = shadowCanvas.height = 512;
const sctx = shadowCanvas.getContext('2d');
const sg = sctx.createRadialGradient(256, 256, 0, 256, 256, 256);
sg.addColorStop(0, 'rgba(0,0,0,0.55)');
sg.addColorStop(0.45, 'rgba(0,0,0,0.18)');
sg.addColorStop(1, 'rgba(0,0,0,0)');
sctx.fillStyle = sg; sctx.fillRect(0, 0, 512, 512);

const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(22, 22),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -9.5;
scene.add(shadowPlane);


scene.traverse(object=>{
 if(!object.isMesh)return;
 for(const mat of (Array.isArray(object.material)?object.material:[object.material])){
  if(!mat?.isMeshPhysicalMaterial)continue;
  mat.metalness=Math.min(mat.metalness,.5);mat.roughness=Math.max(mat.roughness,.62);
  mat.clearcoat=0;mat.envMapIntensity=Math.min(mat.envMapIntensity,.65);mat.needsUpdate=true;
 }
});
return {canvas:renderer.domElement,draw(t,kind,content,variant){paintScreen(displayCtx,displayCanvas,kind,content,t,true);displayTex.needsUpdate=true;const eased=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
const entry=eased(t/1.35),settle=eased(t/2.1),mode=variant%4;
phoneGroup.position.set(0,mode===0?-14*(1-entry)+Math.sin(t*.8)*.16:Math.sin(t*.6)*.12,0);
phoneGroup.rotation.x=mode===2?.18*(1-settle):.04*Math.sin(t*.5);
phoneGroup.rotation.y=mode===1?(Math.PI*2*(1-settle)+.12*Math.sin(t*.5)):mode===2?-.48*(1-settle)+.1:mode===3?.48*(1-settle)-.08:.08*Math.sin(t*.4);
phoneGroup.rotation.z=mode===3?.18*(1-settle):.012*Math.sin(t*.5);
camera.position.set(mode===2?4:mode===3?-4:1.5,2.4,34);camera.lookAt(0,0,0);renderer.render(scene,camera)}};
}
function createlaptop(){
/* ═══════════════════════════ SCENE ═══════════════════════════ */

const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(35, 720 / 1280, 0.1, 300);
camera.position.set(14, 11, 19);

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setSize(900, 1600);
renderer.setPixelRatio(1);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.96;
renderer.outputColorSpace = THREE.SRGBColorSpace;


/* ═══════════════════════ ENVIRONMENT ═══════════════════════ */
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

/* ═════════════════════════ LIGHTS ══════════════════════════ */
const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
keyLight.position.set(10, 18, 12);
scene.add(keyLight);
const studioFill = new THREE.HemisphereLight(0xe0e8f4, 0x45495a, 0.85);scene.add(studioFill);
const frontal = new THREE.DirectionalLight(0xffffff,0.8);frontal.position.set(3,8,28);scene.add(frontal);

const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.8);
rimLight.position.set(-16, 10, -12);
scene.add(rimLight);

const warmFill = new THREE.DirectionalLight(0xffb080, 0.9);
warmFill.position.set(-8, -4, 12);
scene.add(warmFill);

const backAccent = new THREE.DirectionalLight(0xc080ff, 1.3);
backAccent.position.set(8, 6, -16);
scene.add(backAccent);

const screenLight = new THREE.PointLight(0x88b0ff, 0, 22, 2);
screenLight.position.set(0, 6, -1);
scene.add(screenLight);

/* ═════════════════════════ HELPERS ═════════════════════════ */
function roundedRectShape(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  r = Math.min(r, w / 2, h / 2);
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

function roundedRectCanvasPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function makeSlab(w, h, d, radius, bevel) {
  const shape = roundedRectShape(w, d, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: h, bevelEnabled: bevel > 0,
    bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5,
    curveSegments: 32, steps: 1,
  });
  geo.center(); geo.rotateX(Math.PI / 2);
  return geo;
}

/* ═════════════════════ APPLE LOGO ══════════════════════════ */
const APPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 814 1000">
<path fill="#ffffff" d="M788.1 340.9c-5.8 4.5-108.2 62.2-108.2 190.5 0 148.4 130.3 200.9 134.2 202.2-.6 3.2-20.7 71.9-68.7 141.9-42.8 61.6-87.5 123.1-155.5 123.1s-85.5-39.5-164-39.5c-76.5 0-103.7 40.8-165.9 40.8s-105.6-57-155.5-127C46.7 790.7 0 663 0 541.8c0-194.4 126.4-297.5 250.8-297.5 66.1 0 121.2 43.4 162.7 43.4 39.5 0 101.1-46 176.3-46 28.5 0 130.9 2.6 198.3 99.2zm-234-181.5c31.1-36.9 53.1-88.1 53.1-139.3 0-7.1-.6-14.3-1.9-20.1-50.6 1.9-110.8 33.7-147.1 75.8-28.5 32.4-55.1 83.6-55.1 135.5 0 7.8 1.3 15.6 1.9 18.1 3.2.6 8.4 1.3 13.6 1.3 45.4 0 102.5-30.4 135.5-71.3z"/>
</svg>`;

function makeAppleTexture() {
  const S = 1024;
  const c = document.createElement('canvas');
  c.width = S; c.height = S;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, S, S);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  const img = new Image();
  img.onload = () => {
    const pad = S * 0.12;
    const maxDim = S - pad * 2;
    const scale = Math.min(maxDim / 814, maxDim / 1000);
    const w = 814 * scale, h = 1000 * scale;
    ctx.drawImage(img, (S - w) / 2, (S - h) / 2, w, h);
    tex.needsUpdate = true;
  };
  img.onerror = () => {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(S / 2, S / 2, S * 0.3, 0, Math.PI * 2); ctx.fill();
    tex.needsUpdate = true;
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(APPLE_SVG);
  return tex;
}

/* ═════════════════════ TWEMOJI LOADER ══════════════════════ */
const loadedIcons = {};
const TWEMOJI_CODES = {
  phone: '1f4f1', messages: '1f4ac', safari: '1f9ed', music: '1f3b5',
  mail: '2709', photos: '1f33b', camera: '1f4f7', calendar: '1f4c5',
  clock: '1f570', weather: '26c5', maps: '1f5fa', notes: '1f4dd',
  reminders: '1f4cb', stocks: '1f4c8', appstore: '1f6d2', books: '1f4da',
  podcasts: '1f3a7', tv: '1f4fa', health: '2764', wallet: '1f45b',
  settings: '2699', files: '1f4c1', shortcuts: '26a1', translate: '1f504',
  voicememos: '1f3a4', compass: '1f9ed', measure: '1f4cf', findmy: '1f4cd',
};
function loadTwemoji(key, code) {
  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { loadedIcons[key] = img; resolve(); };
    img.onerror = () => resolve();
    img.src = `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${code}.svg`;
  });
}

/* ═════════════════════ WALLPAPER — Sonoma ══════════════════ */
function drawSonomaWallpaper(ctx, x, y, w, h) {
  /* небо */
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0,    '#05021a');
  sky.addColorStop(0.22, '#1a0a3a');
  sky.addColorStop(0.42, '#4a1555');
  sky.addColorStop(0.58, '#a03060');
  sky.addColorStop(0.70, '#e07040');
  sky.addColorStop(0.83, '#ffb070');
  sky.addColorStop(1,    '#ffe0a8');
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);

  /* звёзды */
  for (let i = 0; i < 320; i++) {
    ctx.fillStyle = `rgba(255,255,255,${Math.random() * 0.6})`;
    ctx.beginPath();
    ctx.arc(x + Math.random() * w, y + Math.random() * h * 0.35,
            Math.random() * 1.4 + 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  /* солнце + свечение */
  const sunX = x + w * 0.68, sunY = y + h * 0.58;
  const sunGlow = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, w * 0.48);
  sunGlow.addColorStop(0,    'rgba(255, 245, 210, 0.98)');
  sunGlow.addColorStop(0.12, 'rgba(255, 210, 130, 0.80)');
  sunGlow.addColorStop(0.35, 'rgba(255, 140, 80, 0.35)');
  sunGlow.addColorStop(1,    'rgba(255, 100, 60, 0)');
  ctx.fillStyle = sunGlow; ctx.fillRect(x, y, w, h);

  /* слоистые холмы */
  const hills = [
    { yy: y + h * 0.62, color: '#6a2a7a', amp: 34, freq: 0.006, phase: 0.0 },
    { yy: y + h * 0.70, color: '#4a1a5a', amp: 42, freq: 0.005, phase: 1.5 },
    { yy: y + h * 0.80, color: '#2a0a3a', amp: 36, freq: 0.007, phase: 3.0 },
  ];
  hills.forEach(hill => {
    ctx.beginPath();
    ctx.moveTo(x, hill.yy);
    for (let px = 0; px <= w; px += 4) {
      const py = hill.yy + Math.sin(px * hill.freq + hill.phase) * hill.amp;
      ctx.lineTo(x + px, py);
    }
    ctx.lineTo(x + w, y + h); ctx.lineTo(x, y + h); ctx.closePath();
    ctx.fillStyle = hill.color; ctx.fill();
  });

  /* вода с отражением */
  const water = ctx.createLinearGradient(0, y + h * 0.85, 0, y + h);
  water.addColorStop(0, 'rgba(255, 170, 90, 0.45)');
  water.addColorStop(1, 'rgba(255, 120, 60, 0)');
  ctx.fillStyle = water; ctx.fillRect(x, y + h * 0.85, w, h * 0.15);
}

/* ═════════════════════ ICONS DRAW ══════════════════════════ */
function drawDockIcon(ctx, key, x, y, size) {
  const img = loadedIcons[key];
  if (img) {
    const r = size * 0.225;
    const g = ctx.createLinearGradient(x, y, x + size, y + size);
    g.addColorStop(0, '#ffffff');
    g.addColorStop(1, '#e8e8f0');
    ctx.fillStyle = g;
    roundedRectCanvasPath(ctx, x, y, size, size, r); ctx.fill();
    ctx.save();
    roundedRectCanvasPath(ctx, x, y, size, size, r); ctx.clip();
    const pad = size * 0.14;
    ctx.drawImage(img, x + pad, y + pad, size - pad * 2, size - pad * 2);
    ctx.restore();
  } else {
    /* простой fallback — цветной квадрат */
    const r = size * 0.225;
    ctx.fillStyle = '#4fb8ff';
    roundedRectCanvasPath(ctx, x, y, size, size, r); ctx.fill();
  }
}

/* ═════════════════════ DISPLAY TEXTURE ═════════════════════ */
let displayCanvas, displayCtx, displayTex;

function renderDisplay() {
  const CW = 1600, CH = 1000;
  const ctx = displayCtx;
  ctx.clearRect(0, 0, CW, CH);

  const OUTER_R = 68;
  ctx.fillStyle = '#050507';
  roundedRectCanvasPath(ctx, 0, 0, CW, CH, OUTER_R); ctx.fill();

  const bx = 40, by = 36;
  const sw = CW - bx * 2, sh = CH - by * 2;
  const SCREEN_R = 28;

  ctx.save();
  roundedRectCanvasPath(ctx, bx, by, sw, sh, SCREEN_R); ctx.clip();

  drawSonomaWallpaper(ctx, bx, by, sw, sh);

  /* menu bar */
  ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
  ctx.fillRect(bx, by, sw, 30);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.font = '600 16px -apple-system, "SF Pro Text", "Segoe UI", sans-serif';
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  let mx = bx + 28;
  ['Finder', 'File', 'Edit', 'View', 'Go', 'Window', 'Help'].forEach(item => {
    ctx.fillText(item, mx, by + 15);
    mx += ctx.measureText(item).width + 18;
  });

  const now = new Date();
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  ctx.textAlign = 'right';
  ctx.fillText(hh + ':' + mm, bx + sw - 96, by + 15);

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(bx + sw - 78, by + 20, 8, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();
  ctx.beginPath(); ctx.arc(bx + sw - 78, by + 20, 4, Math.PI * 1.2, Math.PI * 1.8); ctx.stroke();

  ctx.strokeRect(bx + sw - 52, by + 8, 26, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
  ctx.fillRect(bx + sw - 50, by + 10, 20, 10);
  ctx.fillRect(bx + sw - 25, by + 12, 3, 6);

  /* macOS dock */
  const dockH = 118, iconSize = 84, iconGap = 22, padX = 30;
  const dockApps = ['phone', 'messages', 'safari', 'music'];
  const iconsW = dockApps.length * iconSize + (dockApps.length - 1) * iconGap;
  const dockW = iconsW + padX * 2;
  const dockX = bx + (sw - dockW) / 2;
  const dockY = by + sh - dockH - 26;

  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  roundedRectCanvasPath(ctx, dockX, dockY, dockW, dockH, 30); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.34)'; ctx.lineWidth = 2;
  roundedRectCanvasPath(ctx, dockX, dockY, dockW, dockH, 30); ctx.stroke();

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.35)';
  ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  dockApps.forEach((key, i) => {
    const ix = dockX + padX + i * (iconSize + iconGap);
    const iy = dockY + (dockH - iconSize) / 2;
    drawDockIcon(ctx, key, ix, iy, iconSize);
  });
  ctx.restore();

  /* home indicator */
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  roundedRectCanvasPath(ctx, bx + sw / 2 - 110, by + sh - 12, 220, 6, 3); ctx.fill();

  ctx.restore();

  /* notch */
  const nw = 240, nh = 40, nx = CW / 2 - nw / 2, ny = by;
  ctx.fillStyle = '#000';
  roundedRectCanvasPath(ctx, nx, ny, nw, nh, nh / 2); ctx.fill();
  ctx.fillStyle = '#0a0a15';
  ctx.beginPath(); ctx.arc(CW / 2, ny + nh / 2, 5, 0, Math.PI * 2); ctx.fill();

  if (displayTex) displayTex.needsUpdate = true;
}

function makeDisplayTexture() {
  const CW = 1600, CH = 1000;
  displayCanvas = document.createElement('canvas');
  displayCanvas.width = CW; displayCanvas.height = CH;
  displayCtx = displayCanvas.getContext('2d');
  displayTex = new THREE.CanvasTexture(displayCanvas);
  displayTex.colorSpace = THREE.SRGBColorSpace;
  displayTex.anisotropy = renderer.capabilities.getMaxAnisotropy();

  renderDisplay();



  return displayTex;
}

/* ═════════════════════════ МАТЕРИАЛЫ ═══════════════════════ */
const aluminumMat = new THREE.MeshPhysicalMaterial({
  color: 0x646a76, metalness: 0.68, roughness: 0.39,
  clearcoat: 0.45, clearcoatRoughness: 0.15, envMapIntensity: 1.35,
});
const keyMat = new THREE.MeshPhysicalMaterial({
  color: 0x16161a, metalness: 0.25, roughness: 0.55,
  clearcoat: 0.4, clearcoatRoughness: 0.25, envMapIntensity: 0.7,
});
const trackpadMat = new THREE.MeshPhysicalMaterial({
  color: 0x9a9aa0, metalness: 0.95, roughness: 0.12,
  clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.6,
});
const rubberMat = new THREE.MeshBasicMaterial({ color: 0x151515 });
const portMat = new THREE.MeshBasicMaterial({ color: 0x050505 });

/* ═════════════════════════ LAPTOP ══════════════════════════ */
const laptopGroup = new THREE.Group();
scene.add(laptopGroup);

const W = 12.0, D = 8.3;
const BASE_H = 0.27, BASE_BEVEL = 0.030, BASE_TOP = BASE_H + BASE_BEVEL;
const LID_H = 0.15, LID_BEVEL = 0.025;
const CORNER_R = 0.55;
const HINGE_Z = -D / 2 + 0.02;
const HINGE_Y = BASE_H + 0.06;

const baseGroup = new THREE.Group();
laptopGroup.add(baseGroup);
const baseBody = new THREE.Mesh(makeSlab(W, BASE_H, D, CORNER_R, BASE_BEVEL), aluminumMat);
baseBody.position.y = BASE_H / 2;
baseGroup.add(baseBody);

/* ── клавиатура ── */
const KEY_LAYOUT = [
  { z: -3.57, keys: [
    { label: 'esc', w: 1 }, { label: 'F1', w: 1 }, { label: 'F2', w: 1 }, { label: 'F3', w: 1 },
    { label: 'F4', w: 1 }, { label: 'F5', w: 1 }, { label: 'F6', w: 1 }, { label: 'F7', w: 1 },
    { label: 'F8', w: 1 }, { label: 'F9', w: 1 }, { label: 'F10', w: 1 }, { label: 'F11', w: 1 },
    { label: 'F12', w: 1 }, { label: '⏻', w: 1 },
  ]},
  { z: -2.85, keys: [
    { label: '`', w: 1 }, { label: '1', w: 1 }, { label: '2', w: 1 }, { label: '3', w: 1 },
    { label: '4', w: 1 }, { label: '5', w: 1 }, { label: '6', w: 1 }, { label: '7', w: 1 },
    { label: '8', w: 1 }, { label: '9', w: 1 }, { label: '0', w: 1 }, { label: '-', w: 1 },
    { label: '=', w: 1 }, { label: '⌫', w: 1 },
  ]},
  { z: -2.13, keys: [
    { label: '⇥', w: 1 }, { label: 'Q', w: 1 }, { label: 'W', w: 1 }, { label: 'E', w: 1 },
    { label: 'R', w: 1 }, { label: 'T', w: 1 }, { label: 'Y', w: 1 }, { label: 'U', w: 1 },
    { label: 'I', w: 1 }, { label: 'O', w: 1 }, { label: 'P', w: 1 }, { label: '[', w: 1 },
    { label: ']', w: 1 }, { label: '\\', w: 1 },
  ]},
  { z: -1.41, keys: [
    { label: '⇪', w: 1.5 }, { label: 'A', w: 1 }, { label: 'S', w: 1 }, { label: 'D', w: 1 },
    { label: 'F', w: 1 }, { label: 'G', w: 1 }, { label: 'H', w: 1 }, { label: 'J', w: 1 },
    { label: 'K', w: 1 }, { label: 'L', w: 1 }, { label: ';', w: 1 }, { label: "'", w: 1 },
    { label: '⏎', w: 1.5 },
  ]},
  { z: -0.69, keys: [
    { label: '⇧', w: 1.75 }, { label: 'Z', w: 1 }, { label: 'X', w: 1 }, { label: 'C', w: 1 },
    { label: 'V', w: 1 }, { label: 'B', w: 1 }, { label: 'N', w: 1 }, { label: 'M', w: 1 },
    { label: ',', w: 1 }, { label: '.', w: 1 }, { label: '/', w: 1 }, { label: '⇧', w: 2.25 },
  ]},
  { z: 0.03, keys: [
    { label: 'fn', w: 1 }, { label: '⌃', w: 1 }, { label: '⌥', w: 1 }, { label: '⌘', w: 1 },
    { label: '', w: 4 }, { label: '⌘', w: 1 }, { label: '⌥', w: 1 }, { label: '◀', w: 1 },
    { label: '▲', w: 1 }, { label: '▼', w: 1 }, { label: '▶', w: 1 },
  ]},
];

const KEY_W = 0.62, KEY_D = 0.62, KEY_GAP = 0.06, KEY_H = 0.045;
const KEY_Y = BASE_TOP + KEY_H / 2;
const SLOT = KEY_W + KEY_GAP;
const keyGeo = new RoundedBoxGeometry(KEY_W, KEY_H, KEY_D, 4, 0.015);
const keyboardGroup = new THREE.Group();
baseGroup.add(keyboardGroup);

KEY_LAYOUT.forEach(row => {
  const totalSlots = row.keys.reduce((s, k) => s + k.w, 0);
  const totalW = totalSlots * SLOT - KEY_GAP;
  const startX = -totalW / 2;
  let slot = 0;
  row.keys.forEach(key => {
    const w = key.w;
    const keyWidth = w * SLOT - KEY_GAP;
    const kx = startX + slot * SLOT + keyWidth / 2;
    const geo = (w === 1) ? keyGeo : new RoundedBoxGeometry(keyWidth, KEY_H, KEY_D, 4, 0.015);
    const mesh = new THREE.Mesh(geo, keyMat);
    mesh.position.set(kx, KEY_Y, row.z);
    keyboardGroup.add(mesh);
    slot += w;
  });
});

/* ── подписи клавиш ── */
const KB_X = 0, KB_Z = -1.75, KB_W = 10.2, KB_D = 4.9;
function makeKeyLabelsTexture() {
  const PX = 100;
  const CW = Math.round(KB_W * PX), CH = Math.round(KB_D * PX);
  const c = document.createElement('canvas');
  c.width = CW; c.height = CH;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, CW, CH);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const leftEdge = KB_X - KB_W / 2;
  const backEdge = KB_Z - KB_D / 2;
  KEY_LAYOUT.forEach(row => {
    const totalSlots = row.keys.reduce((s, k) => s + k.w, 0);
    const totalW = totalSlots * SLOT - KEY_GAP;
    const startX = -totalW / 2;
    let slot = 0;
    row.keys.forEach(key => {
      const w = key.w;
      const keyWidth = w * SLOT - KEY_GAP;
      const kx = startX + slot * SLOT + keyWidth / 2;
      const kz = row.z;
      if (key.label) {
        const cx = (kx - leftEdge) * PX;
        const cy = (kz - backEdge) * PX;
        const len = key.label.length;
        let fs = len === 1 ? 34 : len === 2 ? 28 : len === 3 ? 22 : len === 4 ? 18 : 15;
        ctx.font = `600 ${fs}px -apple-system, "SF Pro Text", "Segoe UI", sans-serif`;
        ctx.fillStyle = 'rgba(222, 222, 230, 0.94)';
        ctx.fillText(key.label, cx, cy);
      }
      slot += w;
    });
  });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return tex;
}
const labelsTex = makeKeyLabelsTexture();
const labelsPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(KB_W, KB_D),
  new THREE.MeshBasicMaterial({ map: labelsTex, transparent: true, depthWrite: false, toneMapped: false })
);
labelsPlane.rotation.x = -Math.PI / 2;
labelsPlane.position.set(KB_X, KEY_Y + KEY_H / 2 + 0.002, KB_Z);
baseGroup.add(labelsPlane);

/* ── трекпад ── */
const trackpadBorder = new THREE.Mesh(
  makeSlab(5.26, 0.004, 3.06, 0.15, 0),
  new THREE.MeshBasicMaterial({ color: 0x101014 })
);
trackpadBorder.position.set(0, BASE_TOP + 0.002, 2.35);
baseGroup.add(trackpadBorder);

const trackpad = new THREE.Mesh(makeSlab(5.20, 0.008, 3.00, 0.14, 0.0015), trackpadMat);
trackpad.position.set(0, BASE_TOP + 0.006, 2.35);
baseGroup.add(trackpad);

/* ── порты ── */
const PORT_X = W / 2 + BASE_BEVEL + 0.002;
function addPort(side, z, w, h) {
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w, h), portMat);
  plane.position.set(side === 'left' ? -PORT_X : PORT_X, BASE_H / 2, z);
  plane.rotation.y = side === 'left' ? -Math.PI / 2 : Math.PI / 2;
  baseGroup.add(plane);
}
addPort('left', -2.4, 0.55, 0.14); addPort('left', -1.3, 0.42, 0.12); addPort('left', -0.3, 0.42, 0.12);
addPort('right', -2.2, 0.65, 0.15); addPort('right', -1.1, 0.42, 0.12); addPort('right', 0.0, 0.55, 0.14);

/* ── ножки ── */
function addFoot(x, z) {
  const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.08, 20), rubberMat);
  foot.position.set(x, -0.04, z);
  baseGroup.add(foot);
}
addFoot(-5.2, -3.5); addFoot(5.2, -3.5); addFoot(-5.2, 3.5); addFoot(5.2, 3.5);

/* ────────── HINGE ────────── */
const hinge = new THREE.Group();
hinge.position.set(0, HINGE_Y, HINGE_Z);
laptopGroup.add(hinge);

const hingeBar = new THREE.Mesh(
  new THREE.CylinderGeometry(0.09, 0.09, W - 0.6, 16),
  new THREE.MeshPhysicalMaterial({ color: 0x6a6a70, metalness: 1.0, roughness: 0.35, envMapIntensity: 1.0 })
);
hingeBar.rotation.z = Math.PI / 2;
hinge.add(hingeBar);

/* ────────── LID ────────── */
const lidBody = new THREE.Mesh(makeSlab(W, LID_H, D, CORNER_R, LID_BEVEL), aluminumMat);
lidBody.position.set(0, LID_H / 2, D / 2);
hinge.add(lidBody);

/* ── ДИСПЛЕЙ ── */
const DISPLAY_W = W - 0.12, DISPLAY_D = D - 0.12;
const LID_FRONT_Y = -(LID_H / 2 + LID_BEVEL);
const DISPLAY_Y = LID_FRONT_Y - 0.006;

const displayGeo = new THREE.PlaneGeometry(DISPLAY_W, DISPLAY_D);
const displayMat = new THREE.MeshBasicMaterial({
  map: makeDisplayTexture(), toneMapped: false, transparent: true,
  alphaTest: 0.01, side: THREE.DoubleSide,
});
const display = new THREE.Mesh(displayGeo, displayMat);
display.rotation.x = Math.PI / 2;
display.position.set(0, DISPLAY_Y, D / 2);
display.renderOrder = 1;
hinge.add(display);

const screenOverlayMat = new THREE.MeshPhysicalMaterial({
  color: 0x000000, metalness: 0.3, roughness: 0.02,
  clearcoat: 1.0, clearcoatRoughness: 0.008, envMapIntensity: 2.0,
  transparent: true, opacity: 0.02, depthWrite: false,
});
const screenOverlay = new THREE.Mesh(displayGeo.clone(), screenOverlayMat);
screenOverlay.rotation.x = Math.PI / 2;
screenOverlay.position.set(0, DISPLAY_Y - 0.002, D / 2);
screenOverlay.renderOrder = 2;
screenOverlay.visible=false;hinge.add(screenOverlay);

/* ── APPLE LOGO НА КРЫШКЕ — правильной стороной ── */
const appleMat = new THREE.MeshPhysicalMaterial({
  map: makeAppleTexture(), transparent: true, alphaTest: 0.5,
  color: 0x4a4a52, metalness: 1.0, roughness: 0.08,
  clearcoat: 0.9, clearcoatRoughness: 0.03, envMapIntensity: 1.8,
  depthWrite: false,
});
const apple = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 2.0), appleMat);
apple.position.set(0, 0.178, D / 2);
apple.rotation.x = -Math.PI / 2;
apple.scale.y = -1;            /* ← переворачиваем, чтобы листик смотрел к переднему краю */
apple.renderOrder = 1;
hinge.add(apple);

/* ═══════════════════════ МЯГКАЯ ТЕНЬ ═══════════════════════ */
const shadowCanvas = document.createElement('canvas');
shadowCanvas.width = shadowCanvas.height = 1024;
const sctx = shadowCanvas.getContext('2d');
const sg = sctx.createRadialGradient(512, 512, 0, 512, 512, 512);
sg.addColorStop(0, 'rgba(0,0,0,0.62)');
sg.addColorStop(0.35, 'rgba(0,0,0,0.30)');
sg.addColorStop(0.7, 'rgba(0,0,0,0.08)');
sg.addColorStop(1, 'rgba(0,0,0,0)');
sctx.fillStyle = sg; sctx.fillRect(0, 0, 1024, 1024);

const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(34, 30),
  new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(shadowCanvas), transparent: true, depthWrite: false })
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -2.2;
scene.add(shadowPlane);


scene.traverse(object=>{
 if(!object.isMesh)return;
 for(const mat of (Array.isArray(object.material)?object.material:[object.material])){
  if(!mat?.isMeshPhysicalMaterial)continue;
  mat.metalness=Math.min(mat.metalness,.5);mat.roughness=Math.max(mat.roughness,.62);
  mat.clearcoat=0;mat.envMapIntensity=Math.min(mat.envMapIntensity,.65);mat.needsUpdate=true;
 }
});
return {canvas:renderer.domElement,draw(t,kind,content,variant){paintScreen(displayCtx,displayCanvas,kind,content,t,false);displayTex.needsUpdate=true;let q=Math.min(1,Math.max(0,t/1.5));q=q*q*(3-2*q);const mode=variant%4;
hinge.rotation.x=-Math.PI*.61*q;screenLight.intensity=q*.8;
laptopGroup.position.set(0,mode===0?-7*(1-q)+.55:.55+Math.sin(t*.75)*.1,0);
laptopGroup.rotation.y=mode===1?Math.PI*2*(1-q):mode===2?-.45*(1-q):mode===3?.5*(1-q):.06*Math.sin(t*.45);
laptopGroup.rotation.z=mode===3?.14*(1-q):0;
camera.position.set(mode===2?12:mode===3?-9:7,10,40);camera.lookAt(0,1.4,.5);renderer.render(scene,camera)}};
}
let phone,laptop;export function renderDevice(device,t,kind,content,variant=0){const item=device==='Телефон'?(phone??=createphone()):(laptop??=createlaptop());item.draw(t,kind,content,variant);return item.canvas}

