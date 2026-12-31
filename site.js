/* The page: where the reader is decides the temperature, the ground colour, the arrangement of the watch and the lettering behind it. */
import {unfilm} from './film.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),lp=(a,b,t)=>a+(b-a)*t,ss=t=>t*t*(3-2*t);
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches,root=document.documentElement;
const secs=$$('[data-shot]'),names=secs.map(s=>s.dataset.shot),IX=Object.fromEntries(names.map((n,i)=>[n,i]));

/* ---------- the colours of heated steel: °C, screen colour, light the metal itself reflects ---------- */
const TEMPER=[[20,'#8d9299',[.6,.595,.58]],[180,'#a39c8b',[.64,.56,.42]],[225,'#bb9347',[.72,.42,.09]],[245,'#9c6238',[.55,.22,.045]],[258,'#7c4132',[.36,.085,.035]],[272,'#5b2f45',[.17,.022,.085]],[285,'#3c3663',[.055,.022,.2]],[295,'#24407f',[.013,.027,.135]],[310,'#54789f',[.05,.15,.42]],[330,'#8ea1ad',[.3,.4,.47]]];
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),toHex=c=>'#'+c.map(v=>Math.round(v).toString(16).padStart(2,'0')).join('');
const at=t=>{let i=0;while(i<TEMPER.length-2&&t>TEMPER[i+1][0])i++;const a=TEMPER[i],b=TEMPER[i+1],k=cl((t-a[0])/(b[0]-a[0])),A=hex(a[1]),B=hex(b[1]);return{hex:toHex(A.map((v,j)=>lp(v,B[j],k))),metal:a[2].map((v,j)=>lp(v,b[2][j],k))}};
const lin=c=>c.map(v=>(v/255)**2.2),lum=c=>{const l=lin(c);return .2126*l[0]+.7152*l[1]+.0722*l[2]};
/* the ground: midnight blue, ivory from the dial, ink from the strap. Heat colours stay on the thing being heated */
const IVORY='#f0ebe1',INK='#161a22',GROUND=['#22335a','#18223a','#e5e0d6','#15181f','#e5e0d6'],BANDS=Array(6).fill('#18223a'),TONE={225:'#846536',255:'#74462f',274:'#4b2a3b',295:'#22335a'};
const PICK=[['Gold',225,'GO','LD'],['Bronze',255,'BRO','NZE'],['Purple',274,'PUR','PLE'],['Blue',295,'BL','UE']];

/* ---------- where things sit ---------- */
let W=innerWidth,H=innerHeight,tall=false;
const MM=35.7;/* the case, across the bezel */
function plan(){const a=W/H;tall=a<21/20;if(!tall){const D=Math.min(W*.2315,H*.44),w=D*4.06,x=(W-w)/2;return{D,x,y:H*.445-D/2}}
  const D=Math.min(W*.44,H*.25);return{D,x:Math.max(20,W*.03),y:Math.max(74,H*.09)}}
function fit(n,w,h){const a=w/h,n1=Math.max(1,1.6/a),p=plan(),v=(L,P)=>tall?P:L;switch(n){
  case'hero':return{h:MM*h/p.D,x:p.x+p.D/2-w/2,y:p.y+p.D/2-h/2,strap:!tall};
  case'layers':return v({h:Math.max(66,116/a),x:-w*.005,y:h*.01,roll:-1.9},{h:Math.max(138,62/a),y:-h*.0});
  case'barrel':return v({h:21*n1,x:-w*.22,y:h*.09},{h:Math.max(29,16.5/a),y:-h*.1});
  case'esc':return v({h:13*n1,x:w*.01},{h:Math.max(17,10.5/a),y:h*.13});
  case'heat':return v({h:33*n1,x:-w*.27,y:h*.03},{h:36/a,y:h*.07});
  default:{const d=duo();return{h:MM*h/d.D,y:d.y-h/2,strap:!tall}}}}
/* the last screen: the colour's name stands either side of the watch */
function duo(){return tall?{D:Math.min(W*.56,H*.27),y:H*.4}:{D:Math.min(W*.21,H*.42),y:H*.42}}

