/* The watch, part by part. One unit is one millimetre; z runs from the caseback (-) to the crystal (+). */
import * as T from 'three';
import {mat,glass,FIN} from './engine.js';
const TAU=Math.PI*2,D2R=Math.PI/180;

/* ---------- geometry ---------- */
const area=p=>{let a=0;for(let i=0;i<p.length;i++){const q=p[(i+1)%p.length];a+=p[i][0]*q[1]-q[0]*p[i][1]}return a/2};
const clean=p=>p.filter((q,i)=>{const n=p[(i+1)%p.length];return Math.hypot(q[0]-n[0],q[1]-n[1])>1e-4});
class Buf{constructor(){this.p=[[],[],[]];this.n=[[],[],[]]}
  tri(g,a,b,c,na,nb,nc){this.p[g].push(...a,...b,...c);this.n[g].push(...na,...nb,...nc)}
  quad(g,a,b,c,d,na,nb,nc,nd){this.tri(g,a,b,c,na,nb,nc);this.tri(g,a,c,d,na,nc,nd)}
  done(){const G=new T.BufferGeometry();let s=0;this.p.forEach((q,i)=>{if(q.length)G.addGroup(s,q.length/3,i);s+=q.length/3});
    G.setAttribute('position',new T.Float32BufferAttribute(this.p.flat(),3));G.setAttribute('normal',new T.Float32BufferAttribute(this.n.flat(),3));return G}}
/* a plate cut from an outline, with a bevel on both faces. Groups: 0 faces, 1 bevels, 2 edges */
export function prism(outer,holes=[],z0=0,z1=1,bev=.05,o={}){const B=new Buf(),S=o.seg??1,cr=Math.cos((o.crease??38)*D2R);
  const L=[outer,...holes].map((p,i)=>{p=clean(p);const a=area(p);return (i===0?a>0:a<0)?p:p.slice().reverse()});
  const inn=L.map(p=>{const N=p.length,e=p.map((q,i)=>{const n=p[(i+1)%N],dx=n[0]-q[0],dy=n[1]-q[1],l=Math.hypot(dx,dy);return[dy/l,-dx/l]});
    const mi=p.map((q,i)=>{const a=e[(i+N-1)%N],b=e[i],d=1+a[0]*b[0]+a[1]*b[1],k=1/Math.max(d,.35);return[(a[0]+b[0])*k,(a[1]+b[1])*k]});
    const vn=i=>{const a=e[(i+N-1)%N],b=e[i];if(a[0]*b[0]+a[1]*b[1]<cr)return[a,b];const x=a[0]+b[0],y=a[1]+b[1],l=Math.hypot(x,y);return[[x/l,y/l],[x/l,y/l]]};
    const ns=p.map((_,i)=>vn(i));const at=(i,b)=>[p[i][0]-mi[i][0]*b,p[i][1]-mi[i][1]*b];
    for(let i=0;i<N;i++){const j=(i+1)%N,na=ns[i][1],nb=ns[j][0];
      B.quad(2,[...p[i],z0+bev],[...p[j],z0+bev],[...p[j],z1-bev],[...p[i],z1-bev],[...na,0],[...nb,0],[...nb,0],[...na,0]);
      if(bev>0)for(let k=0;k<S;k++){const f=q=>q*Math.PI/2/S,A=f(k),C=f(k+1),ia=bev*(1-Math.sin(A)),ic=bev*(1-Math.sin(C)),ha=bev*(1-Math.cos(A)),hc=bev*(1-Math.cos(C));
        const nr=(n,t,s)=>S===1?[n[0]*.7071,n[1]*.7071,s*.7071]:[n[0]*Math.sin(t),n[1]*Math.sin(t),s*Math.cos(t)];
        B.quad(1,[...at(i,ic),z1-hc],[...at(j,ic),z1-hc],[...at(j,ia),z1-ha],[...at(i,ia),z1-ha],nr(na,C,1),nr(nb,C,1),nr(nb,A,1),nr(na,A,1));
        B.quad(1,[...at(j,ic),z0+hc],[...at(i,ic),z0+hc],[...at(i,ia),z0+ha],[...at(j,ia),z0+ha],nr(nb,C,-1),nr(na,C,-1),nr(na,A,-1),nr(nb,A,-1))}}
    return p.map((_,i)=>at(i,bev))});
  const v=inn.map(p=>p.map(q=>new T.Vector2(...q))),all=inn.flat();
  for(const t of T.ShapeUtils.triangulateShape(v[0],v.slice(1))){let[a,b,c]=t.map(i=>all[i]);if((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])<0)[b,c]=[c,b];
    const u=[0,0,1],d=[0,0,-1];B.tri(0,[...a,z1],[...b,z1],[...c,z1],u,u,u);B.tri(0,[...a,z0],[...c,z0],[...b,z0],d,d,d)}
  return B.done()}
/* a turned part: a closed or open profile [r, z, fillet, group], outer side travelling upward */
export function turn(pr,seg=160,closed=true){const B=new Buf(),N=pr.length,E=[];const cnt=closed?N:N-1;
  for(let i=0;i<cnt;i++){const a=pr[i],b=pr[(i+1)%N],dr=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dr,dz)||1;E.push({n:[dz/l,-dr/l],d:[dr/l,dz/l],l,g:a[3]??0})}
  const strips=[];const cut=i=>{const f=pr[i][2]||0;return f};
  for(let i=0;i<cnt;i++){const a=pr[i],b=pr[(i+1)%N],e=E[i],ca=(closed||i>0)?Math.min(cut(i),e.l*.49):0,cb=(closed||i<cnt-1)?Math.min(cut((i+1)%N),e.l*.49):0;
    strips.push([[a[0]+e.d[0]*ca,a[1]+e.d[1]*ca],[b[0]-e.d[0]*cb,b[1]-e.d[1]*cb],e.n,e.n,e.g]);
    if(cb>0){const k=(i+1)%cnt,e2=E[k],c2=Math.min(cut((i+1)%N),e2.l*.49),P=[b[0]-e.d[0]*cb,b[1]-e.d[1]*cb],Q=[b[0]+e2.d[0]*c2,b[1]+e2.d[1]*c2],S=6;let pp=P,pn=e.n;
      for(let s=1;s<=S;s++){const t=s/S,u=1-t,q=[u*u*P[0]+2*u*t*b[0]+t*t*Q[0],u*u*P[1]+2*u*t*b[1]+t*t*Q[1]];let n=[e.n[0]*u+e2.n[0]*t,e.n[1]*u+e2.n[1]*t];const l=Math.hypot(...n)||1;n=[n[0]/l,n[1]/l];strips.push([pp,q,pn,n,pr[(i+1)%N][4]??1]);pp=q;pn=n}}}
  for(const[a,b,na,nb,g]of strips){if(Math.hypot(a[0]-b[0],a[1]-b[1])<1e-5)continue;for(let k=0;k<seg;k++){const t=k/seg*TAU,u=(k+1)/seg*TAU,c=Math.cos(t),s=Math.sin(t),C=Math.cos(u),S=Math.sin(u);
    B.quad(g,[a[0]*c,a[0]*s,a[1]],[a[0]*C,a[0]*S,a[1]],[b[0]*C,b[0]*S,b[1]],[b[0]*c,b[0]*s,b[1]],[na[0]*c,na[0]*s,na[1]],[na[0]*C,na[0]*S,na[1]],[nb[0]*C,nb[0]*S,nb[1]],[nb[0]*c,nb[0]*s,nb[1]])}}
  return B.done()}
