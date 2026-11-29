// ================= SCENE: «КАК Я ПЕРЕСТАЛ ОТКЛАДЫВАТЬ ЖИЗНЬ НА ПОНЕДЕЛЬНИК» (16:9, тёмный) =================
const OFFSET=.25, DUR=83.6, RED=CORAL, WH='#F2F3F5', MUTE='#3A3F4A';
const TEXTS=[
  {a:-0.3,b:3.45,big:[['КАК',,-0.3],['Я',,-0.18],['ПЕРЕСТАЛ',,0.1],['ОТКЛАДЫВАТЬ',,0.6],['ЖИЗНЬ',,1.0],['НА',,1.6],['ПОНЕДЕЛЬНИК',RED,1.75]]},
  {a:4.09,b:7.1,small:'Я НАЧИНАЛ НОВУЮ ЖИЗНЬ',big:[['47',RED,5.75],['РАЗ',,5.95]]},
  {a:7.87,b:8.95,big:[['КАЖДЫЙ'],['ПОНЕДЕЛЬНИК',RED]]},
  {a:9.12,b:10.6,small:'С ПОНЕДЕЛЬНИКА',big:[['ЗАЛ',RED]]},
  {a:10.94,b:12.35,small:'С ПОНЕДЕЛЬНИКА',big:[['АНГЛИЙСКИЙ',RED]]},
  {a:12.62,b:16.6,small:'С ПОНЕДЕЛЬНИКА',big:[['БЕЗ'],['СЛАДКОГО,'],['БЕЗ',,13.95],['ТЕЛЕФОНА,',,14.1],['БЕЗ',,15.15],['ОТГОВОРОК',RED,15.3]]},
  {a:17.48,b:19.5,small:'В ПОНЕДЕЛЬНИК',big:[['Я'],['БЫЛ'],['ГЕРОЕМ',RED]]},
  {a:20.11,b:21.25,small:'ВО ВТОРНИК',big:[['УСТАЛ']]},
  {a:21.47,b:23.8,small:'В СРЕДУ',big:[['«НУ,',,22.66],['ОДИН',,22.8],['ДЕНЬ',,22.95],['МОЖНО»',RED,23.1]]},
  {a:24.04,b:26.8,small:'А В ЧЕТВЕРГ',big:[['ЖДАЛ'],['СЛЕДУЮЩИЙ',,25.4],['ПОНЕДЕЛЬНИК',RED,25.6]]},
  {a:27.41,b:28.6,big:[['ТАК'],['ПРОШЁЛ'],['ГОД',RED]]},
  {a:28.99,b:31.25,big:[['52',RED],['ПОНЕДЕЛЬНИКА']]},
  {a:31.5,b:32.95,small:'И НИ ОДНОГО',big:[['РЕЗУЛЬТАТА',RED]]},
  {a:33.27,b:35.75,small:'А ПОТОМ Я ПОНЯЛ',big:[['ОДНУ'],['СТРАШНУЮ'],['ВЕЩЬ',RED]]},
  {a:36.14,b:37.85,big:[['ПОНЕДЕЛЬНИК'],['—'],['НЕ'],['СТАРТ',RED]]},
  {a:38.16,b:41.1,small:'ЭТО КРАСИВЫЙ СПОСОБ',big:[['НИЧЕГО'],['НЕ'],['ДЕЛАТЬ'],['СЕГОДНЯ',RED,40.0]]},
  {a:41.45,b:43.55,small:'ПОКА ТЫ ЖДЁШЬ',big:[['ИДЕАЛЬНЫЙ'],['ДЕНЬ',RED]]},
  {a:43.75,b:45.15,big:[['ТЫ'],['ПРОПУСКАЕШЬ'],['ОБЫЧНЫЕ',RED]]},
  {a:45.45,b:47.4,small:'А ЖИЗНЬ СОСТОИТ',big:[['ИМЕННО'],['ИЗ'],['НИХ',RED]]},
  {a:47.67,b:49.6,small:'И Я СДЕЛАЛ',big:[['ПО-ДРУГОМУ',RED]]},
  {a:50.0,b:50.95,big:[['НЕ'],['НОВАЯ'],['ЖИЗНЬ']]},
  {a:51.22,b:53.7,big:[['ОДНО'],['ДЕЙСТВИЕ.',RED],['ПРЯМО',,52.69],['СЕЙЧАС.',RED,52.85]]},
  {a:53.94,b:55.2,big:[['ДВЕ'],['МИНУТЫ',RED]]},
  {a:55.49,b:57.95,big:[['НЕ'],['ТРЕНИРОВКА'],['—'],['10',RED,56.56],['ОТЖИМАНИЙ',RED,56.7]]},
  {a:58.19,b:60.55,big:[['НЕ'],['АНГЛИЙСКИЙ'],['—'],['ОДНО',RED,59.3],['СЛОВО',RED,59.45]]},
  {a:60.81,b:63.65,big:[['НЕ'],['«ЗАВТРА'],['НАЧНУ»'],['—'],['«УЖЕ',RED,62.45],['НАЧАЛ»',RED,62.6]]},
  {a:63.96,b:65.15,big:[['ЗВУЧИТ'],['СМЕШНО']]},
  {a:65.4,b:68.1,small:'ЧЕРЕЗ МЕСЯЦ',big:[['30',RED,66.6],['ДНЕЙ',,66.8],['ПОДРЯД',,67.0]]},
  {a:68.38,b:70.75,small:'ЧЕРЕЗ ПОЛГОДА',big:[['НЕ'],['УЗНАВАЛ'],['СЕБЯ'],['В'],['ЗЕРКАЛЕ',RED]]},
  {a:71.0,b:72.8,big:[['МОТИВАЦИЯ'],['НЕ'],['ПРИХОДИТ'],['ПЕРЕД'],['ДЕЙСТВИЕМ']]},
  {a:72.95,b:74.45,small:'ОНА ПРИХОДИТ',big:[['ПОСЛЕ',RED]]},
  {a:74.73,b:76.55,small:'ТАК ЧТО',big:[['НЕ'],['ЖДИ'],['ПОНЕДЕЛЬНИК',RED]]},
  {a:76.9,b:78.55,big:[['СЕГОДНЯ'],['—'],['НЕ'],['ПОНЕДЕЛЬНИК']]},
  {a:78.78,b:99,small:'ЗНАЧИТ,',big:[['САМОЕ',RED,80.55],['ВРЕМЯ',RED,80.75]]},
];
const K=(t,x,z,r=0,y,xv,zv)=>{const Z=V?(zv??z*.85):z;return{t,x:V?(xv??x):x,z:Z,r,y:V?-187/Z:(y??-187/Z)};};
const CAM=[
  K(0,120,1.2,.006,undefined,40,1.25),K(3.4,120,1.27,-.004,undefined,40,1.3),K(4.0,40,1.38,0,undefined,40,1.3),K(8.9,60,1.48,.006,undefined,40,1.35),
  K(9.5,3000,1.35,-.006,undefined,3000,1.4),K(16.4,3020,1.45,.006,undefined,3000,1.45),
  K(17.2,5600,1.6,0),K(19.6,5620,1.65,.004),K(20.2,5850,1.6,-.004),K(21.3,5860,1.65,0),K(21.8,6150,1.6,.004),K(23.8,6160,1.65,0),K(24.3,6420,1.55,-.004),K(25.4,6560,1.4,0),K(26.8,6600,1.38,.004),
  K(27.5,9000,1.25,0,-260,9000,1.05),K(31.3,9000,1.3,-.004,-260,9000,1.08),K(31.8,9000,1.45,0,-220,9000,1.08),K(33.0,9000,1.5,.004,-220,9000,1.1),
  K(33.6,12000,2.1,0,undefined,12000,1.9),K(35.8,12000,2.3,-.004,undefined,12000,2.0),K(36.3,12150,1.55,0,undefined,12080,1.5),K(38.1,12180,1.6,.004,undefined,12090,1.55),K(38.6,12450,1.75,0,undefined,12090,1.6),K(41.1,12460,1.85,-.004,undefined,12090,1.65),
  K(41.7,15000,1.45,0,undefined,15000,1.2),K(45.2,15000,1.5,.004,undefined,15000,1.25),K(45.6,15150,1.35,0,-200,15000,1.2),K(47.4,15150,1.4,-.004,-200,15000,1.25),
  K(47.9,18000,2.0,0,undefined,18000,1.8),K(49.7,18000,2.15,.004,undefined,18000,1.9),K(50.2,18150,1.6,0,undefined,18000,1.5),K(55.2,18200,1.7,-.004,undefined,18000,1.55),
  K(55.7,20750,2.0,0,undefined,20720,1.6),K(58.0,20760,2.05,.004,undefined,20720,1.65),K(58.4,21350,2.0,0,undefined,21350,1.6),K(60.6,21360,2.05,-.004,undefined,21350,1.65),K(61.0,21950,1.9,0,undefined,21950,1.5),K(63.6,21960,2.0,.004,undefined,21950,1.55),
  K(64.2,24000,1.7,0,undefined,24000,1.45),K(65.3,24000,1.75,-.004,undefined,24000,1.5),K(65.7,24150,1.45,0,-230,24000,1.3),K(68.1,24150,1.5,.004,-230,24000,1.35),K(68.6,24650,1.8,0,undefined,24640,1.5),K(70.8,24660,1.95,-.004,undefined,24640,1.58),
  K(71.3,27000,1.55,0,undefined,27000,1.35),K(74.5,27020,1.65,.004,undefined,27000,1.45),
  K(75.0,30100,1.15,0,undefined,30170,1.25),K(78.6,30120,1.22,-.004,undefined,30170,1.3),K(80.4,30080,1.32,0,undefined,30170,1.38),K(83.6,30080,1.4,.006,undefined,30170,1.45),
];
const SHAKES=[[1.75,10],[5.75,8],[29.0,8],[31.6,10],[36.3,8],[40.0,10],[47.7,14],[62.45,10],[80.55,18]];
const BLOBS=[];for(let X=0;X<=30000;X+=3000)BLOBS.push([X*.3,-300,620,RED],[X*.3+500,-100,420,'#C81E3A']);
const satAt=t=>t<47.6?.45:lerp(.45,.9,eout(prog(t,47.67,48.6)));
function camFull(t){const c={...camAt(CAM,t)};
  c.x+=Math.sin(t*.53)*7/c.z;c.y+=Math.cos(t*.41)*6/c.z;c.r+=Math.sin(t*.29)*.003;
  for(const[t0,a]of SHAKES){if(t<t0||t>t0+.7)continue;const d=Math.exp(-(t-t0)*7)*a/c.z;c.x+=Math.sin((t-t0)*70)*d;c.y+=Math.cos((t-t0)*83)*d;}
  return c;}