/* ---------- the lettering: X, Y and D are drawn, the watch is the O ---------- */
const word=$('#word'),g=word.getContext('2d');let dirty=false;
function letters(m,t){dirty=true;const k=Math.min(devicePixelRatio||1,1.6,2200/W);const w=Math.round(W*k),h=Math.round(H*k);if(word.width!==w||word.height!==h){word.width=w;word.height=h}else{g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,w,h)}
  g.setTransform(k,0,0,k,0,0);g.strokeStyle=g.fillStyle=IVORY;
  if(m==='name'){const p=plan(),D=p.D,q=D*.06,s=D*.235,cut=(x,y,w,f)=>{g.save();g.beginPath();g.rect(x,y,w,D);g.clip();g.translate(x,y);g.lineWidth=s;f();g.restore()};
    const X=(x,y)=>cut(x,y,D*.98,()=>{const w=D*.98,i=s*.68;g.beginPath();g.moveTo(i-D*.1,-D*.13);g.lineTo(w-i+D*.1,D*1.13);g.moveTo(w-i+D*.1,-D*.13);g.lineTo(i-D*.1,D*1.13);g.stroke()});
    const Y=(x,y)=>cut(x,y,D,()=>{const i=s*.68;g.beginPath();g.moveTo(i-D*.1,-D*.125);g.lineTo(D/2,D*.56);g.lineTo(D-i+D*.1,-D*.125);g.moveTo(D/2,D*.5);g.lineTo(D/2,D*1.1);g.stroke()});
    const C=(x,y)=>cut(x,y,D,()=>{const r=D/2-s/2;g.beginPath();g.moveTo(s/2,s/2);g.lineTo(D*.42,s/2);g.arc(D*.42,D/2,r,-Math.PI/2,Math.PI/2);g.lineTo(s/2,D-s/2);g.closePath();g.stroke()});
    if(tall){const c=p.x+D+Math.min(W-2*p.x-2*D,D*.14);X(c,p.y);Y(p.x,p.y+D*1.12);C(c,p.y+D*1.12)}else{let x=p.x+D+q;X(x,p.y);x+=D*.98+q;Y(x,p.y);x+=D+q;C(x,p.y)}}
  else{const pad=Math.max(20,W*.03);
    if(m==='hours')tall?set(t,pad,H*.68,W-2*pad,H*.2,'70H'):set(t,W*.46,H*.2,W*.54-pad,H*.6,'70H');
    else if(m==='tick')set(t,pad,H*(tall?.16:.17),W-2*pad,H*(tall?.3:.66));
    else if(m==='num')tall?set(t+'°',pad,H*.11,W-2*pad,H*.2,'295°'):set(t+'°',W*.4,H*.13,W*.6-pad,H*.54,'295°');
    else if(m==='tone'){const p=PICK.find(x=>x[1]===t)||PICK[3],d=duo();if(tall)set(p[0].toUpperCase(),pad,H*.1,W-2*pad,H*.14);else{const gap=d.D*1.36,w=(W-gap)/2-pad,h=H*.4,y=d.y-h/2;/* both halves take the height of the tighter one */const m1=Math.min(set(p[2],0,0,w,h,'',1),set(p[3],0,0,w,h,'',1)),y1=d.y-m1/2;set(p[2],pad,y1,w,m1);set(p[3],W/2+gap/2,y1,w,m1)}}}}
/* fill a box with a word: the typeface's own width axis does most of the work, a small stretch the rest */
const WD=['extra-condensed','condensed','semi-condensed','normal','semi-expanded','expanded'];
function set(t,x,y,w,h,ref,dry){const cap=.686;let best=null;for(const s of WD){g.font='800 100px Archivo';g.fontStretch=s;const q=g.measureText(ref||t),iw=ref?q.width:q.actualBoundingBoxRight+q.actualBoundingBoxLeft,sx=w/(iw*h/(100*cap)),e=Math.abs(Math.log(sx));if(!best||e<best.e)best={s,sx,e}}
  let H1=h,sx=cl(best.sx,.86,1.16);if(best.sx<.86)H1=h*best.sx/.86;if(dry)return H1;const z=H1/cap;g.save();g.font=`800 ${z}px Archivo`;g.fontStretch=best.s;const q=g.measureText(t);if(ref){const c0=g.measureText('0').width,cw=[...t].map(c=>/\d/.test(c)?c0:g.measureText(c).width),tot=cw.reduce((a,b)=>a+b,0);g.translate(x,y+(h-H1)/2+H1);g.scale(sx,1);g.textBaseline='alphabetic';g.textAlign='center';let u=w/sx-tot;[...t].forEach((c,i)=>{g.fillText(c,u+cw[i]/2,0);u+=cw[i]});g.restore();return}g.translate(x,y+(h-H1)/2+H1);g.scale(sx,1);g.textBaseline='alphabetic';g.textAlign='left';const span=w/sx,ink=q.actualBoundingBoxRight+q.actualBoundingBoxLeft;g.fillText(t,q.actualBoundingBoxLeft+(ref?span-ink:(span-ink)/2),0);g.restore()}