const disc=(r,z0,z1,b=.04,seg=48)=>turn([[r,z0,b],[r,z1,b],[0,z1],[0,z0]],seg);
const circ=(r,x=0,y=0,n=64)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i/n*TAU),y+r*Math.sin(i/n*TAU)]);
const spline=(P,closed=true,n=10)=>{const c=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(p[0],p[1],0)),closed,'centripetal');const q=c.getPoints(P.length*n).map(v=>[v.x,v.y]);if(closed)q.pop();return q};
const round=(p,r,S=4)=>{const o=[],N=p.length;p.forEach((q,i)=>{const a=p[(i+N-1)%N],b=p[(i+1)%N],la=Math.hypot(a[0]-q[0],a[1]-q[1]),lb=Math.hypot(b[0]-q[0],b[1]-q[1]),k=Math.min(r,la*.45,lb*.45);
  const A=[q[0]+(a[0]-q[0])/la*k,q[1]+(a[1]-q[1])/la*k],C=[q[0]+(b[0]-q[0])/lb*k,q[1]+(b[1]-q[1])/lb*k];for(let s=0;s<=S;s++){const t=s/S,u=1-t;o.push([u*u*A[0]+2*u*t*q[0]+t*t*C[0],u*u*A[1]+2*u*t*q[1]+t*t*C[1]])}});return o};
const rect=(a,b,c,d)=>[[a,b],[c,b],[c,d],[a,d]];
const xf=(p,a,x=0,y=0)=>p.map(q=>[x+q[0]*Math.cos(a)-q[1]*Math.sin(a),y+q[0]*Math.sin(a)+q[1]*Math.cos(a)]);
const bar=(p,q,w)=>{const dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy),x=-dy/l*w/2,y=dx/l*w/2;return[[p[0]-x,p[1]-y],[q[0]-x,q[1]-y],[q[0]+x,q[1]+y],[p[0]+x,p[1]+y]]};
/* watch gears have tall, thin teeth with rounded tips; the escape wheel has club feet and the ratchet has saw teeth */
export function gear(R,n,o={}){const p=TAU/n,m=2*R/n,ra=R+.95*m*(o.ad??1),rr=R-1.25*m,P=[];
  for(let i=0;i<n;i++){const a=i*p;(o.saw?[[R*.93,0],[R*1.02,.80],[R*.93,.86]]:[[rr,-.5],[rr,-.30],[R-.5*m,-.262],[R,-.235],[R+.35*m,-.205],[R+.65*m,-.15],[ra-.04*m,-.075],[ra,0],[ra-.04*m,.075],[R+.65*m,.15],[R+.35*m,.205],[R,.235],[R-.5*m,.262],[rr,.30]]).forEach(([r,u])=>P.push([r*Math.cos(a+u*p),r*Math.sin(a+u*p)]))}
  const H=[];if(o.spokes){const ro=(o.saw?R*.93:rr)-(o.rim??.13)*R,ri=(o.hub??.2)*R,w=(o.sw??.07)*R;for(let k=0;k<o.spokes;k++){const a0=k*TAU/o.spokes,a1=a0+TAU/o.spokes,h=[];const A=Math.asin(w/ro),C=Math.asin(w/ri);
    for(let s=0;s<=18;s++){const a=a0+A+(a1-a0-2*A)*s/18;h.push([ro*Math.cos(a),ro*Math.sin(a)])}for(let s=8;s>=0;s--){const a=a0+C+(a1-a0-2*C)*s/8;h.push([ri*Math.cos(a),ri*Math.sin(a)])}H.push(h)}}
  if(o.hole)H.push(circ(o.hole,0,0,24));return[P,H]}
/* a flat spring as a strip, positioned in the shader from its length parameter */
function strip(N,w,h){const p=[],n=[],s=[],ix=[];const C=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]],Nn=[[0,-1],[1,0],[0,1],[-1,0]];
  for(let f=0;f<4;f++){const a=C[f],b=C[(f+1)%4],q=Nn[f],b0=p.length/3;for(let i=0;i<=N;i++){for(const c of[a,b]){p.push(c[0],0,c[1]);n.push(q[0],0,q[1]);s.push(i/N)}if(i<N){const k=b0+i*2;ix.push(k,k+1,k+3,k,k+3,k+2)}}}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('aS',new T.Float32BufferAttribute(s,1));G.setIndex(ix);return G}

/* ---------- materials ---------- */
/* base colours are the metals' real reflectances, the same numbers the studio images were made with */
const STEEL=[.60,.595,.58],RHOD=[.74,.72,.69],BRASS=[.80,.63,.37],GOLD=[.93,.72,.38];
const K={
  polish:{c:STEEL,r:.06},black:{c:STEEL,r:.04},
  steel:{c:STEEL,r:.24,an:.4,fin:'linear',fs:28,fa:.07},
  satinZ:{c:STEEL,r:.23,an:.52,fin:'linear',fd:[0,0,1],fs:26,fa:.15},satinX:{c:STEEL,r:.23,an:.52,fin:'linear',fd:[1,0,0],fs:26,fa:.15},
  circ:{c:STEEL,r:.24,an:.42,fin:'circ',fs:24,fa:.075},
  brass:{c:BRASS,r:.25,an:.32,fin:'circ',fs:30,fa:.06},brassP:{c:BRASS,r:.10},brassE:{c:BRASS,r:.26},
  copper:{c:[.86,.66,.50],r:.2,an:.35,fin:'circ',fs:30,fa:.03},copperP:{c:[.86,.66,.50],r:.08},
  stripe:{c:RHOD,r:.17,an:.36,fin:'stripe',fd:[.82,.57,0],fs:1.75,fa:.035},
  perl:{c:RHOD,r:.22,an:.28,fin:'perlage',fs:.72,fa:.035},
  snail:{c:STEEL,r:.2,an:.3,fin:'snail',fa:.022},
  dial:{c:[.80,.79,.765],r:.34,an:.35,fin:'guilloche',fa:.03},
  azure:{c:[.80,.79,.765],r:.2,an:.55,fin:'azure',fs:.115,fa:.12},
  blue:{c:[.013,.027,.135],r:.085},
  hair:{c:[.13,.19,.50],r:.18,def:'HAIR',side:2},coil:{c:STEEL,r:.16,def:'COIL',side:2},
  ruby:{c:[.30,.004,.02],metal:0,r:.04,cc:1,ccr:.02,em:[.055,.0006,.003]},
  gold:{c:GOLD,r:.09},
  dark:{c:'#0b0c0e',metal:0,r:.5},
  leather:{c:[.011,.0115,.013],metal:0,r:.42,fin:'leather',fs:1.55,fa:.16},
  leatherE:{c:[.01,.01,.012],metal:0,r:.5},
  thread:{c:[.36,.33,.28],metal:0,r:.8}};
const MC=new Map();export const PARTS={};
const m=(k,part,x)=>{if(x&&x.r!=null&&k!=='dark')x={...x,r:Math.min(x.r,K[k]?.r*2)};const id=k+'|'+part+(x?JSON.stringify(x):'');if(!MC.has(id)){const q=k==='glass'?glass():mat({...K[k],...x});q.name=id;MC.set(id,q);(PARTS[part]=PARTS[part]||{dim:1,to:1,mats:[]}).mats.push(q)}return MC.get(id)};

/* ---------- layout ---------- */
export const BAR=[-3.47,6.02],W3=[3.64,-4.19],W4=[0,-7],ESC=[-3.31,-9.15],BAL=[-7.43,-3.49];
const EBI=Math.atan2(BAL[1]-ESC[1],BAL[0]-ESC[0]),EHS=30*D2R,EPD=2.3/Math.cos(EHS);
export const PAL=[ESC[0]+EPD*Math.cos(EBI),ESC[1]+EPD*Math.sin(EBI)],EPH=(-9.2+((EBI/D2R+144)%24+24)%24)*D2R;
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]),dirn=(a,b)=>Math.atan2(b[1]-a[1],b[0]-a[0]);
const pair=(a,b,na,nb)=>{const D=dist(a,b);return[D*na/(na+nb),D*nb/(na+nb)]};
/* where a pinion's teeth must sit so they fall into the gaps of the wheel driving it */
const mesh=(a,b,na,nb,pa=0)=>{const t=dirn(a,b),ua=(t-pa)*na/TAU,ub=.5-ua;return t+Math.PI-ub*TAU/nb};