// ---------- помощники ----------
function panel(x,y,w,h,r=18,stroke=MUTE,glow){ctx.save();ctx.fillStyle=PANEL;if(glow){ctx.shadowColor=glow;ctx.shadowBlur=36;}rr(x,y,w,h,r);ctx.fill();ctx.shadowColor='transparent';ctx.strokeStyle=stroke;ctx.lineWidth=3;ctx.stroke();ctx.restore();}
function txt(s,x,y,size,col=WH,w=900,align='center',ls=2){ctx.save();ctx.font=`${w} ${size}px ${FONT}`;ctx.letterSpacing=ls+'px';ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=col;ctx.fillText(s,x,y);ctx.restore();}
function xMark(x,y,s,k,col=RED){if(k<=0)return;ctx.save();ctx.strokeStyle=col;ctx.lineWidth=s*.16;ctx.lineCap='round';ctx.shadowColor=col+'99';ctx.shadowBlur=16;const a=clamp(k*2),b=clamp(k*2-1);
  ctx.beginPath();ctx.moveTo(x-s/2,y-s/2);ctx.lineTo(x-s/2+s*a,y-s/2+s*a);if(b>0){ctx.moveTo(x+s/2,y-s/2);ctx.lineTo(x+s/2-s*b,y-s/2+s*b);}ctx.stroke();ctx.restore();}