/* ---------- where the reader is ---------- */
let L3=null,sp=0,ex=0,heatK=0,wander=null,temper=295,rect=[],here=0;
function where(){rect=secs.map(s=>s.getBoundingClientRect());let p=0;for(let i=1;i<rect.length;i++){const m=cl((H-rect[i].top)/H);if(m>(here>=i?.42:.5))p=i}here=p;
  /* the stack comes apart while its section is held */
  const a=rect[IX.layers];ex=cl((H*.4-a.top)/(H*1.0));const f=rect[IX.heat];heatK=cl((-H*.05-f.top)/(f.height-H*1.55));return p}
const heatNow=()=>wander??lp(20,295,heatK**.55);
const mix=(a,b,k)=>{const A=hex(a),B=hex(b);return toHex(A.map((v,i)=>lp(v,B[i],k)))};
/* one ground at a time. The next one rises in six bands over the last, so colours never blend into grey */
const GR=()=>[...GROUND,tone],seg=p=>{const i=Math.min(GROUND.length-1,Math.max(0,Math.floor(p)));return[i,cl(p-i)]},wipe=k=>cl((k-.06)/.62);
const ground=p=>{const G=GR(),[i,k]=seg(p);return i===0?mix(G[0],G[1],k):i===1?(k>.02?G[2]:G[1]):wipe(k)<1?G[i]:G[i+1]};
const shown=(p,at=tall?.42:.93)=>{const G=GR(),[i,k]=seg(p);return i===0?mix(G[0],G[1],k):wipe(k)<at?(i===1?G[1]:G[i]):G[i+1]};
let bandKey='',logoC='';function bands(p){const lc=lum(hex(shown(p,tall?.2:.5)))>.3?INK:IVORY;if(lc!==logoC){logoC=lc;$('#logo').style.color=lc}if(!L3)return;const G=GR(),[i,k]=seg(p),U=L3.U,c=i<2?BANDS:Array(6).fill(G[i+1]),key=c.join();if(key!==bandKey){bandKey=key;c.forEach((x,n)=>U.uBd.value[n].set(...unfilm(x)));L3.wake()}
  const w=wipe(k);if(i===0)U.uBv.value.set(0,0,0);else if(i===1)U.uBv.value.set(1,w,tall?1:0);else U.uBv.value.set(w<1?w:0,0,tall?1:0)}
let tone=TONE[295];

let ink='',wc=unfilm(IVORY),lastBg='',lastW='',lastTop='',lastAir='';
function paintGround(c,top=c,air=c){const l=lum(hex(top)),dark=l>.3;if((dark?'k':'w')!==ink){ink=dark?'k':'w';root.style.setProperty('--ink',dark?INK:IVORY);root.style.setProperty('--on',dark?IVORY:INK)}
  if(c!==lastBg){lastBg=c;if(L3){L3.M.bg=unfilm(c);L3.wake()}}
  if(top!==lastTop){lastTop=top;root.style.setProperty('--bg',top)}
  if(air!==lastAir&&L3){lastAir=air;{const q=lin(hex(air)),m=Math.max(...q);L3.M.tint=q.map(v=>+lp(1,v/m,.28).toFixed(2));L3.wake()}}
  if(L3){const i=Math.round(sp),w=i===2?GROUND[0]:i===4?at(heatNow()).hex:IVORY;if(w!==lastW){lastW=w;wc=unfilm(w);L3.wake()}L3.U.uWc.value.setRGB(...wc)}}

/* leaving the exploded view, everything but the barrel and the wheels sinks into the ground */
function guide(){L3.light(sp>1.02&&sp<1.75?'keep':null)}

