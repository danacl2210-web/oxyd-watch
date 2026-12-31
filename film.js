/* the ground is lit and then goes through the film curve like everything else. This runs the curve backwards, so a chosen screen colour comes out as chosen */
const inv=m=>{const[a,b,c,d,e,f,g,h,i]=m,A=e*i-f*h,B=f*g-d*i,C=d*h-e*g,D=a*A+b*B+c*C;return[A/D,(c*h-b*i)/D,(b*f-c*e)/D,B/D,(a*i-c*g)/D,(c*d-a*f)/D,C/D,(b*g-a*h)/D,(a*e-b*d)/D]},mul=(m,v)=>[0,1,2].map(r=>m[r]*v[0]+m[r+3]*v[1]+m[r+6]*v[2]);
const IA=inv([.6274,.0691,.0164,.3293,.9195,.0880,.0433,.0113,.8956]),IB=inv([1.6605,-.1246,-.0182,-.5876,1.1329,-.1006,-.0728,-.0083,1.1187]),II=inv([.856627153,.137318973,.111898213,.095121241,.761241991,.076799419,.048251606,.101439036,.811302368]),IO=inv([1.127100582,-.141329763,-.141329763,-.110606643,1.157823702,-.110606643,-.016493939,-.016493939,1.251936407]);
const poly=x=>15.5*x**6-40.14*x**5+31.96*x**4-6.868*x**3+.4298*x*x+.1191*x-.00232;
export function unfilm(hex,ex=1.2,con=1.2,sat=1.1){const n=parseInt(hex.slice(1),16);let v=[n>>16&255,n>>8&255,n&255].map(x=>{x/=255;return x<=.04045?x/12.92:((x+.055)/1.055)**2.4});
  v=mul(IO,mul(IB,v).map(x=>Math.max(0,x)**(1/2.2)));const L=.2126*v[0]+.7152*v[1]+.0722*v[2];v=v.map(x=>L+(x-L)/sat).map(y=>{let a=0,b=1;for(let i=0;i<30;i++){const m=(a+b)/2;poly(m)<y?a=m:b=m}return Math.min(.93,a)});
  return mul(IA,mul(II,v.map(x=>2**(((x-.5)/con+.5)*16.5-12.47393)))).map(x=>x/ex)}