function check(x,y,s,k,col=RED){if(k<=0)return;ctx.save();ctx.strokeStyle=col;ctx.lineWidth=s*.16;ctx.lineCap='round';ctx.lineJoin='round';ctx.shadowColor=col+'99';ctx.shadowBlur=16;
  const p=clamp(k);ctx.beginPath();ctx.moveTo(x-s*.45,y);const m=[x-s*.12,y+s*.32],e=[x+s*.5,y-s*.38];
  if(p<.4){const q=p/.4;ctx.lineTo(lerp(x-s*.45,m[0],q),lerp(y,m[1],q));}else{ctx.lineTo(m[0],m[1]);const q=(p-.4)/.6;ctx.lineTo(lerp(m[0],e[0],q),lerp(m[1],e[1],q));}ctx.stroke();ctx.restore();}
const DAYS=['ПН','ВТ','СР','ЧТ','ПТ','СБ','ВС'];
// календарь месяца: monX(t) прогресс зачёркивания понедельников, today индекс ячейки
function calendar(x,y,w,h,o,t){const cw=w/7,rh=(h-60)/5;panel(x-w/2,y-h/2,w,h,22,MUTE);
  for(let c=0;c<7;c++)txt(DAYS[c],x-w/2+cw*(c+.5),y-h/2+32,22,c===0?RED:SOFT,800);
  for(let r=0;r<5;r++)for(let c=0;c<7;c++){const n=r*7+c+1;if(n>31)continue;const cx=x-w/2+cw*(c+.5),cy=y-h/2+60+rh*(r+.5);
    const isMon=c===0,isToday=o.today===n;
    if(isMon&&o.monCol>0){ctx.save();ctx.globalAlpha=o.monCol;ctx.fillStyle='#2A1219';rr(cx-cw/2+5,cy-rh/2+4,cw-10,rh-8,10);ctx.fill();ctx.restore();}
    if(isToday&&o.todayK>0){ctx.save();const k=o.todayK;ctx.fillStyle=RED;ctx.shadowColor=RED;ctx.shadowBlur=30*k;ctx.globalAlpha=clamp(k);rr(cx-cw/2+4,cy-rh/2+3,cw-8,rh-6,12);ctx.fill();ctx.restore();}
    txt(String(n),cx,cy,24,isToday&&o.todayK>.5?WH:(isMon&&o.monFade<1?mix(SOFT,RED,o.monCol||0):'#9AA0AA'),800);
    if(isMon&&o.monX){const xk=o.monX(r);xMark(cx,cy,rh*.62,xk);}
    if(isMon&&o.sticker){const sk=o.sticker(r);if(sk>0){ctx.save();ctx.translate(cx+cw*.25,cy-rh*.3);ctx.rotate(-.12);ctx.scale(sk,sk);ctx.fillStyle=RED;rr(-46,-13,92,26,6);ctx.fill();txt('НОВАЯ ЖИЗНЬ',0,1,11,WH,900,'center',1);ctx.restore();}}
  }}
function dumbbell(x,y,s){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.fillStyle=WH;rr(-28,-4,56,8,4);ctx.fill();for(const sx of[-1,1]){rr(sx*30-6,-14,12,28,4);ctx.fill();rr(sx*40-5,-10,10,20,3);ctx.fill();}ctx.restore();}
function figPhone(x,o={}){fig(x,0,o);const k=(o.k??1)*(o.s||1);if(k<=.05)return;ctx.save();ctx.translate(x,0);ctx.scale(k,k);ctx.globalAlpha=o.a??1;
  ctx.fillStyle='#222631';rr(-13,-78,26,44,6);ctx.fill();ctx.fillStyle='#FF8FA3';rr(-10,-75,20,36,4);ctx.fill();ctx.restore();}