/* ---------- controls ---------- */
let wind=.17;
const inFire=p=>p>3.4&&p<4.6;
const rateOf=()=>sp>2.5&&sp<3.5?.7:1;
const deg=$('#deg');deg.addEventListener('input',()=>{wander=+deg.value;const p=PICK.reduce((a,b)=>Math.abs(b[1]-wander)<Math.abs(a[1]-wander)?b:a);if(wander>=200&&wander<=303)choose(p[1])});
$('#sw').innerHTML=PICK.map(([n,t])=>`<label style="--c:${TONE[t]}"><input type="radio" name="tone" id="t${t}" value="${t}" aria-label="${n}, ${t} °C"${t===295?' checked':''}><i></i></label>`).join('');
function choose(t){temper=t;const r=$('#t'+t);if(r)r.checked=true}
$('#sw').addEventListener('change',e=>{temper=+e.target.value;$('#said').textContent=''});
$('#form').addEventListener('submit',e=>{e.preventDefault();const m=$('#em'),s=$('#said');if(!/^\S+@\S+\.\S+$/.test(m.value)){s.textContent='Check the email and try again.';m.focus();return}s.textContent='Lovely choice. This is a concept, so nothing was sent.'});
/* the tick itself, made on the spot */
let au=null,on=false,beat=0;$('#snd').addEventListener('click',e=>{on=!on;if(on){au=au||new(self.AudioContext||self.webkitAudioContext)();au.resume().catch(()=>{})}e.currentTarget.setAttribute('aria-pressed',on)});
function click(odd){const t=au.currentTime,b=au.createBuffer(1,au.sampleRate*.05,au.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++){const s=i/au.sampleRate;d[i]=(Math.random()*2-1)*Math.exp(-s*380)+.5*Math.sin(s*6.283*(odd?4100:3500))*Math.exp(-s*210)+(s>.012?.5*(Math.random()*2-1)*Math.exp(-(s-.012)*500):0)}const n=au.createBufferSource(),f=au.createBiquadFilter(),v=au.createGain();n.buffer=b;f.type='highpass';f.frequency.value=1800;v.gain.value=sp>2.5&&sp<3.5?.4:.12;n.connect(f).connect(v).connect(au.destination);n.start(t)}

/* ---------- turning it ---------- */
const cv=$('#gl');{let id=null,x=0,y=0,t=0;cv.addEventListener('pointerdown',e=>{if(!L3||e.button)return;id=e.pointerId;x=e.clientX;y=e.clientY;t=e.timeStamp;L3.st.held=true;L3.st.vy=0;cv.classList.add('held');if(e.pointerType==='mouse')cv.setPointerCapture(id)});
 cv.addEventListener('pointermove',e=>{if(e.pointerId!==id)return;const s=L3.st,roll=names[Math.round(sp)]==='layers'&&!tall,dx=roll?-(e.clientY-y):e.clientX-x,dy=roll?e.clientX-x:e.clientY-y,k=.0065;s.tyaw+=dx*k;if(e.pointerType==='mouse')s.tpit=cl(s.tpit+dy*k*.6,-.8,.8);s.vy+=(dx*k/Math.max(.004,(e.timeStamp-t)/1000)-s.vy)*.35;x=e.clientX;y=e.clientY;t=e.timeStamp;L3.wake()});
 const up=e=>{if(e.pointerId!==id)return;id=null;L3.st.held=false;if(reduce||e.timeStamp-t>70)L3.st.vy=0;L3.st.vy=cl(L3.st.vy,-8,8);cv.classList.remove('held')};['pointerup','pointercancel','lostpointercapture'].forEach(n=>cv.addEventListener(n,up))}
let mx=0,my=0;if(!reduce&&matchMedia('(hover:hover)').matches)addEventListener('pointermove',e=>{mx=e.clientX/W*2-1;my=e.clientY/H*2-1},{passive:true});

/* ---------- every frame ---------- */
let load=0,loadS=0,last=0,intro=-1,flat=false,still='';
function frame(t){requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(t-last)/1000));last=t;const goal=where();
  if(!L3){loadS+=(load-loadS)*(1-Math.exp(-dt*3));sp=goal;paintGround(flat||goal>.02?ground(goal):mix('#15181f',GROUND[0],loadS));const T=heatNow();$('#heat').textContent=Math.round(lp(20,295,loadS))+'°';if(flat){const n=names[Math.round(goal)];if(n!==still){still=n;$('#still').src=`img/${n}.webp`}}lettersFor(goal,T);edge(goal);word.style.opacity=flat?0:1;word.style.filter='';return}
  const M=L3.M;sp=M.sp;L3.to(goal);if(M.ex!==ex){const k=reduce?1:1-Math.exp(-dt*9);M.ex=Math.abs(ex-M.ex)<.0006?ex:M.ex+(ex-M.ex)*k;L3.wake()}
  if(intro>=0){intro+=dt/2.3;const k=cl(intro);M.open=goal>.4?0:(1-k)**3.2;if(k>=1||goal>.4){M.open=0;intro=-1}L3.wake()}
  const T=heatNow();{const to=TONE[temper];tone=mix(tone,to,1-Math.exp(-dt*7));if(hex(tone).every((v,i)=>Math.abs(v-hex(to)[i])<3))tone=to}{const G=GR(),[i,k]=seg(sp);paintGround(ground(sp),shown(sp),mix(G[i],G[i+1],ss(k)))}bands(sp);L3.heat(at(inFire(sp)?T:temper).metal);
  if(inFire(sp)&&wander==null)deg.value=T;
  M.mx+=(mx-M.mx)*(1-Math.exp(-dt*4));M.my+=(my-M.my)*(1-Math.exp(-dt*4));if(Math.abs(mx-M.mx)+Math.abs(my-M.my)>.002)L3.wake();
  guide();{const b=rect[IX.barrel],w=lp(.17,1,ss(cl((H*.1-b.top)/(b.height-H*1.3))));if(w!==wind){M.wind=wind=w;L3.wake()}}M.rate=rateOf();
  lettersFor(sp,T);if(M.beat!==beat){beat=M.beat;if(on&&!document.hidden)click(beat&1)}
  edge(sp)}
