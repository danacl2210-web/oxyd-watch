/* The live watch: one model from the first section to the last. Scrolling carries the camera, the lights and every layer from one arrangement to the next. */
import * as T from 'three';
import {Studio,gather,backdropMesh,quiet,Lens,U} from './engine.js';
import {build,print,EPH,BAR} from './parts.js';
const TAU=Math.PI*2,D2R=Math.PI/180,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lp=(a,b,t)=>a+(b-a)*t,l3=(a,b,t)=>a.map((v,i)=>lp(v,b[i],t)),ss=t=>t*t*(3-2*t);
const DATA={"S":{"watch":{"L":["crystal","case","strap","hands","dial","motion","plate","barrel","lid","train","esc","balance","bridges","rotor","back"],"at":[1,-1,0],"az":-15.6,"el":66,"H":66,"lens":128,"rad":1.6,"focus":[0,-8,2.7],"hero":1},"case":{"L":["crystal","case","strap","hands","dial","motion","plate","barrel","lid","train","esc","balance","bridges","rotor","back"],"at":[8.5,-11.5,0.6],"az":-34,"el":36,"H":28,"rad":1.5,"focus":[9.5,-13.5,3]},"dial":{"L":["dial"],"at":[2.2,-6.2,2.6],"az":24,"el":40,"H":15,"rad":1.3,"focus":[1.8,-6.4,2.7]},"hands":{"L":["dial","hands"],"at":[0.4,1.2,3.2],"az":-24,"el":34,"H":17,"rad":1.3,"focus":[0,0,3.5]},"under":{"L":["plate","motion"],"at":[5.4,0.6,1.2],"az":-34,"el":42,"H":22,"rad":1.3,"focus":[4.6,0.6,1.6]},"plate":{"L":["plate"],"at":[0,-1.5,0.6],"az":18,"el":54,"H":33,"rad":1.2,"focus":[0,-4,1]},"barrel":{"f":1,"L":["plate","barrel","train"],"at":[-3.5,6.0,-2],"az":20,"el":50,"H":17,"rad":1.2,"focus":[-3.5,7.5,-2.4]},"train":{"f":1,"L":["plate","barrel","lid","train","esc"],"at":[0.2,-2.2,-1.4],"az":-64,"el":44,"H":19,"rad":1.2,"focus":[1.5,-3,-1.6]},"esc":{"f":1,"L":["plate","esc"],"at":[-5.2,-6.9,-1.35],"az":-112,"el":50,"H":11,"rad":1.0,"focus":[-4.4,-7.6,-1.3]},"balance":{"f":1,"L":["plate","esc","balance"],"drop":["escw"],"at":[-7.1000000000000005,-3.8,-2.4],"az":-226,"el":44,"H":13,"rad":1.2,"focus":[-7.4,-3.5,-3.3]},"bridges":{"f":1,"L":["plate","barrel","lid","train","esc","balance","bridges"],"at":[-4.6,-1.4,-3.8],"az":-19.5,"el":41.4,"H":21,"rad":1.6,"focus":[-6.6,-3.0,-4.1]},"rotor":{"f":1,"L":["plate","barrel","lid","train","esc","balance","bridges","rotor"],"at":[0,0.5,-4],"az":22,"el":48,"H":37,"rad":1.6,"focus":[0,3,-6]},"back":{"f":1,"L":["crystal","case","hands","dial","motion","plate","barrel","lid","train","esc","balance","bridges","rotor","back"],"at":[8.5,-9.5,-5.6],"az":30,"el":38,"H":25,"rad":1.5,"focus":[9,-10.5,-6.4]},"layers":{"L":["crystal","case","hands","dial","motion","plate","barrel","lid","train","esc","balance","bridges","rotor","back"],"at":[0,0,-5],"az":-24,"el":17,"H":104,"lens":150,"rad":0.9,"focus":[0,0,0],"k":2.6,"ke":15,"ka":16,"key":1.9,"sd":2.4},"end":{"f":1,"L":["crystal","case","strap","hands","dial","motion","plate","barrel","lid","train","esc","balance","bridges","rotor","back"],"at":[0,-1,-3],"az":15,"el":64,"H":66,"lens":128,"rad":1.6,"focus":[0,4,-6],"hero":1}},"X":{"crystal":37,"case":24,"hands":6.5,"dial":1,"motion":-3.5,"plate":-9,"barrel":-14.5,"lid":-17,"train":-20.5,"esc":-24.5,"balance":-28,"bridges":-33.5,"rotor":-40.5,"back":-47},"P3":{"layers":{"Sapphire crystal":["crystal",[14,-7,3.4]],"Case":["case",[16.5,-8,0]],"Hands":["hands",[4,3,3.3]],"Dial":["dial",[13.2,-7,2.4]],"Mainplate":["plate",[12.5,-5,0.5]],"Mainspring barrel":["barrel",[-8.6,3.5,-2]],"Gear train":["train",[7,-6,-1.2]],"Escapement":["esc",[-1.3,-9.6,-1.2]],"Balance":["balance",[-11.2,-4.5,-2.7]],"Bridges":["bridges",[9.4,3,-3.6]],"Rotor":["rotor",[11,-3,-5.6]],"Caseback":["back",[16.6,-7,-6.4]]},"case":{"Sapphire crystal":["crystal",[3,-14.4,3.6]],"Lug":["case",[11.7,-22,-0.6]]},"dial":{"Guilloch\u00e9":["dial",[5.2,-5.2,2.6]],"Small seconds":["dial",[-1.6,-8.2,2.45]],"Minute track":["dial",[2.6,-13.7,2.65]]},"hands":{"Blued steel":["hands",[6.4,5.4,3.55]]},"under":{"Cannon pinion":["motion",[0,0,3.3]],"Hour wheel":["motion",[-1.5,-1.5,1.9]],"Minute wheel":["motion",[4.0,4.2,1.5]],"Stem":["motion",[14.5,0,1.3]],"Setting lever":null},"plate":{"Perlage":["plate",[-9,-3,1]]},"barrel":{"Mainspring":["barrel",[-0.8999999999999999,3.4,-2.35]],"Barrel":["barrel",[-9.2,4.8,-2.45]],"Arbor":["barrel",[-3.5,6.0,-3.6]]},"train":{"Barrel":["lid",[-5.5,7.0,-2.7]],"Centre wheel":["train",[3.9,2.0,-0.52]],"Third wheel":["train",[6.640000000000001,-2.6900000000000004,-1.3]],"Fourth wheel":["train",[1.0,-10.2,-2.1]]},"esc":{"Escape wheel":["esc",[-1.4100000000000001,-9.55,-1.4]],"Ruby pallets":["esc",[-5.55,-8.25,-1.45]],"Lever":["esc",[-6.07297513540353,-5.40280600330486,-1.4]],"Roller":["esc",[-7.0,-3.9,-1.8]]},"balance":{"Balance wheel":["balance",[-11.3,-2.6,-2.98]],"Hairspring":["balance",[-8.6,-6.0,-3.4]],"Timing weight":["balance",[-3.741437051255305,-1.9845736078342444,-3.2]],"Lever":["esc",[-4.57297513540353,-7.30280600330486,-1.5]]},"bridges":{"Balance cock":["bridges",[-10,-4.8,-4.1]],"C\u00f4tes de Gen\u00e8ve":["bridges",[1.5,-3.4,-4.1]],"Ratchet wheel":["bridges",[-3.5,8.2,-4.6]]},"rotor":{"Rotor":["rotor",[5,10.5,-6]]},"back":{"Caseback screw":["back",[13.7,-7.9,-6.6]]}}};
const {S,X,P3}=DATA;
/* this site's own arrangements */
S.hero={...S.watch,at:[0,0,0],az:0,el:86,H:93,focus:[0,0,2.7]};
S.layers={...S.layers,at:[0,0,-5],el:21,az:-30,sd:3,key:2.4};
S.dial={...S.dial,at:[0,-3.4,2.6],az:20,el:44,H:24,focus:[.6,-5,2.7]};
S.heat={...S.hands,L:['dial','hands'],at:[0,.6,3],az:-22,el:46,H:26,rad:1.1};
S.barrel={...S.barrel,L:['barrel','train'],az:-52,el:46};S.esc={...S.esc,L:['esc'],el:46};
Object.assign(P3.layers,{'Sapphire crystal':['crystal',[-14,-7,3.4]],Case:['case',[-16.9,-6,0]],Dial:['dial',[-13.4,-6.6,2.4]],Escapement:['esc',[-5.4,-7.6,-1.3]],Balance:['balance',[-3.5,-4.2,-2.7]],Rotor:['rotor',[0,12.4,-5.9]],Caseback:['back',[-15.9,-5.6,-6.4]]});
S.final={...S.hero};
/* layers from the front of the watch to the back */
const LL=['crystal','case','strap','hands','dial','motion','plate','barrel','lid','train','esc','balance','bridges','rotor','back'];
/* which materials make up each part named in the text: kind|part, either side may be * */
const KEY={crystal:'*|crystal',lugs:'*|lugs',crown:'*|crown',hands:'*|hands',dial:'*|dial *|numerals','dial:numerals':'*|numerals','dial:sec':'azure|dial dark|dial','dial:guilloche':'dial|dial','dial:track':'dial|dial dark|dial',plate:'*|plate',
 'motion:cannon':'*|cannon','motion:minw':'*|minw','motion:minp':'polish|minw','motion:hourw':'*|hourw','motion:stem':'*|stem','motion:lever':'*|lever','motion:kp':'*|stem',barrel:'*|barrel *|arbor *|mainspring',train:'*|w1 *|w3 *|w4',esc:'*|escw *|fork *|stones *|roller','esc:pallets':'*|stones',
 balance:'*|balance *|hairspring *|weights','bridges:cotes':'stripe|*',bridges:'*|barrelbridge *|trainbridge *|palletbridge *|cock *|ratchet *|crownwheels *|click',rotor:'*|rotor *|rim *|bearing *|reversers',back:'*|back *|backglass'};