function dayTile(x,y,label,k,state,t){if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(k,k);const lit=state==='lit',ghost=state==='ghost';
  ctx.globalAlpha=ghost?.55+.25*Math.sin(t*4):1;ctx.fillStyle=lit?RED:PANEL;if(lit){ctx.shadowColor=RED;ctx.shadowBlur=30;}rr(-62,-62,124,124,20);ctx.fill();ctx.shadowColor='transparent';
  ctx.strokeStyle=lit?RED:MUTE;ctx.lineWidth=3;if(ghost)ctx.setLineDash([10,8]);rr(-62,-62,124,124,20);ctx.stroke();ctx.setLineDash([]);
  txt(label,0,2,46,lit?WH:(ghost?RED:SOFT),900);ctx.restore();}
function timerRing(x,y,r,p,label,k=1){if(k<=0)return;ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.strokeStyle=MUTE;ctx.lineWidth=r*.14;ctx.beginPath();ctx.arc(0,0,r,0,6.283);ctx.stroke();
  ctx.strokeStyle=RED;ctx.shadowColor=RED;ctx.shadowBlur=20;ctx.lineCap='round';ctx.beginPath();ctx.arc(0,0,r,-Math.PI/2,-Math.PI/2+6.283*p);ctx.stroke();ctx.shadowColor='transparent';txt(label,0,2,r*.5,WH,900);ctx.restore();}