export function build(){
  const root=new T.Group(),LY={},N={};
  for(const n of['crystal','case','strap','hands','dial','motion','plate','barrel','lid','train','esc','balance','bridges','rotor','back']){const g=new T.Group();root.add(g);LY[n]=g}
  const add=(p,g,mt,x=0,y=0,z=0,o={})=>{const q=new T.Mesh(g,mt);q.position.set(x,y,z);q.castShadow=o.cast??true;q.receiveShadow=o.recv??true;if(o.rz)q.rotation.z=o.rz;p.add(q);return q};
  const grp=(p,x,y,n)=>{const g=new T.Group();g.position.set(x,y,0);p.add(g);if(n)N[n]=g;return g};
  const wheel=(p,part,R,n,z,o={})=>{const[a,h]=gear(R,n,{spokes:5,hole:.2,...o});const t=o.t??.2,k=o.k||'brass';return add(p,prism(a,h,z-t/2,z+t/2,o.b??.035),[m(k,part),m(k+'P',part),m(k==='brass'?'brassE':'steel',part)])};
  const pinion=(p,part,R,n,z0,z1,rz=0)=>{const[a]=gear(R,n,{ad:.9});return add(p,prism(a,[],z0,z1,.03,{seg:2}),[m('polish',part),m('polish',part),m('polish',part)],0,0,0,{rz})};
  const arbor=(p,part,z0,z1,r=.2)=>add(p,turn([[.07,z0,.02],[.07,z0+.28,.02],[r,z0+.32,.04],[r,z1-.32,.04],[.07,z1-.28,.02],[.07,z1,.02],[0,z1],[0,z0]],20),[m('polish',part),m('polish',part)]);
  /* slotted screw, heat-blued, head facing s (+1 dial side, -1 back) */
  const screw=(p,part,x,y,z,s,R=.62,a=0)=>{const g=grp(p,x,y);g.position.z=z;g.rotation.z=a;if(s<0)g.rotation.x=Math.PI;add(g,disc(R,-.2,.05,.02,32),m('blue',part));
    for(const q of[1,-1]){const w=.075*R/.6,t=Math.asin(w/R),P=[];for(let i=0;i<=20;i++){const b=t+(Math.PI-2*t)*i/20;P.push([R*Math.cos(b)*.985,q*R*Math.sin(b)*.985])}add(g,prism(P,[],.05,.2,.045,{seg:2,crease:30}),m('blue',part))}return g};
  const jewel=(p,part,x,y,z,s,R=.5,ch=true)=>{const g=grp(p,x,y);g.position.z=z;if(s<0)g.rotation.x=Math.PI;
    if(ch)add(g,turn([[R+.34,-.1],[R+.34,.06,.03],[R+.24,.1,.03],[R+.02,-.03,.02],[R+.02,-.1]],40),m('gold',part));
    add(g,turn([[R,-.1],[R,.0,.05],[.26,.03,.06],[.09,-.05,.02],[.09,-.1]],36),m('ruby',part));add(g,disc(.085,-.1,-.045,.01,14),m('polish',part));return g};

  /* crystal: a shallow sapphire dome with a polished edge */
  {const L=LY.crystal,P=[];for(let i=0;i<=14;i++){const r=15.35*(1-i/14);P.push([r,4.35-.62*(r/15.35)**2,i?.6:.12])}const Q=[];for(let i=0;i<=14;i++){const r=15.35*i/14;Q.push([r,3.45-.35*(r/15.35)**2,i?.6:0])}
    const g=turn([[15.35,3.1],...P,...Q],128,false);g.computeVertexNormals&&0;const q=add(L,g,m('glass','crystal'),0,0,0,{cast:false,recv:false});q.renderOrder=20;
    const e=add(L,turn([[15.42,3.05,.05],[15.42,3.66,.12],[15.1,3.74,.02],[15.1,3.05]],160),m('polish','crystal',{c:'#aeb9c6',r:.05}),0,0,0,{cast:false})}
  /* case: satin flank, polished bezel, long curved lugs */
  {const L=LY.case;const S=m('satinZ','case'),PO=m('polish','case'),C=m('circ','case');
    add(L,turn([[15.45,-4.7],[18.6,-4.7,.12,1],[19.15,-4.15,.12,0],[19.2,1.75,.10,1],[18.95,1.95,.05,1],[18.95,2.2,.05,1],[19.15,2.4,.25,1],[18.55,3.35,.5,1],[16.3,3.75,.22,1],[15.5,3.55,.1,2],[15.42,3.0,.03,2],[15.42,2.95,.03,2],[15.15,2.65,.03,2],[15.2,-4.7]],224),[S,PO,C]);
    const top=spline([[15.2,2.0],[18.5,1.95],[21.5,1.25],[24.0,-.3],[25.1,-2.6]],false,8),bot=spline([[24.55,-3.5],[22.8,-3.3],[20.2,-3.9],[15.2,-4.2]],false,8);
    const g=prism([...top,...bot],[],-1.5,1.5,.24,{seg:3,crease:42});g.applyMatrix4(new T.Matrix4().set(0,0,1,0, 1,0,0,0, 0,1,0,0, 0,0,0,1));
    for(const[x,r]of[[11.75,0],[-11.75,0],[11.75,1],[-11.75,1]]){const q=g.clone();if(r)q.rotateZ(Math.PI);q.translate(r?-x:x,0,0);add(L,q,[m('satinZ','lugs',{fd:[0,0,1]}),m('polish','lugs'),m('satinX','lugs')])}
    /* spring bars */
    for(const s of[1,-1]){const b=new T.CylinderGeometry(.42,.42,20.6,20);b.rotateZ(Math.PI/2);add(L,b,m('steel','lugs'),0,s*23.1,-2.0)}
    /* crown: fluted, on its tube */
    const cg=grp(L,0,0,'crown');cg.position.set(19.4,0,-1.2);const fl=[];for(let i=0;i<32;i++)for(const[u,r]of[[-.5,2.12],[-.28,2.22],[-.18,2.42],[0,2.48],[.18,2.42],[.28,2.22]]){const a=(i+u)/32*TAU;fl.push([r*Math.cos(a),r*Math.sin(a)])}
    const c=prism(fl,[],.55,3.0,.28,{seg:4,crease:50});c.rotateY(Math.PI/2);add(cg,c,[m('circ','crown',{fd:[1,0,0]}),m('polish','crown'),m('polish','crown')]);
    const dome=turn([[2.0,0],[1.75,.16,.2],[.6,.34,.3],[0,.36]],64,false);dome.rotateY(Math.PI/2);add(cg,dome,m('polish','crown'),2.98,0,0);
    const tb=new T.CylinderGeometry(1.25,1.25,1.4,40);tb.rotateZ(Math.PI/2);add(cg,tb,m('polish','crown'),.1,0,0)}
  /* strap: padded, tapering, falling from the lugs to the table */
  {const L=LY.strap,NN=150,C=44,zt=-6.05;
    const path=[[21.6,-2.05],[24.6,-2.25],[28,-3.3],[32,-4.75],[36.5,-5.75],[42,zt],[60,zt],[92,zt]],cv=new T.CatmullRomCurve3(path.map(p=>new T.Vector3(0,...p)),false,'centripetal');
    const pos=[],nor=[],idx=[],stp=[];const fr=[];for(let i=0;i<=NN;i++){const t=i/NN,p=cv.getPointAt(t),d=cv.getTangentAt(t);fr.push({p,n:[-d.z,d.y],hw:9.95-1.7*Math.min(1,t*1.25),ht:1.25-.42*Math.min(1,t*1.6)})}
    const at=(f,a)=>{const c=Math.cos(a),s=Math.sin(a),x=Math.sign(c)*Math.abs(c)**.28*f.hw,h=Math.sign(s)*Math.abs(s)**.62*f.ht*(s>0?1:.62);return[x,f.p.y+f.n[0]*h,f.p.z+f.n[1]*h]};
    fr.forEach(f=>{for(let j=0;j<=C;j++)pos.push(...at(f,j/C*TAU))});for(let i=0;i<NN;i++)for(let j=0;j<C;j++){const a=i*(C+1)+j,b=a+1,c=a+C+1,d=c+1;idx.push(a,b,c,b,d,c)}
    const e0=pos.length/3;pos.push(0,fr[0].p.y,fr[0].p.z);for(let j=0;j<C;j++)idx.push(e0,j+1,j);
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setIndex(idx);G.computeVertexNormals();
    const nr=G.attributes.normal;for(let i=0;i<=NN;i++){const a=i*(C+1),b=a+C,v=new T.Vector3(nr.getX(a)+nr.getX(b),nr.getY(a)+nr.getY(b),nr.getZ(a)+nr.getZ(b)).normalize();nr.setXYZ(a,v.x,v.y,v.z);nr.setXYZ(b,v.x,v.y,v.z)}
    const th=new T.CapsuleGeometry(.13,.95,4,8),im=new T.InstancedMesh(th,m('thread','strap'),NN*4),M=new T.Matrix4(),qq=new T.Quaternion(),up=new T.Vector3(0,1,0);let k=0;
    for(const s of[1,-1]){const g=G.clone();if(s<0)g.rotateZ(Math.PI);add(L,g,m('leather','strap',{side:2}));
      for(const sd of[1,-1])for(let l=2;l<70;l+=1.62){const t=l/cv.getLength();if(t>1)break;const f=fr[Math.min(NN,Math.round(t*NN))],p=cv.getPointAt(t),d=cv.getTangentAt(t),ca=((f.hw-1.15)/f.hw)**(1/.28),a=Math.acos(ca),h=Math.sin(a)**.62*f.ht-.02;
        const v=new T.Vector3(sd*(f.hw-1.15),p.y+f.n[0]*h,p.z+f.n[1]*h);qq.setFromUnitVectors(up,d);M.compose(v,qq,new T.Vector3(1,1,1));if(s<0)M.premultiply(new T.Matrix4().makeRotationZ(Math.PI));im.setMatrixAt(k++,M)}}
    im.count=k;im.castShadow=im.receiveShadow=true;L.add(im)}
  /* hands: domed leaves of heat-blued steel */
  {const L=LY.hands,B=m('blue','hands');
    const leaf=(len,w,tail,h)=>{const S=44,C=10,p=[],ix=[];const wd=y=>{if(y<0)return w*.17*(1+.35*(-y/tail));const t=y/len;return w*(.17+.83*Math.sin(Math.PI*Math.min(1,t*.78+.05))**1.25*(1-t*.12))*(t>.9?Math.sqrt(Math.max(0,(1-t)/.1)):1)*(1-t*.55)+.006};
      for(let i=0;i<=S;i++){const y=-tail+(len+tail)*i/S,a=wd(y);for(let j=0;j<=C;j++){const u=j/C*2-1;p.push(u*a,y,.03+h*(1-Math.abs(u)**1.55)*Math.min(1,a/(w*.35)+.35))}}
      for(let i=0;i<S;i++)for(let j=0;j<C;j++){const a=i*(C+1)+j,b=a+1,c=a+C+1,d=c+1;ix.push(a,b,c,b,d,c)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(ix);g.computeVertexNormals();return g};
    const H=grp(L,0,0,'hour'),M=grp(L,0,0,'min'),S=grp(L,0,-7,'sec');const Bd=m('blue','hands',{side:2});
    add(H,leaf(9.0,.98,2.1,.20),Bd,0,0,3.0);add(H,turn([[.95,2.98,.04],[.95,3.16,.06],[.5,3.16],[.5,2.98]],48),B);
    add(M,leaf(13.55,.78,2.6,.17),Bd,0,0,3.36);add(M,turn([[.78,3.34,.04],[.78,3.5,.06],[.42,3.52],[.42,3.34]],48),B);
    add(L,turn([[.4,3.3],[.4,3.62,.08],[0,3.66]],32,false),m('polish','hands'));
    add(S,leaf(3.05,.17,1.15,.07),Bd,0,0,2.84);add(S,disc(.36,2.84,2.98,.05,32),B)}
  /* dial: engine-turned silver, sunk small seconds, applied numerals */
  {const L=LY.dial,D=m('dial','dial');
    add(L,prism(circ(15.1,0,0,200),[circ(3.62,0,-7,120),circ(.55,0,0,32)],2.32,2.72,.03),[D,m('polish','dial'),m('polish','dial')]);
    add(L,prism(circ(3.64,0,-7,120),[circ(.22,0,-7,24)],2.28,2.5,0),m('azure','dial',{fc:[0,-7,0]}));
    add(L,turn([[3.66,2.5],[3.66,2.77,.03],[3.5,2.77,.05],[3.42,2.5]],140),m('polish','dial'),0,-7,0);
    /* a fine raised ring round the engine turning, stopping where the small seconds interrupts it */
    {const c0=Math.acos((9.36**2+49-3.62**2)/(2*9.36*7)),P=[],a0=-Math.PI/2+c0,a1=1.5*Math.PI-c0;for(let i=0;i<=200;i++){const a=a0+(a1-a0)*i/200;P.push([9.44*Math.cos(a),9.44*Math.sin(a)])}for(let i=200;i>=0;i--){const a=a0+(a1-a0)*i/200;P.push([9.28*Math.cos(a),9.28*Math.sin(a)])}add(L,prism(P,[],2.70,2.79,.03,{seg:2}),m('polish','dial'))}
    const NB=m('blue','numerals'),bars=[];const I=(x,w)=>[rect(x-w/2,-.5,x+w/2,.5)],sf=(x,y,w)=>rect(x-w/2,y-.028,x+w/2,y+.028);
    const G={I:{w:.34,p:[rect(-.075,-.5,.075,.5),sf(0,.472,.3),sf(0,-.472,.3)]},V:{w:.78,p:[[[-.37,.5],[-.05,-.5],[.06,-.5],[-.20,.5]],[[.24,.5],[-.03,-.44],[.02,-.5],[.29,.5]],sf(-.285,.472,.3),sf(.265,.472,.22)]},X:{w:.78,p:[[[-.33,.5],[.17,-.5],[.35,-.5],[-.15,.5]],[[.24,.5],[-.29,-.5],[-.235,-.5],[.295,.5]],sf(-.24,.472,.3),sf(.265,.472,.22),sf(-.262,-.472,.22),sf(.26,-.472,.3)]}};
    ['XII','I','II','III','IIII','V','','VII','VIII','IX','X','XI'].forEach((t,i)=>{if(!t)return;const a=-i/12*TAU,W=[...t].reduce((s,c)=>s+G[c].w,0),sx=Math.min(1,2.35/W/1.0),h=2.35;let x=-W/2;for(const c of t){const q=G[c];for(const p of q.p){const P=p.map(([u,v])=>[(x+q.w/2+u)*sx*1.55,v*h+11.55]);add(L,prism(xf(P,a),[],2.72,2.96,.035,{seg:2}),NB)}x+=q.w}});
    N.print=add(L,new T.PlaneGeometry(30.2,30.2),null,0,0,2.728,{cast:false})}
  /* motion works and keyless works, under the dial */
  {const L=LY.motion;const MW=[2.9,2.3],[rc,rm]=pair([0,0],MW,12,36),[rp,rh]=pair(MW,[0,0],10,40);
    const c=grp(L,0,0,'cannon');pinion(c,'cannon',rc,12,1.16,1.62);add(c,turn([[.46,1.1],[.46,3.2,.04],[.3,3.2],[.3,1.1]],28),m('polish','cannon'));
    const h=grp(L,0,0,'hourw');wheel(h,'hourw',rh,40,1.95,{spokes:0,hole:.52,t:.18});add(h,turn([[.74,1.95],[.74,2.9,.04],[.53,2.9],[.53,1.95]],32),m('brassP','hourw'));
    const w=grp(L,...MW,'minw');wheel(w,'minw',rm,36,1.38,{spokes:0,t:.18});pinion(w,'minw',rp,10,1.47,2.06);arbor(w,'minw',.9,2.25,.16);N.minw.userData={a:mesh([0,0],MW,12,36)};N.hourw.userData={a:mesh(MW,[0,0],10,40,0)};
    const st=grp(L,0,0,'stem');const cy=(r,l,x,k='polish')=>{const g=new T.CylinderGeometry(r,r,l,28);g.rotateZ(Math.PI/2);add(st,g,m(k,'stem'),x,0,0)};st.position.set(0,0,1.0);cy(.36,12.6,12.6);cy(.55,.4,13.3);
    for(const[x,r,z]of[[9.7,1.0,.95],[7.7,.95,.75]]){const[a]=gear(r,14,{ad:1});const g=prism(a,[circ(.37,0,0,20)],-z/2,z/2,.05);g.rotateY(Math.PI/2);add(st,g,m('polish','stem'),x,0,0)}
    for(const[x,y,r,n]of[[9.6,2.15,1.1,22],[7.0,3.0,1.5,30]]){const g=grp(L,x,y);wheel(g,'setw',r,n,1.36,{spokes:0,t:.18});add(g,disc(.36,1.2,1.56,.04,24),m('polish','setw'))}
    const pl=(P,part,z,t=.26)=>add(L,prism(spline(P),[],z,z+t,.07),[m('steel',part),m('polish',part),m('steel',part)]);
    pl([[5.6,3.7],[8.2,5.2],[11.4,4.6],[13.0,2.8],[12.6,1.1],[11.6,1.3],[11.2,2.9],[9.6,3.8],[7,2.6]],'lever',1.62);pl([[6.0,-2.0],[9.6,-1.1],[10.1,-.7],[11.0,-1.6],[12.4,-3.6],[11.6,-4.6],[9.4,-3.0],[6.6,-3.2]],'yoke',1.62);
    add(L,prism(round([[5.8,-5.6],[11.2,-6.3],[11.3,-6.0],[7.2,-5.2],[8.6,-3.4],[8.35,-3.2]],.1),[],1.5,1.74,.03),m('polish','yoke'));
    screw(L,'lever',11.2,3.7,1.92,1,.7,.5);screw(L,'yoke',11.2,-3.3,1.92,1,.7,1.2);screw(L,'yoke',6.2,-5.5,1.78,1,.5,2)}
  /* mainplate: perlage on both faces */
  const PIV=[[0,0],W3,W4,ESC,PAL,BAL];
  {const L=LY.plate;add(L,prism(circ(13.7,0,0,220),[circ(6.2,...BAR,120),...PIV.map(p=>circ(.52,...p,32))],0,1,0.08,{seg:1}),[m('perl','plate'),m('polish','plate'),m('satinZ','plate')]);add(L,prism(circ(6.24,...BAR,120),[circ(.95,...BAR,48)],.5,.9,.03),[m('perl','plate'),m('polish','plate'),m('polish','plate')]);add(L,turn([[.99,.45,.05],[.99,.96,.05],[.52,.96,.04],[.52,.45,.04]],60),m('brassP','plate'),...BAR,0);
    add(L,turn([[14.25,.25],[14.25,.7,.05],[13.6,.7],[13.6,.25]],200),m('circ','plate'));
    PIV.forEach(p=>{jewel(L,'plate',p[0],p[1],.98,1,.5,false);jewel(L,'plate',p[0],p[1],.02,-1,.5,false)});
    [[9.6,7.8],[-11.2,-6.4],[10.6,-7.4],[-11.8,4.6]].forEach((p,i)=>screw(L,'plate',p[0],p[1],1.0,1,.6,i));
}
  /* barrel: toothed drum, lid, arbor, and the mainspring as one long strip */
  const[RB,rp1]=pair(BAR,[0,0],72,12),[R1,rp3]=pair([0,0],W3,80,10),[R3,rp4]=pair(W3,W4,75,10),[R4,rpe]=pair(W4,ESC,96,6);
  {const g=grp(LY.barrel,...BAR,'barrel');const[a]=gear(RB,72);add(g,prism(a,[circ(5.25,0,0,140)],-2.45,-1.75,.05),[m('brass','barrel'),m('brassP','barrel'),m('brassE','barrel')]);
    add(g,turn([[5.55,-1.8],[5.55,-.62,.06,1],[1.0,-.62,.03,0],[1.0,-.82,0,0],[5.2,-.82,0,2],[5.2,-1.8]],160),[m('brass','barrel'),m('brassP','barrel'),m('brassE','barrel')]);
    const sp=add(g,strip(2600,.085,1.35),m('coil','mainspring'),0,0,-1.62);sp.frustumCulled=false;sp.castShadow=false;
    const ar=grp(LY.barrel,...BAR,'arbor');add(ar,turn([[.5,-3.0,.04],[.5,-2.5,.04],[1.28,-2.4,.06],[1.28,-.85,.05],[.45,-.8,.04],[.45,-.2,.04],[0,-.2],[0,-3.0]],40),m('polish','arbor'));add(ar,prism(rect(-.42,-.42,.42,.42),[],-3.6,-3.0,.05),m('polish','arbor'));
    const l=grp(LY.lid,...BAR,'lid');add(l,turn([[5.22,-2.68,.05,1],[5.22,-2.52,.03,1],[.62,-2.52,.02,0],[.62,-2.68,.04,0]].reverse().map(q=>q).reverse(),160),[m('brass','barrel'),m('brassP','barrel')])}
  /* gear train: every centre distance is shared out by tooth count, so each pair really meshes */
  {const L=LY.train;const w1=grp(L,0,0,'w1'),w3=grp(L,...W3,'w3'),w4=grp(L,...W4,'w4');
    wheel(w1,'w1',R1,80,-.42,{t:.2});pinion(w1,'w1',rp1,12,-2.5,-.55,mesh(BAR,[0,0],72,12));arbor(w1,'w1',-3.3,.35,.3);
    wheel(w3,'w3',R3,75,-1.2,{t:.2});pinion(w3,'w3',rp3,10,-.78,-.2,mesh([0,0],W3,80,10));arbor(w3,'w3',-3.3,.35,.24);
    wheel(w4,'w4',R4,96,-2.0,{t:.18});pinion(w4,'w4',rp4,10,-1.55,-.85,mesh(W3,W4,75,10));arbor(w4,'w4',-3.3,.35,.2)}
  /* escapement */
  {const L=LY.esc;const e=grp(L,...ESC,'escw');const R=2.3,rr=R*.70,P=[],p=TAU/15;for(let i=0;i<15;i++){const a=i*p;[[rr,0],[rr*1.04,.10],[R*.90,.27],[R*.975,.31],[R,.36],[R-.05*R,.50],[R*.90,.52],[rr*1.1,.56],[rr,.72]].forEach(([r,u])=>P.push([r*Math.cos(-(a+u*p)),r*Math.sin(-(a+u*p))]))}
    const H=[];for(let k=0;k<5;k++){const a0=k*TAU/5,h=[],ro=rr-.24,ri=.62,w=.13;for(let s=0;s<=14;s++){const A=Math.asin(w/ro),a=a0+A+(TAU/5-2*A)*s/14;h.push([ro*Math.cos(a),ro*Math.sin(a)])}for(let s=6;s>=0;s--){const A=Math.asin(w/ri),a=a0+A+(TAU/5-2*A)*s/6;h.push([ri*Math.cos(a),ri*Math.sin(a)])}H.push(h)}H.push(circ(.14,0,0,16));
    add(e,prism(P,H,-1.35,-1.15,.035,{crease:26}),[m('circ','escw'),m('polish','escw'),m('polish','escw')]);const pe=pinion(e,'escw',rpe,6,-2.45,-1.45,mesh(W4,ESC,96,6)-EPH);arbor(e,'escw',-3.3,.35,.13);
    const f=grp(L,...PAL,'fork');const q=[EBI+EHS,EBI-EHS].map(a=>({a,p:[ESC[0]+2.5*Math.cos(a)-PAL[0],ESC[1]+2.5*Math.sin(a)-PAL[1]]}));N.stones=q;
    const D=dist(BAL,PAL),u=[(BAL[0]-PAL[0])/D,(BAL[1]-PAL[1])/D],v=[-u[1],u[0]],lo=(a,b)=>[u[0]*a+v[0]*b,u[1]*a+v[1]*b],l=D-.95;
    /* fork outline in its own frame: a along the lever, b across */
    const loc=q.map(s=>[s.p[0]*u[0]+s.p[1]*u[1],s.p[0]*v[0]+s.p[1]*v[1]]),A=loc[0][1]>loc[1][1]?loc[0]:loc[1],B=loc[0][1]>loc[1][1]?loc[1]:loc[0];
    const o=[[.55,.36],[l-.75,.15],[l-.35,.24],[l-.12,.52],[l+.32,.50],[l+.34,.36],[l-.02,.17],[l-.10,0],[l-.02,-.17],[l+.34,-.36],[l+.32,-.50],[l-.12,-.52],[l-.35,-.24],[l-.75,-.15],[.55,-.36],[.42,-.7],[B[0]+.55,B[1]+.10],[B[0]+.36,B[1]-.42],[B[0]-.30,B[1]-.26],[B[0]-.24,B[1]+.22],[-.28,-.62],[-.46,0],[-.28,.62],[A[0]-.24,A[1]-.22],[A[0]-.30,A[1]+.26],[A[0]+.36,A[1]+.42],[A[0]+.55,A[1]-.10],[.42,.7]];
    add(f,prism(round(o.map(w=>lo(...w)),.16,4),[circ(.14,0,0,16)],-1.36,-1.14,.045),[m('satinX','fork',{fd:[v[0],v[1],0]}),m('polish','fork'),m('polish','fork')]);arbor(f,'fork',-3.0,.35,.17);add(f,disc(.36,-1.5,-1.0,.05,28),m('polish','fork'));
    q.forEach((s,i)=>{const g=prism([[-.5,-.16],[.42-(i?.2:0),-.16],[.42-(i?0:.2),.16],[-.5,.16]],[],-.17,.17,.025);g.rotateZ(s.a+Math.PI);add(f,g,m('ruby','stones'),s.p[0],s.p[1],-1.25)});
    /* roller and impulse jewel stay with the escapement so the action is visible once the balance is off */
    const r=grp(L,...BAL,'roller');const ia=dirn(BAL,PAL);const cr=[];for(let i=0;i<=60;i++){const a=ia+.28+(TAU-.56)*i/60;cr.push([1.05*Math.cos(a),1.05*Math.sin(a)])}cr.push([.8*Math.cos(ia),.8*Math.sin(ia)]);
    add(r,prism(round(cr,.05,2),[circ(.15,0,0,16)],-1.75,-1.55,.04),[m('circ','roller'),m('polish','roller'),m('polish','roller')]);add(r,disc(.14,-1.6,-1.05,.03,16),m('ruby','roller'),.78*Math.cos(ia),.78*Math.sin(ia),0);arbor(r,'roller',-3.3,.35,.17)}
  /* balance: free-sprung, with weights in the rim, and a Breguet overcoil */
  {const L=LY.balance;const b=grp(L,...BAL,'bw');const cp=[m('copper','balance'),m('copperP','balance'),m('copper','balance')];
    add(b,turn([[4.2,-2.95,.07,2],[4.2,-2.45,.07,0],[3.72,-2.45,.07,2],[3.72,-2.95,.07,0]],200),cp);
    const arm=[];for(let k=0;k<4;k++){const a=k*TAU/4;const s=(r,o)=>[r*Math.cos(a)-o*Math.sin(a),r*Math.sin(a)+o*Math.cos(a)];arm.push(s(.62,-.36),s(1.4,-.17),s(3.0,-.15),s(3.8,-.32),s(3.8,.32),s(3.0,.15),s(1.4,.17),s(.62,.36))}
    add(b,prism(round(arm,.25,4),[circ(.18,0,0,16)],-2.8,-2.55,.06),cp);
    for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,g=grp(b,3.96*Math.cos(a),3.96*Math.sin(a));g.rotation.z=a+i;const P=[];for(let j=0;j<=30;j++){const t=.32+(TAU-.64)*j/30;P.push([.40*Math.cos(t),.40*Math.sin(t)])}P.push([.12,.1],[.12,-.1]);add(g,prism(P,[],-3.22,-2.96,.05,{seg:2}),m('gold','weights'))}
    add(b,turn([[.46,-3.62,.04],[.46,-3.12,.05],[.2,-3.08],[.2,-3.62]],32),m('polish','hairspring'));arbor(b,'balance',-3.95,-1.7,.18);
    const hs=grp(L,...BAL,'hs');const s=add(hs,strip(2400,.045,.2),m('hair','hairspring'),0,0,-3.34);s.frustumCulled=false;s.castShadow=false;
    const st=TAU*13;add(hs,prism(rect(-.22,-.16,.3,.16),[],-4.15,-3.6,.04),m('polish','hairspring',{r:.2}),2.42*Math.cos(st),2.42*Math.sin(st),0)}
  /* bridges */
  const BRS=[[[2.77,1.37],[0.04,2.05],[-0.15,1.89],[-0.55,1.82],[-0.9,1.68],[-1.21,1.47],[-1.57,1.07],[-1.77,1.0],[-2.27,0.86],[-2.78,0.77],[-3.3,0.72],[-3.82,0.73],[-4.67,0.86],[-5.17,1.0],[-5.66,1.19],[-6.41,1.61],[-6.83,1.92],[-7.16,2.22],[-7.38,1.3],[-12.9,2.27],[-12.74,3.04],[-12.52,3.84],[-12.26,4.61],[-11.95,5.37],[-11.51,6.25],[-11.1,6.95],[-10.64,7.63],[-10.15,8.28],[-9.61,8.9],[-9.05,9.47],[-8.38,10.07],[-7.8,10.53],[-7.14,10.98],[-6.43,11.41],[-5.71,11.79],[-4.91,12.15],[-4.53,11.21],[-3.99,11.29],[-3.47,11.32],[-2.95,11.29],[-2.44,11.22],[-1.77,11.04],[-1.28,10.85],[-0.82,10.61],[-0.38,10.33],[0.28,9.77],[0.84,9.11],[1.28,8.36],[1.61,7.52],[4.24,6.66],[8.6,5.02],[9.0,4.79],[9.34,4.48],[9.62,4.11],[9.85,3.58],[9.94,3.13],[9.94,2.67],[9.85,2.22],[9.67,1.79],[9.42,1.41],[9.09,1.08],[8.71,0.83],[8.28,0.65],[8.08,0.6],[7.11,0.6]],[[-0.14,-8.44],[-0.49,-8.37],[-0.81,-8.21],[-1.07,-7.97],[-1.24,-7.75],[-3.12,-3.58],[-3.2,-3.2],[-3.17,-2.96],[-3.1,-2.77],[-1.33,0.69],[-1.02,1.02],[-0.68,1.28],[-0.42,1.39],[0.07,1.5],[0.29,1.47],[0.57,1.39],[0.83,1.25],[1.01,1.11],[2.6,-0.66],[2.6,-1.9],[3.72,-1.9],[6.75,-5.3],[6.94,-5.63],[7.0,-6.0],[6.95,-6.32],[6.81,-6.61],[6.56,-6.88],[6.27,-7.04],[0.28,-8.42]],[[-1.45,-11.9],[-1.69,-11.86],[-1.96,-11.73],[-4.11,-10.23],[-4.43,-9.9],[-5.86,-7.59],[-5.97,-7.34],[-6.02,-7.0],[-5.96,-6.62],[-5.76,-6.27],[-5.51,-6.05],[-5.21,-5.9],[-4.82,-5.85],[-4.43,-5.94],[-4.1,-6.15],[-2.27,-8.29],[-0.57,-10.34],[-0.46,-10.56],[-0.4,-10.85],[-0.42,-11.1],[-0.52,-11.37],[-0.69,-11.61],[-0.89,-11.76],[-1.16,-11.87]],[[-10.72,-7.53],[-11.23,-6.75],[-11.55,-6.18],[-12.1,-5.01],[-12.54,-3.8],[-12.85,-2.56],[-13.0,-1.6],[-13.08,-0.68],[-12.92,-0.48],[-12.72,-0.32],[-12.5,-0.2],[-12.25,-0.12],[-11.94,-0.1],[-11.62,-0.16],[-6.68,-1.91],[-6.39,-2.08],[-6.08,-2.38],[-5.85,-2.74],[-5.71,-3.15],[-5.68,-3.58],[-5.76,-4.0],[-5.93,-4.39],[-6.25,-4.79],[-6.53,-4.99],[-6.76,-5.11],[-8.82,-5.87],[-8.35,-6.52],[-10.32,-8.07]]];
  {const L=LY.bridges,Z0=-4.1,Z1=-3.1,nm=['barrelbridge','trainbridge','palletbridge','cock'];
    const J=[[1,[0,0]],[1,W3],[1,W4],[2,ESC],[2,PAL],[3,BAL]];
    BRS.forEach((p,i)=>add(L,prism(p,J.filter(j=>j[0]===i).map(j=>circ(.84,...j[1],40)),Z0,Z1,.22,{crease:24}),[m('stripe',nm[i]),m('polish',nm[i]),m('satinZ',nm[i])]));
    /* feet: each bridge stands on its own pillars, so they lift away with it */
    [[-10.9,5.6,0],[-6.0,10.6,0],[5.9,-6.0,1],[-2.2,-3.2,1],[-1.4,-10.9,2],[-11.9,-1.6,3]].forEach(p=>add(L,turn([[.8,-3.2,0],[.8,-.02,.05],[0,-.02],[0,-3.2]],32),m('polish',nm[p[2]],{r:.22,c:'#b9bcc1'}),p[0],p[1],0));
    J.forEach(([i,p])=>jewel(L,nm[i],p[0],p[1],Z0+.02,-1,.5));
    [[-10.9,5.6,0],[-6.0,10.6,0],[5.9,-6.0,1],[-2.2,-3.2,1],[-1.4,-10.9,2],[-11.9,-1.6,3]].forEach((p,i)=>screw(L,nm[p[2]],p[0],p[1],Z0-.02,-1,.72,i*.9+.4));
    const IW=[3.31,4.07],CW=[7.6,2.9];const wh=(n,c,R,t,saw,part)=>{const g=grp(L,...c,n);const[a]=gear(R,t,{saw});add(g,prism(a,[circ(.6,0,0,24)],Z0-.52,Z0-.08,.06,{crease:30}),[m('snail',part),m('polish',part),m('polish',part)]);screw(g,part,0,0,Z0-.44,-1,.95,.5);return g};
    wh('ratchet',BAR,4.6,60,1,'ratchet');wh('iwheel',IW,2.453,32,0,'crownwheels');wh('crownw',CW,1.993,26,0,'crownwheels');
    add(L,prism(spline([[-10.0,2.4],[-9.5,2.0],[-7.6,3.75],[-7.85,4.15]]),[],Z0-.42,Z0-.1,.07),[m('steel','click'),m('polish','click'),m('steel','click')]);
    add(L,prism(round([[-9.9,2.3],[-11.4,3.7],[-11.1,5.0],[-11.25,5.05],[-11.65,3.65],[-10.0,2.05]],.1),[],Z0-.3,Z0-.1,.03),m('polish','click'));
    /* shock spring over the balance jewel */
    const ls=[];for(let i=0;i<=24;i++){const a=Math.PI*.5+.5+(TAU-1)*i/24;ls.push([.74*Math.cos(a),.74*Math.sin(a)])}for(let i=24;i>=0;i--){const a=Math.PI*.5+.5+(TAU-1)*i/24;ls.push([.62*Math.cos(a),.62*Math.sin(a)])}
    add(L,prism(ls,[],Z0-.14,Z0-.07,.015),m('gold','cock'),...BAL,0);
    N.engrave=add(L,new T.PlaneGeometry(9,1.4),null,-6.2,8.3,Z0-.005,{cast:false})}
  /* rotor: a skeleton half-disc with a heavy rim, on ball bearings */
  {const L=LY.rotor,g=grp(L,0,0,'rot');const half=(R,r,z0,z1,b,a0=0)=>{const P=[];for(let i=0;i<=90;i++){const a=a0+(Math.PI-2*a0)*i/90;P.push([R*Math.cos(a),R*Math.sin(a)])}for(let i=60;i>=0;i--){const a=a0+(Math.PI-2*a0)*i/60;P.push([r*Math.cos(a),r*Math.sin(a)])}return prism(P,[],z0,z1,b)};
    const P=[];for(let i=0;i<=90;i++){const a=.02+(Math.PI-.04)*i/90;P.push([11.6*Math.cos(a),11.6*Math.sin(a)])}for(let i=0;i<=40;i++){const a=Math.PI+.0+(Math.PI)*i/40;P.push([2.5*Math.cos(a),2.5*Math.sin(a)])}
    const cut=(a,b)=>{const h=[];for(let i=0;i<=24;i++){const t=a+(b-a)*i/24;h.push([10.4*Math.cos(t),10.4*Math.sin(t)])}const o=.16;for(let i=10;i>=0;i--){const t=a+o+(b-a-2*o)*i/10;h.push([4.0*Math.cos(t),4.0*Math.sin(t)])}return round(h,.35,3)};
    add(g,prism(P,[cut(.16,.93),cut(1.12,2.02),cut(2.21,2.98),circ(1.7,0,0,48)],-5.85,-5.25,.16,{crease:30}),[m('stripe','rotor',{fd:[1,0,0]}),m('polish','rotor'),m('polish','rotor')]);
    add(g,half(13.5,11.4,-6.05,-4.95,.16,.02),[m('circ','rim',{c:[.58,.575,.56]}),m('polish','rim'),m('satinZ','rim')]);
    add(g,turn([[1.85,-6.0,.08],[1.85,-5.2,.05],[1.3,-5.2],[1.3,-6.0,.05]],64),m('polish','bearing'));add(L,turn([[.95,-6.05,.08],[.95,-5.0,.05],[0,-5.0],[0,-6.05]],48),m('polish','bearing'));for(let i=0;i<7;i++){const a=i/7*TAU;add(g,new T.SphereGeometry(.17,16,12),m('black','bearing'),1.12*Math.cos(a),1.12*Math.sin(a),-5.88)}
    [[-.8,2.15],[.8,2.15]].forEach((p,i)=>0);
    pinion(g,'reversers',1.0,20,-5.1,-4.75);
    [[-2.66,-1.16],[-6.29,-.05]].forEach((p,i)=>{const w=grp(L,...p,'rev'+i);wheel(w,'reversers',1.898,38,-4.88,{spokes:4,t:.16});pinion(w,'reversers',.6,12,-5.2,-4.96);add(w,disc(.3,-5.25,-4.7,.04,20),m('polish','reversers'))});
    {const w=grp(L,-4.0,.95,'redw');wheel(w,'reversers',1.9,38,-5.1,{spokes:4,t:.12});add(w,disc(.3,-5.25,-4.6,.04,20),m('polish','reversers'))}
    N.rprint=add(g,new T.PlaneGeometry(27,13.5),null,0,6.75,-6.056,{cast:false})}
  /* caseback */
  {const L=LY.back;add(L,turn([[14.2,-6.35,.05,1],[14.5,-6.75,.15,0],[17.9,-6.45,.3,1],[18.75,-5.3,.2,1],[18.6,-4.72,.05,0],[14.2,-4.72,.05,1]],200),[m('circ','back'),m('polish','back')]);
    const q=add(L,turn([[14.2,-6.2],[14.2,-6.6,.12],[0,-6.72]].reverse(),96,false),m('glass','backglass',{}),0,0,0,{cast:false,recv:false});q.renderOrder=20;
    for(let i=0;i<6;i++){const a=(i+.5)*TAU/6;screw(L,'back',16.4*Math.cos(a),16.4*Math.sin(a),-6.5,-1,.7,a)}}
  /* a dress watch has a narrow bezel: everything outside the dial opening is drawn in by 1.35 mm */
  {const IN=1.35,pull=(g,f)=>{const a=g.attributes.position;for(let i=0;i<a.count;i++)f(a,i);a.needsUpdate=true;g.computeBoundingSphere()},ring=(a,i)=>{const x=a.getX(i),y=a.getY(i),r=Math.hypot(x,y);if(r>15.5){const s=(15.5+(r-15.5)*(1-IN/3.7))/r;a.setXY(i,x*s,y*s)}},inY=(a,i)=>{const y=a.getY(i);a.setY(i,y-Math.sign(y)*IN)};
   const nm=o=>((Array.isArray(o.material)?o.material[0]:o.material).name||'').split('|')[1]?.split('{')[0];
   LY.case.children.forEach(o=>{if(!o.isMesh)return;const n=nm(o);if(n==='case')pull(o.geometry,ring);else if(n==='lugs'){if(Math.abs(o.position.y)>1)o.position.y-=Math.sign(o.position.y)*IN;else pull(o.geometry,inY)}});N.crown.position.x-=IN;
   LY.back.children.forEach(o=>{if(!o.isMesh)return;const r=Math.hypot(o.position.x,o.position.y);if(r>15){o.position.x*=.965;o.position.y*=.965}else if(r<.1&&(nm(o)==='back'||nm(o)==='backglass'))pull(o.geometry,ring)});
   /* lugs narrow towards their tips and flare where they meet the case; the strap end follows the curve of the case */
   {const L=LY.case;L.children.forEach(o=>{if(!o.isMesh||nm(o)!=='lugs')return;if(Math.abs(o.position.y)>1){o.position.y=Math.sign(o.position.y)*20.75;return}const a=o.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=a.getX(i),y=a.getY(i),z=a.getZ(i),sx=Math.sign(x),sy=Math.sign(y),ay=Math.abs(y),t=Math.max(0,Math.min(1,(ay-13)/10)),u=Math.abs(x)-11.75,fl=Math.max(0,1-(ay-11)/6);a.setXYZ(i,sx*(11.75-.62*t+u*(1-.42*t)+(u>0?fl*fl*1.5:0)),sy*(ay>16?16+(ay-16)*.84:ay),z)}a.needsUpdate=true;o.geometry.computeBoundingSphere()})}
   const fitY=(x,y)=>{const ay=Math.abs(y),f=Math.max(0,1-(ay-20.2)/9),c=Math.sqrt(Math.max(0,18.25*18.25-x*x*.82));return Math.sign(y)*(ay-Math.min(1,f)*(20.25-c))};
   const M=new T.Matrix4();LY.strap.children.forEach(o=>{if(o.isInstancedMesh){for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.elements[13]-=Math.sign(M.elements[13])*IN;M.elements[13]=fitY(M.elements[12],M.elements[13]);o.setMatrixAt(i,M)}o.instanceMatrix.needsUpdate=true}else{pull(o.geometry,inY);pull(o.geometry,(a,i)=>a.setY(i,fitY(a.getX(i),a.getY(i))))}})}
  return{root,LY,N,m}}