KEY.case='*|case *|lugs *|crown';KEY.keep='*|barrel *|arbor *|mainspring *|w1 *|w3 *|w4';KEY.movement=['plate','barrel','train','esc','balance','bridges'].map(k=>KEY[k]).join(' ')+' *|setw *|cannon *|minw *|hourw *|stem *|lever *|yoke';


/* o.fit(name,W,H) says how many millimetres tall the view is, where the subject sits, and how far the camera is tipped on its side */
export async function create(cv,names,o){const say=o.progress||(()=>{}),rest=()=>new Promise(r=>setTimeout(r,16));let FT=[];
say(.05);await rest();const R=new T.WebGLRenderer({canvas:cv,antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.VSMShadowMap;R.autoClear=false;R.setPixelRatio(1);
/* nearest first, so hidden metal is never shaded; and shadows are only redrawn when something has moved enough to change them */
R.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||a.z-b.z||a.id-b.id);R.shadowMap.autoUpdate=false;
const scene=new T.Scene(),lens=new Lens(R),room=new Studio(R),cam=new T.PerspectiveCamera(10,1,1,2000);cam.up.set(0,0,1);
say(.2);await rest();
scene.add(backdropMesh());const {root,LY,N,m}=build();print(N,m,R.capabilities.getMaxAnisotropy());
say(.5);await rest();const turn=new T.Group();turn.add(root);scene.add(turn);
const key=new T.DirectionalLight('#ffffff',1);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0008;key.shadow.normalBias=.02;key.shadow.radius=26;key.shadow.blurSamples=25;scene.add(key,key.target);
const table=new T.Mesh(new T.PlaneGeometry(900,900),new T.ShadowMaterial({opacity:.3,color:'#1a1a1c'}));table.receiveShadow=true;quiet(table.material);Object.assign(table.material,{blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor});scene.add(table);
lens.pF.uniforms.look.value.set(1.2,0,1.1);root.traverse(o=>{if(o.isMesh)for(const m of[].concat(o.material))if(m&&!m.transparent&&m.defines){m.defines.OPAQUE='';if(/\|(balance|hairspring|weights|escw|fork|stones|roller|rotor|rim|bearing|reversers|bw)\b/.test(m.name))m.defines.MOVES=''}});
const mats=new Map();root.traverse(o=>{if(o.isMesh)for(const q of[].concat(o.material))if(q&&q.name&&q.userData.u)mats.set(q.name.split('{')[0]+'#'+q.uuid,q)});const dim=new Map([...mats.values()].map(q=>[q,{v:1,to:1,s:0}]));
/* rings: a pattern cut into one piece can be picked out by how far it is from the centre */
const RING={'dial:sec':[-1,3.5,-7],'dial:guilloche':[0,9.36],'dial:track':[13.55,14.75]},ring={v:0,to:0,s:0},hov={v:0,to:0,s:0},dialM=[...mats].filter(([n])=>/^(dial|dark)\|dial/.test(n)).map(x=>x[1]);
const away=[...mats].filter(([n])=>/\|(case|dial|plate)\b/.test(n)).map(x=>x[1]),gone1=()=>away.reduce((a,q)=>Math.max(a,dim.get(q).v),0);
let hot=null;function light(k){if(k===hot)return;hot=k;const want=k&&KEY[k]&&KEY[k].split(' ').map(s=>s.split('|'));for(const[n,q]of mats){const[a,b]=n.split('#')[0].split('|');dim.get(q).to=!want||want.some(([x,y])=>(x==='*'||x===a)&&(y==='*'||y===b))?1:0}
  hov.to=want?1:0;ring.to=RING[k]?1:0;if(RING[k])for(const m of dialM){m.userData.u.uRing.value.x=RING[k][0]||-1;m.userData.u.uRing.value.y=RING[k][1];m.userData.u.uRc.value.y=RING[k][2]||0}wake()}
/* everything fades on one critically damped spring: it eases in, keeps its momentum if you change your mind, and all parts arrive together */
const spring=(d,dt)=>{if(d.v===d.to&&!d.s)return false;const w=13,n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){d.s+=(w*w*(d.to-d.v)-2*w*d.s)*h;d.v+=d.s*h}if(Math.abs(d.v-d.to)<.002&&Math.abs(d.s)<.02){d.v=d.to;d.s=0}return true};

/* ---------- the arrangements ---------- */
const st={yaw:0,pit:0,zoom:1,tyaw:0,tpit:0,tzoom:1,vy:0,px:0,py:0,tpx:0,tpy:0};
const M={sim:0,run:true,rate:1,wind:.42,ex:0,rot:0,sp:0,open:0,mx:0,my:0,bg:[.1,.1,.1],tint:[1,1,1],beat:0};
const ORD={crystal:0,back:0,case:.06,rotor:.08,hands:.14,bridges:.16,dial:.2,balance:.22,motion:.26,esc:.28,train:.32,lid:.34,barrel:.35,plate:.3};
const gone=(k,u)=>{const x=cl((u-(ORD[k]||0))/.62);return x*x*x*(x*(6*x-15)+10)};
const rv=(x,y,z,a)=>[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a),z];
/* every shot in one common form: the camera sits still in its own frame and the watch turns to face it, so the lights come along */
let prev=null;const SH=names.map(n=>{const c=S[n],f=c.f?1:0,el=c.el*D2R;let bs;
  if(c.hero){const r=15.6*D2R;bs=[{p:rv(-85,80,130,r),sx:190,sy:130,e:7.5,f:.72},{p:rv(-110,20,45,r),sx:40,sy:120,e:0,f:.8},{p:rv(150,30,70,r),sx:60,sy:170,e:3.4,f:.7},{p:rv(-10,-170,90,r),sx:190,sy:50,e:1.5,f:.6}]}
  else{const r=19.5*D2R,k=c.k||Math.max(1,c.H/24),ke=(c.ke??c.el-9)*D2R,ka=(c.ka??30)*D2R,sd=c.sd||1,p=(a,b,d)=>rv(a,b,d,r).map(v=>v*k);bs=[{p:p(141*Math.sin(ka)*Math.cos(ke),141*Math.cos(ka)*Math.cos(ke),141*Math.sin(ke)),sx:110*k,sy:80*k,e:c.key??2.6,f:.94},{p:p(-110,20,45),sx:40*k,sy:120*k,e:3.2*sd,f:.8},{p:p(150,30,70),sx:60*k,sy:170*k,e:0,f:.7},{p:p(20,-120,40),sx:150*k,sy:30*k,e:1.4*sd,f:.7}]}
  /* the paper lies just under the lowest point of what rests on it */
  let fl=58.3;if(n!=='layers'){for(const k in LY){LY[k].visible=c.L.includes(k);LY[k].position.set(0,0,0)}root.rotation.set(f*Math.PI,0,0);root.position.set(0,0,0);root.updateMatrixWorld(true);const bx=new T.Box3();root.traverseVisible(o=>{if(o.isMesh&&!/coil|hair/.test([].concat(o.material)[0]?.name||''))bx.expandByObject(o)});fl=-(bx.min.z-(f?-c.at[2]:c.at[2]))+.02}
  /* turn the short way round from the shot before */
  let az=c.az*D2R;if(prev!=null)az-=Math.round((az-prev)/TAU)*TAU;prev=az;
  return{n,f,az,el,H:c.H,L:c.lens||165,rad:c.rad,at:c.at,focus:c.focus,set:new Set(c.L),bs,fl,pool:gather(bs,fl,.192),bg:c.hero?1.02:.86,room:141*(c.hero?1.15:c.k||Math.max(1,c.H/24)),mir:/watch|case|back|end|layers/.test(n)?0:1,sh:Math.max(9,c.H*(n==='layers'?.62:.75)),sr:c.L.includes('case')&&n!=='layers'?17:6}});