// ---------- A: титул + 47 раз ----------
function drawA(t){const X=0;
  calendar(X+fmt(260,40),fmt(-205,-390),520,380,{monCol:ss(t,.3,1.2),monX:r=>prog(t,1.75+r*.22,2.05+r*.22),sticker:r=>t>4.1?back(prog(t,4.3+r*.25,4.6+r*.25)):0},t);
  const n=Math.round(1+46*eout(prog(t,4.2,6.0)));card(X+fmt(-300,230),fmt(-330,-140),'ПОПЫТКА №',String(n),popK(t,4.1,9.0),RED,1.3);
  heroX({x:X+fmt(-300,-150),y:0,color:RED,mood:t<7.8?'neutral':'sad',look:1,lookY:-.5},t);
  if(t>7.87)rings(X+fmt(260,40)-221,fmt(-205,-390),t,7.9,260);
}
// ---------- B: список ----------
function drawB(t){const X=3000;
  const items=[[9.12,'ЗАЛ'],[10.94,'АНГЛИЙСКИЙ'],[12.62,'БЕЗ СЛАДКОГО'],[13.95,'БЕЗ ТЕЛЕФОНА'],[15.15,'БЕЗ ОТГОВОРОК']];
  const pk=back(prog(t,9.0,9.35));if(pk>0){ctx.save();ctx.translate(X+fmt(230,20),fmt(-215,-400));ctx.scale(pk,pk);panel(-230,-185,460,370,24,MUTE);
    txt('С ПОНЕДЕЛЬНИКА:',0,-145,26,RED,900);
    items.forEach(([a,s],i)=>{const k=back(prog(t,a,a+.3));if(k<=0)return;ctx.save();ctx.translate(-180,-88+i*58);ctx.scale(k,k);ctx.strokeStyle=SOFT;ctx.lineWidth=3;rr(0,-17,34,34,8);ctx.stroke();
      txt(s,56,1,26,WH,800,'left');ctx.restore();});ctx.restore();}
  heroX({x:X+fmt(-200,-90),y:0,color:RED,mood:'happy',look:1,lean:-.03+.03*Math.sin(t*3)},t);
  if(t>9.2&&t<10.8)dumbbell(X+fmt(-150,-40),-60,1.2);
}
// ---------- C: неделя ----------
const WK=[5540,5850,6160,6450];
function drawC(t){const TT=[17.48,20.11,21.47,24.04];
  WK.forEach((x,i)=>dayTile(x,-300,DAYS[i],back(prog(t,TT[i]-.3,TT[i])),i===0&&t<20.2?'lit':'dim',t));
  dayTile(6800,-300,'ПН',back(prog(t,25.2,25.5)),'ghost',t);
  let d=0;TT.forEach((a,i)=>{if(t>=a-.2)d=i;});const prevX=d>0?WK[d-1]:WK[0];const hx=lerp(prevX,WK[d],eio(prog(t,TT[d]-.3,TT[d]+.1)));
  let h={x:hx,y:0,color:RED,mood:'firm',look:0};
  if(d===0){h.s=1.15;h.mood='firm';}
  if(d===1){h.mood='sad';h.sy=.9;h.color=mix(RED,DULL,.3);}
  if(d===2){h.mood='happy';h.color=mix(RED,DULL,.45);}
  if(d===3){h.mood='sad';h.sy=.84;h.color=mix(RED,DULL,.6);h.look=t>25.3?1:0;}
  if(d===0&&t>17.6){ctx.save();ctx.globalAlpha=.35;ctx.fillStyle=RED;ctx.beginPath();ctx.moveTo(hx-40,-120);ctx.quadraticCurveTo(hx-130,-40,hx-110,10);ctx.lineTo(hx+30,0);ctx.closePath();ctx.fill();ctx.restore();
    for(let i=0;i<5;i++){const a=t*2+i*1.26;ctx.fillStyle=WH;star(hx+Math.cos(a)*120,-130+Math.sin(a)*40,7,a);ctx.fill();}}
  heroX(h,t);
  if(d===1){for(let i=0;i<2;i++){const ph=((t*1.2+i*.5)%1);ctx.globalAlpha=1-ph;ctx.fillStyle='#8FB8FF';ctx.beginPath();ctx.ellipse(hx+30+i*12,-150+ph*40,5,8,0,0,6.283);ctx.fill();}ctx.globalAlpha=1;}
  if(d===2){ctx.save();ctx.translate(hx+55,-70);ctx.fillStyle='#E9C6A0';ctx.beginPath();ctx.arc(0,0,24,0,6.283);ctx.fill();ctx.fillStyle=RED;ctx.beginPath();ctx.arc(0,0,24,Math.PI,0);ctx.fill();ctx.fillStyle=DARK;ctx.beginPath();ctx.arc(0,0,8,0,6.283);ctx.fill();ctx.restore();}
  if(d===3){bubble(hx+120,-170,'СКОРЕЕ БЫ ПН…',popK(t,25.4,26.8),BUB.neg,1);}
}
// ---------- D: 52 понедельника ----------
function drawD(t){const X=9000;const cols=fmt(13,8),cs=64,GY=fmt(-470,-900);
  for(let i=0;i<52;i++){const c=i%cols,r=Math.floor(i/cols),x=X-cols*cs/2+c*cs+cs/2,y=GY+r*cs;const k=back(prog(t,27.6+i*.045,27.9+i*.045));if(k<=0)continue;
    ctx.save();ctx.translate(x,y);ctx.scale(k,k);ctx.fillStyle=PANEL;rr(-26,-26,52,52,10);ctx.fill();ctx.strokeStyle='#5A1724';ctx.lineWidth=2;ctx.stroke();txt('ПН',0,1,18,RED,900);ctx.restore();}
  const n=Math.round(52*eout(prog(t,27.6,30.0)));if(t>27.6)card(X+fmt(-560,230),fmt(-340,-120),'ПОНЕДЕЛЬНИКОВ',String(n),popK(t,28.9,33.2),RED,1.1);
  // график результата: плоская линия
  const gk=prog(t,31.4,32.6);if(gk>0){const GX=X-fmt(420,300),GW=fmt(840,600),PY=fmt(0,-200);panel(GX,-230+PY,GW,170,20,MUTE);ctx.save();ctx.beginPath();ctx.rect(GX+10,-220+PY,(GW-20)*gk,150);ctx.clip();
    ctx.strokeStyle=RED;ctx.lineWidth=6;ctx.shadowColor=RED;ctx.shadowBlur=16;ctx.beginPath();ctx.moveTo(GX+20,-130+PY);
    for(let x=0;x<=GW-40;x+=8){const bl=x<300&&x>240?Math.sin((x-240)/60*Math.PI*2)*30:0;ctx.lineTo(GX+20+x,-130+PY-bl);}ctx.stroke();ctx.restore();
    txt('РЕЗУЛЬТАТ: 0',GX+GW-120,-200+PY,22,SOFT,800);}
  heroX({x:X+fmt(-520,-150),y:0,color:mix(RED,DULL,.5),mood:t<31.5?'neutral':'sad',look:1,lookY:-1,sy:t>31.5?.9:1},t);
}
// ---------- E: понял ----------
function drawE(t){const X=12000;
  // прожектор
  const sp=ss(t,33.3,33.8)*(1-ss(t,36.0,36.3));if(sp>0){ctx.save();ctx.globalAlpha=sp;const g=ctx.createLinearGradient(0,-700,0,0);g.addColorStop(0,'rgba(255,255,255,.0)');g.addColorStop(1,'rgba(255,230,235,.22)');
    ctx.fillStyle=g;ctx.beginPath();ctx.moveTo(X-30,-700);ctx.lineTo(X+30,-700);ctx.lineTo(X+170,0);ctx.lineTo(X-170,0);ctx.closePath();ctx.fill();ctx.restore();}
  // флаг СТАРТ
  const fk=back(prog(t,36.14,36.5));if(fk>0&&t<38.3){ctx.save();ctx.translate(X+fmt(200,100),0);ctx.scale(fk,fk);ctx.strokeStyle=WH;ctx.lineWidth=7;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-330);ctx.stroke();
    ctx.fillStyle=PANEL;ctx.strokeStyle=MUTE;ctx.lineWidth=3;rr(0,-330,220,110,10);ctx.fill();ctx.stroke();txt('СТАРТ',110,-300,30,WH,900);txt('ПОНЕДЕЛЬНИК',110,-255,20,SOFT,800);
    xMark(110,-275,120,prog(t,37.1,37.5));ctx.restore();}
  // подарок «понедельник» — внутри пусто
  const gk=back(prog(t,38.16,38.5));if(gk>0){ctx.save();ctx.translate(X+fmt(430,190),fmt(-60,-80));ctx.scale(gk*1.2,gk*1.2);const op=eout(prog(t,39.6,40.0));
    ctx.fillStyle=PANEL;ctx.strokeStyle=MUTE;ctx.lineWidth=3;rr(-80,-60,160,120,12);ctx.fill();ctx.stroke();ctx.fillStyle=RED;ctx.fillRect(-12,-60,24,120);
    ctx.save();ctx.translate(-90*op,-60-120*op);ctx.rotate(-op*.8);ctx.fillStyle='#20232C';rr(-90,-30,180,34,8);ctx.fill();ctx.fillStyle=RED;ctx.fillRect(-12,-30,24,34);
    ctx.beginPath();ctx.ellipse(-22,-38,22,12,-.5,0,6.283);ctx.ellipse(22,-38,22,12,.5,0,6.283);ctx.fill();ctx.restore();
    txt('ПОНЕДЕЛЬНИК',0,30,15,WH,900);
    if(op>.5){for(let i=0;i<10;i++){const ph=((t-40)*.6+i/10)%1;ctx.globalAlpha=(1-ph)*.5;ctx.fillStyle=SOFT;ctx.beginPath();ctx.arc(Math.sin(i*2.3)*40,-60-ph*120,4+ph*6,0,6.283);ctx.fill();}ctx.globalAlpha=1;
      txt('ПУСТО',0,-150,26,RED,900);}
    ctx.restore();}
  heroX({x:X,y:0,color:RED,mood:t<36?'wow':'firm',look:t>38.2?1:0,s:1},t);
}
// ---------- F: идеальный день ----------
function drawF(t){const X=15000;
  // идеальный день — далеко, светится, не приближается
  if(t<45.4){ctx.save();ctx.globalAlpha=popK(t,41.5,45.3);ctx.translate(X+fmt(520,200),fmt(-320,-640));const p=1+.05*Math.sin(t*3);ctx.scale(p,p);ctx.fillStyle=WH;ctx.shadowColor=WH;ctx.shadowBlur=40;rr(-80,-80,160,160,22);ctx.fill();ctx.shadowColor='transparent';
    star(0,-10,34,t);ctx.fillStyle=RED;ctx.fill();txt('ИДЕАЛЬНЫЙ',0,50,16,DARK,900);ctx.restore();}
  // обычные дни едут мимо и падают
  const L=['ВТ','СР','ЧТ','ПТ','СБ','ВС','ПН','ВТ','СР'];
  if(t<45.6)L.forEach((s,i)=>{const st=41.5+i*.45,p=t-st;if(p<0)return;let x=X+fmt(600,520)-p*520,y=fmt(-120,-300);if(x<X-300){const f=(X-300-x)/520;y+=f*f*900;x=X-300-(X-300-x)*.4;}
    if(y>400)return;ctx.save();ctx.globalAlpha=clamp(1-(y+120)/500);dayTile(x,y,s,.7,'dim',t);ctx.restore();});
  // жизнь из обычных дней: стопка красных
  if(t>45.4){for(let i=0;i<9;i++){const k=back(prog(t,45.5+i*.1,45.8+i*.1));if(k<=0)continue;const c=i%3,r=Math.floor(i/3);dayTile(X+fmt(180,-60)+c*92,fmt(-90,-400)-r*92,L[i],k*.68,'lit',t);}
    txt('= ЖИЗНЬ',X+fmt(560,32),fmt(-180,-290),46,RED,900);}
  heroX({x:X+fmt(-220,-150),y:0,color:mix(RED,DULL,.35),mood:t<45.4?'neutral':'wow',look:1,lookY:t<43.7?-1:0},t);
}
// ---------- G: по-другому ----------
function drawG(t){const X=18000,BX=X+fmt(330,0),BY=fmt(-260,-480);
  const glow=ss(t,47.7,48.3);
  heroX({x:X,y:0,color:RED,mood:'firm',look:t>50?1:0,s:1+.1*bump(t,47.7,.5)},t);
  rings(X,-100,t,47.7,380);
  // НОВАЯ ЖИЗНЬ зачёркнута
  const nk=popK(t,50.0,51.2);if(nk>0){ctx.save();ctx.translate(BX,BY);ctx.scale(nk,nk);panel(-170,-50,340,100,18,MUTE);txt('НОВАЯ ЖИЗНЬ',0,2,32,SOFT,900);ctx.restore();xMark(BX,BY,150,prog(t,50.35,50.75));}
  // одно действие — красная кнопка
  const ak=back(prog(t,51.3,51.6));if(ak>0){ctx.save();ctx.translate(BX,BY);ctx.scale(ak,ak);ctx.fillStyle=RED;ctx.shadowColor=RED;ctx.shadowBlur=40+20*Math.sin(t*6);ctx.beginPath();ctx.arc(0,0,78,0,6.283);ctx.fill();ctx.shadowColor='transparent';txt('1',0,4,72,WH,900);ctx.restore();
    txt('ДЕЙСТВИЕ',BX,BY+110,24,WH,800);}
  if(t>52.69)txt('ПРЯМО СЕЙЧАС',BX,BY+155,26,RED,900);
  timerRing(X+fmt(-220,240),fmt(-300,-170),80,prog(t,53.94,54.9)*.18,'2:00',back(prog(t,53.94,54.25)));
}
// ---------- H: три маленьких действия ----------
function drawH(t){
  // отжимания
  let X=20750;const pu=t>55.6&&t<58.3;const ph=Math.abs(Math.sin((t-56.56)*Math.PI*2.4));
  if(pu){ctx.save();ctx.translate(X+fmt(-60,60),-14-(t>56.56?ph*22:0));ctx.rotate(-Math.PI/2+.1);heroX({x:0,y:0,color:RED,mood:'firm',look:0},t);ctx.restore();
    ctx.save();ctx.strokeStyle=RED;ctx.lineWidth=16;ctx.lineCap='round';const hy=-14-(t>56.56?ph*22:0);ctx.beginPath();ctx.moveTo(X+fmt(-150,-30),hy-40);ctx.lineTo(X+fmt(-150,-30),0);ctx.stroke();ctx.restore();}
  const cnt=t<56.56?0:Math.min(10,Math.floor((t-56.56)*2.4)+1);timerRing(X+fmt(260,-60),fmt(-300,-440),70,prog(t,55.5,58)*.25+.18,String(cnt),back(prog(t,55.5,55.8)));txt('ОТЖИМАНИЙ',X+fmt(260,-60),fmt(-195,-335),20,SOFT,800);
  // одно слово
  X=21350;const wk=back(prog(t,58.2,58.5));if(wk>0){ctx.save();ctx.translate(X+fmt(230,0),fmt(-260,-430));const fl=prog(t,59.3,59.6);ctx.scale(wk*Math.abs(Math.cos(fl*Math.PI)),wk);panel(-170,-75,340,150,20,fl<.5?MUTE:RED,fl<.5?null:RED+'66');
    txt(fl<.5?'HELLO':'ПРИВЕТ',0,-10,46,fl<.5?WH:RED,900);txt(fl<.5?'АНГЛИЙСКИЙ':'+1 СЛОВО',0,42,18,SOFT,800);ctx.restore();}
  heroX({x:X+fmt(-150,0),y:0,color:RED,mood:t<59.3?'neutral':'happy',look:fmt(1,0),lookY:fmt(0,-1)},t);
  // завтра начну -> уже начал
  X=21950;const ck=back(prog(t,60.8,61.1));if(ck>0){ctx.save();ctx.translate(X+fmt(240,130),fmt(-230,-480));ctx.scale(ck,ck);
    ctx.strokeStyle=SOFT;ctx.lineWidth=4;rr(-180,-45,40,40,8);ctx.stroke();txt('ЗАВТРА НАЧНУ',-125,-25,28,SOFT,900,'left');
    ctx.restore();xMark(X+fmt(80,-30),fmt(-255,-505),44,prog(t,61.6,61.9));
    const k2=back(prog(t,62.45,62.75));if(k2>0){ctx.save();ctx.translate(X+fmt(240,130),fmt(-140,-390));ctx.scale(k2,k2);ctx.strokeStyle=RED;ctx.lineWidth=4;rr(-180,-20,40,40,8);ctx.stroke();txt('УЖЕ НАЧАЛ',-125,0,34,RED,900,'left');ctx.restore();check(X+fmt(80,-30),fmt(-140,-390),40,prog(t,62.6,62.95));}}
  heroX({x:X+fmt(-150,0),y:0,color:RED,mood:t<62.45?'neutral':'happy',look:fmt(1,0),s:1+.08*bump(t,62.5,.4)},t);
}
// ---------- I: месяц, полгода ----------
function drawI(t){const X=24000;
  // трекер привычки 30 дней
  const tk=prog(t,65.4,65.7);if(tk>0){const cs=58,NC=fmt(10,6),TX=X+fmt(150,0),TY=fmt(-420,-640);for(let i=0;i<30;i++){const c=i%NC,r=Math.floor(i/NC),x=TX+c*cs-cs*(NC-1)/2,y=TY+r*cs;const on=t>65.6+i*.035;
    ctx.save();ctx.globalAlpha=tk;ctx.fillStyle=on?RED:PANEL;if(on){ctx.shadowColor=RED;ctx.shadowBlur=14;}rr(x-24,y-24,48,48,10);ctx.fill();ctx.restore();if(on)check(x,y,26,1,WH);}
    txt('ДЕНЬ '+Math.min(30,Math.max(1,Math.floor((t-65.6)/.035)+1)),TX,TY+fmt(210,330),28,WH,900);}
  heroX({x:X+fmt(-300,0),y:0,color:RED,mood:t<65.4?'neutral':'happy',look:fmt(1,0),lookY:fmt(0,-1)},t);
  // зеркало
  const MX=24650;const mk=back(prog(t,68.38,68.7));if(mk>0){ctx.save();ctx.translate(MX+fmt(170,110),-180);ctx.scale(mk,mk);ctx.fillStyle='#1A1E27';ctx.strokeStyle='#5A606B';ctx.lineWidth=8;ctx.beginPath();ctx.ellipse(0,0,120,175,0,0,6.283);ctx.fill();ctx.stroke();
    ctx.save();ctx.beginPath();ctx.ellipse(0,0,112,167,0,0,6.283);ctx.clip();heroX({x:0,y:170,color:RED,sx:1.2,sy:1.04,mood:'firm',look:-1,s:1.05},t);
    ctx.strokeStyle='rgba(255,255,255,.12)';ctx.lineWidth=12;ctx.beginPath();ctx.moveTo(-80,-120);ctx.lineTo(10,-170);ctx.stroke();ctx.restore();ctx.restore();}
  if(t>68.2)heroX({x:MX+fmt(-60,-140),y:0,color:RED,mood:t<69.3?'wow':'happy',look:1},t);
}
// ---------- J: мотивация после ----------
function drawJ(t){const X=27000;
  const sw=eio(prog(t,72.95,73.5));
  const A=['МОТИВАЦИЯ','ДЕЙСТВИЕ'];const pos=V?[-560,-360]:[X-260,X+260];
  const k=back(prog(t,71.0,71.35));if(k>0){
    const m=lerp(pos[0],pos[1],sw),d=lerp(pos[1],pos[0],sw);
    const P=v=>V?[X,v]:[v,-275];const[mx,my]=P(m),[dx,dy]=P(d);
    ctx.save();ctx.globalAlpha=k;panel(dx-190,dy-55,380,110,20,MUTE);txt('ДЕЙСТВИЕ',dx,dy,38,WH,900);
    panel(mx-190,my-55,380,110,20,sw>.9?RED:MUTE,sw>.9?RED+'66':null);txt('МОТИВАЦИЯ',mx,my,38,sw>.9?RED:SOFT,900);
    ctx.strokeStyle=sw>.9?RED:SOFT;ctx.lineWidth=8;ctx.lineCap='round';ctx.beginPath();
    if(V){ctx.moveTo(X,-490);ctx.lineTo(X,-430);ctx.moveTo(X-20,-452);ctx.lineTo(X,-430);ctx.lineTo(X+20,-452);}
    else{ctx.moveTo(X-50,-275);ctx.lineTo(X+50,-275);ctx.moveTo(X+28,-297);ctx.lineTo(X+50,-275);ctx.lineTo(X+28,-253);}ctx.stroke();ctx.restore();
    if(t<72.95)xMark(V?X+230:X,V?-460:-275,70,prog(t,72.0,72.4),SOFT);}
  // батарейка героя заряжается после
  const bat=ss(t,73.3,74.3);ctx.save();ctx.translate(X-30,-230);ctx.strokeStyle=bat>0?RED:SOFT;ctx.lineWidth=0;ctx.restore();
  heroX({x:X,y:0,color:RED,mood:t<73.3?'neutral':'happy',look:0,s:1+.1*bump(t,73.3,.5)},t);
  if(t>73.2)rings(X,-100,t,73.3,300);
}
// ---------- K: финал ----------
function drawK(t){const X=30200,CX=X+fmt(0,40),CY=fmt(-215,-420);
  const today=10;
  calendar(CX,CY,560,400,{monCol:1-ss(t,74.8,75.6),monFade:ss(t,74.8,75.6),today,todayK:ss(t,76.9,77.4)+.5*bump(t,80.55,.5)},t);
  const tk=back(prog(t,77.0,77.35))*(1-eio(prog(t,80.2,80.45)));if(tk>0)bubble(CX-80,CY-210,'СЕГОДНЯ',tk,BUB.warn,1.3);
  heroX({x:X+fmt(-420,-150),y:0,color:RED,mood:t<78.8?'neutral':'happy',look:1,s:1+.12*bump(t,80.55,.5)},t);
  if(t>80.5){rings(CX-80,CY,t,80.55,700);confetti(CX-80,CY-45,t,80.6,150,12);}
}