const panes=secs.map(s=>s.querySelector('.in')),pv=[];function edge(p){panes.forEach((e,i)=>{const v=+cl((.24-Math.abs(p-i))/.16).toFixed(2);if(v!==pv[i]){pv[i]=v;e.style.opacity=v;e.style.visibility=v?'visible':'hidden'}});const c=document.body.classList;c.toggle('past',p>.35);}
let key='';
function lettersFor(p,T){const u=L3&&L3.U,i=Math.round(p),d=Math.abs(p-i),env=cl((.4-d)/.2);let m='name',t='',a=env;
  if(i===1)a=0;else if(i===2){m='hours';t=Math.round(wind*70)+'H'}else if(i===3){m='tick';t='TICK'}else if(i===4){m='num';t=Math.round(T)}else if(i===5){m='tone';t=temper}
  if(a>.004&&key!==m+t){key=m+t;letters(m,t)}
  if(u){u.uWs.value.set(a,i?0:ss(cl(p/.5))*.5,9,0);
    if(dirty){dirty=false;tex.needsUpdate=true;L3.wake()}}}
let tex=null,laid=false;
function resize(){const nw=innerWidth,nh=cv.clientHeight||innerHeight;if(nw===W&&nh===H&&laid)return;laid=true;W=nw;H=nh;const p=plan(),h=$('#heat');h.style.left=p.x+p.D/2+'px';h.style.top=p.y+p.D/2+'px';if(L3){if(tex){tex.dispose()}L3.size(W,H)}key='';lettersFor(sp,heatNow())}
addEventListener('resize',resize);resize();requestAnimationFrame(frame);document.fonts.load('800 40px Archivo').then(()=>{key=''});
$$('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{const s=$(a.getAttribute('href'));if(!s)return;e.preventDefault();const go=()=>{scrollTo({top:s.id==='reserve'?document.documentElement.scrollHeight:s.getBoundingClientRect().top+scrollY,behavior:'instant'});if(L3){const p=where();sp=p;L3.to(p,true);L3.M.ex=ex}};
  if(reduce||!L3)return go();root.classList.add('cut');setTimeout(()=>{go();setTimeout(()=>root.classList.remove('cut'),140)},220)}));

/* ---------- bring in the live watch; without WebGL, still pictures carry the page ---------- */
(async()=>{try{if(location.hash==='#flat')throw Error('flat');load=.08;const[{create},T]=await Promise.all([import('./live.js'),import('three')]);load=.2;
  const l=await create(cv,names,{fit,progress:v=>{load=Math.max(load,.2+v*.8)}});tex=new T.CanvasTexture(word);tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;tex.colorSpace=T.NoColorSpace;l.U.uWord.value=tex;
  if(!reduce&&where()<.4)await new Promise(r=>{const t0=performance.now(),f=()=>loadS>.985||performance.now()-t0>1600?r():setTimeout(f,40);f()});
  L3=l;l.M.run=!reduce;l.M.wind=wind;l.to(where(),true);l.M.ex=ex;l.size(W,H);if(!reduce&&where()<.4){intro=0;l.M.open=1}dirty=true;lastBg=lastTop=lastAir='';{const q=l.M.sp;paintGround(ground(q),shown(q),ground(q));bands(q)};lettersFor(l.M.sp,heatNow());l.draw(.016);l.start();root.classList.add('live')}
 catch(e){console.warn('Live view unavailable',e);flat=true;root.classList.add('flat');$('#still').hidden=false;}})();
cv.addEventListener('webglcontextlost',e=>{e.preventDefault()});