root.rotation.set(0,0,0);

/* ---------- clockwork: the same lever escapement, train, spring and rotor, worked out from one number ---------- */
const HR=-304*D2R,MN=-50*D2R,SC=-200*D2R,cr=fm=>{};
const mw0=N.minw.userData.a,hw0=N.hourw.userData.a;
function clock(){const ph=TAU*M.sim,n=Math.floor(ph/Math.PI+.5),x=ph-n*Math.PI,A=3.6,s=Math.sin(x),th=(n%2?-1:1)*A*s;
  N.bw.rotation.z=N.roller.rotation.z=th;U.uTh.value=th;N.fork.rotation.z=.17*cl(th/.4,-1,1);
  const E=-((M.beat=n)+cl((A*s/.4+1)/2)-.5)*(TAU/30);N.escw.rotation.z=E+EPH;const r4=-E*6/96,r3=-r4*10/75,r1=-r3*10/80;N.w4.rotation.z=r4;N.w3.rotation.z=r3;N.w1.rotation.z=r1;N.barrel.rotation.z=N.lid.rotation.z=-r1*12/72;
  /* the hands are geared to the same train: a turn of the fourth wheel is a minute */
  N.sec.rotation.z=SC+r4;const fm=MN+r4/60;N.min.rotation.z=N.cannon.rotation.z=fm;N.hour.rotation.z=HR+r4/720;N.minw.rotation.z=mw0-fm/3;N.hourw.rotation.z=hw0-N.minw.rotation.z/4;
  const w=.06+.9*M.wind,a=u=>13.69+(1.82-13.69)*u,R1=u=>Math.sqrt(a(u)+11.8)-Math.sqrt(a(u));U.uWind.value=w;const wa=-TAU*(R1(w)-R1(.55))/.15;N.arbor.rotation.z=N.barrel.rotation.z*0+wa;N.ratchet.rotation.z=wa;N.iwheel.rotation.z=-wa*60/32;N.crownw.rotation.z=wa*60/26;
  const d=M.rot-(clock.r||0);clock.r=M.rot;N.rot.rotation.z=M.rot;N.rev0.rotation.z-=d*20/38;N.rev1.rotation.z+=d*20/38;N.redw.rotation.z-=Math.abs(d)*20/38*12/38}