/* printing on the dial, the bridge and the rotor */
export function print(N,m,maxAniso){
  const tex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');f(g);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=maxAniso;return t};
  const ink=(t,c,part,metal=0)=>{const q=m('dark',part,{print:c,metal,r:metal?.35:.6,c});q.map=t;q.transparent=true;q.depthWrite=false;q.polygonOffset=true;q.polygonOffsetFactor=-2;q.polygonOffsetUnits=-2;q.needsUpdate=true;return q};
  const F=(g,s,w=500)=>g.font=`${w} ${s}px Archivo,"Helvetica Neue",Arial,sans-serif`;
  const sp=(g,t,x,y,ls)=>{const W=[...t].reduce((s,c)=>s+g.measureText(c).width+ls,-ls);let u=x-W/2;g.textAlign='left';for(const c of t){g.fillText(c,u,y);u+=g.measureText(c).width+ls}};
  const S=2560,k=S/30.2;
  N.print.material=ink(tex(S,S,g=>{g.translate(S/2,S/2);g.fillStyle=g.strokeStyle='#fff';
    for(let i=0;i<240;i++){const a=i/240*TAU,q=i%4===0,h=i%20===0,r0=13.75,r1=h?14.55:q?14.35:14.05;g.lineWidth=(h?.13:q?.07:.032)*k;g.beginPath();g.moveTo(Math.sin(a)*r0*k,-Math.cos(a)*r0*k);g.lineTo(Math.sin(a)*r1*k,-Math.cos(a)*r1*k);g.stroke()}
    g.lineWidth=.045*k;g.beginPath();g.arc(0,0,13.75*k,0,TAU);g.stroke();
    /* a plain plaque in the engine turning for the name */
    F(g,.92*k,560);F(g,1.28*k,720);sp(g,'OXYD',0,-4.5*k,.5*k);F(g,.5*k,600);sp(g,'295 °C',0,-3.6*k,.12*k);
    for(let i=0;i<60;i++){const a=i/60*TAU,h=i%15===0,q=i%5===0;g.lineWidth=(h?.075:.035)*k;g.beginPath();g.moveTo(Math.sin(a)*(h?2.6:q?2.8:2.95)*k,7*k-Math.cos(a)*(h?2.6:q?2.8:2.95)*k);g.lineTo(Math.sin(a)*3.2*k,7*k-Math.cos(a)*3.2*k);g.stroke()}}),'#15171c','dial');
  N.engrave.visible=false;
  N.rprint.rotation.x=Math.PI;N.rprint.material=ink(tex(2700,1350,g=>{g.translate(1350,0);g.fillStyle='#fff';F(g,92,560);const t='AUTOMATIC   ·   28 800 VIBRATIONS PER HOUR',ls=17,R=1244;const w=[...t].map(c=>g.measureText(c).width+ls),W=w.reduce((a,b)=>a+b,0);let a=-W/R/2;g.textAlign='center';[...t].forEach((c,i)=>{const b=a+w[i]/R/2;g.save();g.rotate(-b);g.fillText(c,0,R-0+32);g.restore();a+=w[i]/R})}),'#2a2d33','rim',.6)}