function scene(t){
  const c=camFull(t),sat=satAt(t);
  background(c,BLOBS,sat);
  ctx.save();applyCam(c);ground(c.x-3000,c.x+3000);
  if(t<9.6)drawA(t);
  if(t>8.9&&t<16.9)drawB(t);
  if(t>16.4&&t<27.6)drawC(t);
  if(t>26.8&&t<33.7)drawD(t);
  if(t>33.0&&t<41.8)drawE(t);
  if(t>41.1&&t<48.0)drawF(t);
  if(t>47.4&&t<55.8)drawG(t);
  if(t>55.2&&t<64.3)drawH(t);
  if(t>63.6&&t<71.4)drawI(t);
  if(t>70.8&&t<75.2)drawJ(t);
  if(t>74.5)drawK(t);
  ctx.restore();
  fgBokeh(c,t,sat*.6);
  // виньетка
  const g=ctx.createRadialGradient(W/2,H/2,H*.4,W/2,H/2,H*1.05);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
  typography(t,TEXTS);
}

// ================= RENDER =================
function camSpeed(t){const a=camFull(t),b=camFull(t+1/FPS);return(Math.abs(a.x-b.x)+Math.abs(a.y-b.y))*a.z*U+Math.abs(Math.log(a.z/b.z))*900+Math.abs(a.r-b.r)*1500;}
function draw1(t){ctx=MAIN;MAIN.setTransform(1,0,0,1,0,0);MAIN.filter='none';MAIN.globalAlpha=1;scene(t);}
window.renderFrame=T=>{const t=T-OFFSET;
  let N=Math.min(8,Math.max(1,Math.ceil(camSpeed(t)/14)));
  if(N===1){draw1(t);return;}
  ACCX.setTransform(1,0,0,1,0,0);ACCX.globalAlpha=1;ACCX.clearRect(0,0,W,H);
  for(let i=0;i<N;i++){const tt=t+(i/(N-1)-.5)*.5/FPS;draw1(tt);ACCX.globalAlpha=1/(i+1);ACCX.drawImage(cv,0,0);}
  MAIN.setTransform(1,0,0,1,0,0);MAIN.globalAlpha=1;MAIN.filter='none';MAIN.drawImage(ACC,0,0);
};
window.DUR=DUR;
window.ready=document.fonts.load(`900 76px ${FONT}`).then(()=>document.fonts.load(`800 26px ${FONT}`)).then(()=>{renderFrame(0);return true});
</script></body></html>