/* a layer that isn't in the next arrangement lifts out of the picture, the outermost first; one that is needed comes in from where it left */
function travel(A,B,k,H){for(let i=0;i<LL.length;i++){const n=LL[i],g=LY[n],a=A.set.has(n),b=B.set.has(n),dir=i<6?1:-1;g.visible=a||b;if(!g.visible)continue;
  const za=A.n==='layers'&&X[n]?X[n]*gone(n,M.ex):0,zb=B.n==='layers'&&X[n]?X[n]*gone(n,M.ex):0;let z=lp(za,zb,ss(k)),s=0;if(M.open&&A.n==='hero')z+=(X[n]||0)*M.open*2.1*(1-k);
  if(a&&!b&&A.n==='layers'){/* parts that are finished with sink into the ground where they hang, and nothing flies past */z=za;g.visible=k<.12||k<.5&&gone1()>.03}else if(a!==b){const rank=dir>0?i/6:(LL.length-1-i)/9,u=a?k:1-k,t=cl((u*1.45-rank*.45));s=t*t*(1.6-.6*t);if(n!=='strap')z=(a?za:zb)+dir*s*(H*1.25+16);if(t>=.999)g.visible=false}
  if(n==='strap'){g.children.forEach(c=>{if(M.open&&A.n==='hero')s=Math.max(s,M.open*(1-k)*1.4);if(c.isInstancedMesh){c.visible=s<.01;return}c.position.y=(c===g.children[0]?1:-1)*s*80})}
  g.position.set(0,0,z)}}

/* ---------- drawing ---------- */
let awake=0;/* a tall narrow window steps back so the subject still fits across */
const wake=()=>{awake=performance.now()};
const v=new T.Vector3(),ax=new T.Vector3(1,0,0),E=new T.Euler(),B0=new T.Quaternion().setFromAxisAngle(ax,-Math.PI/2),Q=new T.Quaternion(),V4=new T.Vector4(0,0,0,0);
let litT='',W=1,H=1,q=1,cw=1,ch=1,lit=-1,stale=false,tick=0;const hal=(i,b)=>{let f=1,r=0;while(i){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r};
/* a new size wipes the canvas, so it waits until the moment there is a new picture to put in it */
function size(w,h){W=w;H=h;stale=true;FT=SH.map(s=>{const f=o.fit(s.n,w,h);if(f.strap===false)s.set.delete('strap');else if(S[s.n].L.includes('strap'))s.set.add('strap');return{x:0,y:0,roll:0,...f}});wake()}
function fitCanvas(){stale=false;const w=W,h=H,px=Math.min(devicePixelRatio||1,2),k=Math.min(px,Math.sqrt(1.9e6*q/(w*h)));cw=Math.round(w*k);const a=Math.round(w*k),b=Math.round(h*k);if(a===cw&&b===ch)return;cw=a;ch=b;R.setSize(cw,ch,false);lens.size(cw,ch)}
function draw(dt,still=false){if(stale)fitCanvas();tick++;const n=SH.length-1,sp=cl(M.sp,0,n),i=Math.min(n-1,Math.floor(sp)),A=SH[i],B=SH[i+1],k=sp-i,e=ss(k);
  const fa=FT[i],fb=FT[i+1],ox=st.px-lp(fa.x,fb.x,e),oy=st.py-lp(fa.y,fb.y,e),roll=lp(fa.roll,fb.roll,e);const Hh=Math.exp(lp(Math.log(fa.h),Math.log(fb.h),e))*(1+.22*Math.sin(Math.PI*k)),L=lp(A.L,B.L,e),D=Hh*L/36/st.zoom,el0=lp(A.el,B.el,e),el=cl(el0+st.pit+M.my*.07,4*D2R,88*D2R),mid=Math.sin(Math.PI*k),at=l3(A.at,B.at,e);
  clock();travel(A,B,k,Hh);
  root.rotation.x=lp(A.f,B.f,e)*Math.PI;v.set(...at).applyEuler(root.rotation);root.position.copy(v).negate();turn.rotation.z=st.yaw+M.mx*.1-lp(A.az,B.az,e);turn.updateMatrixWorld(true);
  cam.position.set(0,-Math.cos(el)*D,Math.sin(el)*D);cam.lookAt(0,0,0);if(roll)cam.rotateZ(roll);cam.near=Math.max(2,D-150);cam.far=D+300;cam.fov=2*Math.atan(18/L)/D2R;cam.aspect=W/H;cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix();cam.updateMatrixWorld(true);
  /* lights */
  const fl=lp(A.fl,B.fl,e)+mid*30,bs=A.bs.map((a,j)=>{const b=B.bs[j];return{p:l3(a.p,b.p,e),sx:lp(a.sx,b.sx,e),sy:lp(a.sy,b.sy,e),e:lp(a.e,b.e,e),f:lp(a.f,b.f,e)}});
  const tt=M.tint.join();if(tt!==litT&&(tick%3===0||still)){litT=tt;lit=-9;room.u.tint.value.set(...M.tint)}if(Math.abs(sp-lit)>1e-4&&(tick&1||M.sp===goal||Math.abs(sp-lit)>.05)){scene.environment=room.light(bs,l3(A.pool,B.pool,e),fl,lp(A.sr,B.sr,e));lit=sp}
  E.setFromQuaternion(Q.setFromAxisAngle(ax,el0-el).premultiply(B0));scene.environmentRotation.set(-E.x,-E.y,-E.z);
  v.set(...bs[0].p).normalize();if(v.z<.5)v.z=.5;key.position.copy(v.normalize()).multiplyScalar(160);const r=lp(A.sh,B.sh,e)*1.35,sc=key.shadow.camera;sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=10;sc.far=360;sc.updateProjectionMatrix();key.intensity=.35;key.shadow.intensity=1-.9*cl(mid*2.2);
  const contact=cl(1-mid*2.4);table.position.z=-lp(A.fl,B.fl,k<.5?0:1);const far=(k<.5?A:B).n==='layers'||M.open>.02;table.visible=contact>.01&&!far;table.material.opacity=.42*contact;
  U.uBgA.value.setRGB(...M.bg.map(v=>v*1.06));U.uBgB.value.setRGB(...M.bg.map(v=>v*.62));U.uBgC.value.set(.5-ox/W,.5+oy/H);U.uRoom.value.set(lp(A.room,B.room,e),fl);{const b=LY.barrel;U.uOc.value.set(BAR[0],BAR[1],b.position.z-LY.plate.position.z-1.75,b.visible?6.05:0)}
  for(const[q,d]of dim)if(spring(d,dt))q.userData.u.uDim.value=cl(d.v);if(spring(ring,dt))for(const m of dialM)m.userData.u.uRing.value.z=cl(ring.v);spring(hov,dt);
  v.set(...l3(A.focus,B.focus,e));root.localToWorld(v);const fz=Math.max(5,-v.applyMatrix4(cam.matrixWorldInverse).z),pxmm=ch/(2*Math.tan(cam.fov*D2R/2)),ap=lp(A.rad,B.rad,e)*pxmm/fz*Math.pow(st.zoom,.35)*(1-mid*.5);
  /* the mat under everything */
  {const F=lens.pF.uniforms,wpp=2*D*Math.tan(cam.fov*D2R/2)/H,lv=Math.log2(wpp*9.5),top=Math.ceil(lv);F.ivp.value.multiplyMatrices(cam.matrixWorld,cam.projectionMatrixInverse);F.mat_.value.set(-lp(A.fl,B.fl,e),2**top,ss(cl(top-lv)),1-.55*cl(hov.v));const c=Math.cos(turn.rotation.z-st.yaw),s=Math.sin(turn.rotation.z-st.yaw),y=root.rotation.x>1.57?-at[1]:at[1];F.slide.value.set(at[0]*c-y*s,at[0]*s+y*c)}
  R.shadowMap.needsUpdate=!still||tick%3===0;
  if(still){const i=lens.n%16+1;cam.setViewOffset(W,H,ox+(hal(i,2)-.5)*W/cw,oy+(hal(i,3)-.5)*H/ch,W,H);cam.updateProjectionMatrix()}
  lens.render(scene,cam,{still,run:M.run,hov:cl(hov.v),mir:lp(A.mir,B.mir,e),rad:2.6*cl(Hh/22,1,2.4),foc:fz,ap:ap*1000/ch,ex:1.2,tm:0,light:1,side:V4});if(still){cam.setViewOffset(W,H,ox,oy,W,H);cam.updateProjectionMatrix()}}
let sv=0,pk='',calm=0,px=0,pw=0,last=0,shown=0,raf=0,on=false,acc=0,cnt=0,cb=null,goal=0;
/* where the browser can time the graphics card, use the spare time for a sharper picture; otherwise only step down when frames run late */
const gl=R.getContext(),tq=gl.getExtension('EXT_disjoint_timer_query_webgl2');let tqs=null,gpu=[],hold=0;
function timed(f){if(!tq||tqs||hold-->0)return f();const Q=gl.createQuery();gl.beginQuery(tq.TIME_ELAPSED_EXT,Q);f();gl.endQuery(tq.TIME_ELAPSED_EXT);tqs=Q}
function poll(){if(!tqs)return;if(!gl.getQueryParameter(tqs,gl.QUERY_RESULT_AVAILABLE))return;const bad=gl.getParameter(tq.GPU_DISJOINT_EXT),ms=gl.getQueryParameter(tqs,gl.QUERY_RESULT)/1e6;gl.deleteQuery(tqs);tqs=null;hold=5;if(bad||!ms)return;gpu.push(ms);if(gpu.length<14)return;const m=gpu.sort((a,b)=>a-b)[9];gpu=[];if(m>10.5&&q>.28){q=Math.max(.28,q*Math.max(.6,8/m));size(W,H)}else if(m<4.6&&q<1.7&&st.held!==true&&M.sp===goal&&calm>1800){q=Math.min(1.7,q*1.25);size(W,H)}}
function loop(t){if(!on){raf=0;return}raf=requestAnimationFrame(loop);const raw=Math.max(0,t-last),dt=Math.min(.05,raw/1000);last=t;
  /* the scroll position leads and the watch follows on a short lead; whatever turn you gave it unwinds as you travel on */
  const was=M.sp;{const w=5.6,n=Math.max(1,Math.ceil(dt/.008)),h=dt/n;for(let i=0;i<n;i++){sv+=(w*w*(goal-M.sp)-2*w*sv)*h;M.sp+=sv*h}if(Math.abs(goal-M.sp)<.0008&&Math.abs(sv)<.01){M.sp=goal;sv=0}}const go=Math.abs(M.sp-was);if(go){const u=Math.exp(-go*5);st.tyaw=Math.round(st.tyaw/TAU)*TAU*(1-u)+st.tyaw*u;st.tpit*=u;st.tpx*=u;st.tpy*=u;st.tzoom=1+(st.tzoom-1)*u;if(go>.002)st.vy=0}
  const k=1-Math.exp(-dt*14);if(!st.held){st.tyaw+=st.vy*dt;st.vy*=Math.exp(-dt*3.2);if(Math.abs(st.vy)<.002)st.vy=0}
  let mv=go;for(const[a,b]of[['yaw','tyaw'],['pit','tpit'],['zoom','tzoom'],['px','tpx'],['py','tpy']]){const d=st[b]-st[a];mv+=Math.abs(d);st[a]+=d*k}
  if(M.run){M.sim+=dt*.625*M.rate;M.rot=Math.sin(t*.00042)*.9}
  let fade=hov.v!==hov.to||hov.s||ring.v!==ring.to;if(!fade)for(const d of dim.values())if(d.v!==d.to||d.s){fade=true;break}
  if(!(M.run||mv>1e-4||fade||t-awake<400))return;const nk=[M.open,M.mx.toFixed(3),M.my.toFixed(3),M.bg,M.tint,U.uWs.value.x.toFixed(3)].join(),still=mv<1e-4&&!fade&&!st.held&&M.ex===px&&M.wind===pw&&nk===pk;px=M.ex;pw=M.wind;pk=nk;calm=still?calm+raw:0;/* nothing but the clockwork is moving: 60 pictures a second are plenty, whatever the screen can do */if(still&&t-shown<12.5)return;shown=t;poll();timed(()=>draw(dt,still));cb&&cb();if(raw<200){acc+=raw;if(++cnt===40){const ms=acc/40;acc=cnt=0;if(ms>(tq?34:26)&&q>.28){q*=.75;size(W,H)}}}}
/* everything is made ready before the watch is shown: every shader is compiled in the background and every part sent to the graphics card, so scrolling never has to stop for one */
async function ready(){size(64,72);fitCanvas();const vis=[];root.traverse(o=>{vis.push([o,o.visible]);o.visible=true});const o0=SH[0];scene.environment=room.light(o0.bs,o0.pool,o0.fl,o0.sr);root.updateMatrixWorld(true);cam.updateMatrixWorld(true);
  R.setRenderTarget(lens.main);const jobs=[R.compileAsync(scene,cam)];
  for(const k in lens)if(lens[k]&&lens[k].isShaderMaterial){R.setRenderTarget(lens[k]===lens.pF?null:lens.mix);lens.q.material=lens[k];jobs.push(R.compileAsync(lens.sc,lens.cam))}
  R.setRenderTarget(null);await Promise.race([Promise.all(jobs),new Promise(r=>setTimeout(r,12000))]);
  R.shadowMap.needsUpdate=true;lens.render(scene,cam,{still:true,hov:0,mir:1,rad:2,foc:300,ap:1,ex:1,tm:0,light:1,side:V4});lens.n=0;for(const[o,v]of vis)o.visible=v;lit=-1}
cv.addEventListener('webglcontextrestored',()=>{lit=-1;wake()});
say(.65);await rest();await ready();say(1);
const blued=[...mats].filter(([n])=>/^blue\|(hands|numerals)/.test(n)).map(x=>x[1]);
return{room,R,scene,light,U,/* the colour of the hands and numerals, as light reflected */heat(c){for(const q of blued)q.color.setRGB(...c);wake()},size,draw,st,M,lens,wake,SH,to(p,now){goal=p;if(now){M.sp=p;sv=0}wake()},home(){st.tyaw=Math.round(st.yaw/TAU)*TAU;st.tpit=0;st.tzoom=1;st.vy=st.tpx=st.tpy=0;wake()},
  start(f){cb=f;on=true;if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}},stop(){on=false},
  at(n,t){const p=P3[n]&&P3[n][t];if(!p)return null;v.set(...p[1]);if(p[0]==='rotor')v.applyAxisAngle(cam.up,M.rot);v.add(LY[p[0]].position);root.localToWorld(v);v.project(cam);return[(v.x+1)/2,(1-v.y)/2]}}}
