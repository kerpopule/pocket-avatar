// The shape of a face from ONE photo, in the browser: 729 points (Google's small finder) -> shape, place and expression of Google's head (GNM). Nothing leaves the page.
import * as ort from './x/ort/ort.wasm.min.js';
ort.env.wasm.wasmPaths=new URL('./x/ort/',import.meta.url).href;ort.env.wasm.numThreads=self.crossOriginIsolated?Math.min(4,navigator.hardwareConcurrency||2):1;
export async function load(base=new URL('./x/head/',import.meta.url).href){
  const J=await(await fetch(base+'head.json')).json(),B=await(await fetch(base+'head.bin')).arrayBuffer(),H={n:J.n,nid:J.nid,nex:J.nex};
  const K={int8:Int8Array,uint8:Uint8Array,float32:Float32Array,int32:Int32Array,uint32:Uint32Array};
  for(const k in J)if(Array.isArray(J[k])){const[o,c,t]=J[k];H[k]=new K[t](B,o,c)}
  const mj=await(await fetch(base+'morph.json')).json(),mb=await(await fetch(base+'morph.bin')).arrayBuffer();H.morph={};for(const k in mj){const q=new Int8Array(mb,mj[k][0],H.n*3),f=new Float32Array(H.n*3);for(let i=0;i<f.length;i++)f[i]=q[i]*mj[k][1];H.morph[k]=f}
  return H}
let net;
export async function points(img){   // 729 points in the picture, with how sure each is
  net??=await ort.InferenceSession.create(new URL('./x/net/landmarks.onnx',import.meta.url).href,{executionProviders:['wasm']});
  const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,c=new OffscreenCanvas(448,448),x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';
  let bx=w/2,by=h*.42,side=Math.min(w,h)*.75,P,S;
  for(let pass=0;pass<4;pass++){
    x.fillStyle='#000';x.fillRect(0,0,448,448);const s=448/side;x.setTransform(s,0,0,s,-(bx-side/2)*s,-(by-side/2)*s);x.drawImage(img,0,0);x.setTransform(1,0,0,1,0,0);
    const d=x.getImageData(0,0,448,448).data,t=new Uint8Array(448*448*3);for(let i=0,j=0;i<d.length;i+=4){t[j++]=d[i];t[j++]=d[i+1];t[j++]=d[i+2]}
    const r=await net.run({image:new ort.Tensor('uint8',t,[1,448,448,3])}),p=r.landmarks_pixel.data,v=r.landmarks_variances.data,k=v.length/729;
    P=new Float64Array(1458);S=new Float64Array(729);let a=1e9,b=1e9,e=-1e9,f=-1e9;
    for(let i=0;i<729;i++){const X=P[2*i]=p[2*i]/s+bx-side/2,Y=P[2*i+1]=p[2*i+1]/s+by-side/2;S[i]=Math.sqrt(Math.max(v[i*k],0))/s;a=Math.min(a,X);b=Math.min(b,Y);e=Math.max(e,X);f=Math.max(f,Y)}
    bx=(a+e)/2;by=(b+f)/2;side=Math.max(e-a,f-b)*1.2}
  return{P,S,w,h,side}}
const rot=(r)=>{const t=Math.hypot(...r);if(t<1e-9)return[1,0,0,0,1,0,0,0,1];const[x,y,z]=r.map(v=>v/t),c=Math.cos(t),s=Math.sin(t),C=1-c;return[c+x*x*C,x*y*C-z*s,x*z*C+y*s,y*x*C+z*s,c+y*y*C,y*z*C-x*s,z*x*C-y*s,z*y*C+x*s,c+z*z*C]};
const mul=(a,b)=>[0,1,2].flatMap(i=>[0,1,2].map(j=>a[3*i]*b[j]+a[3*i+1]*b[3+j]+a[3*i+2]*b[6+j]));
function solve(A,b,n){   // Cholesky
  for(let j=0;j<n;j++){let s=A[j*n+j];for(let k=0;k<j;k++)s-=A[j*n+k]**2;const d=A[j*n+j]=Math.sqrt(s);for(let i=j+1;i<n;i++){let q=A[i*n+j];for(let k=0;k<j;k++)q-=A[i*n+k]*A[j*n+k];A[i*n+j]=q/d}}
  for(let i=0;i<n;i++){let q=b[i];for(let k=0;k<i;k++)q-=A[i*n+k]*b[k];b[i]=q/A[i*n+i]}
  for(let i=n-1;i>=0;i--){let q=b[i];for(let k=i+1;k<n;k++)q-=A[k*n+i]*b[k];b[i]=q/A[i*n+i]}return b}
const IRIS=i=>(i>=291&&i<299)||(i>=647&&i<655);
// views: one or more pictures of the same person. The shape is shared, place and expression belong to each picture
export function fit(H,views,{fov=[22,30,40,55],lid=1,lex=1.2,iters=7}={}){
  const nI=H.nid,nE=H.nex,nV=views.length,N=nI+nV*(nE+6);let best=null;
  const run=(deg,it,start)=>{
    const id=start?start.id.slice():new Float64Array(nI),vs=views.map((v,q)=>{const f=Math.hypot(v.w,v.h)/(2*Math.tan(deg*Math.PI/360));if(start)return{f,ex:start.vs[q].ex.slice(),R:start.vs[q].R.slice(),t:start.vs[q].t.slice()};
      let a=1e9,b=-1e9,c=0,d=0;for(let i=0;i<729;i++){a=Math.min(a,v.P[2*i+1]);b=Math.max(b,v.P[2*i+1]);c+=v.P[2*i];d+=v.P[2*i+1]}const z=f*.27/(b-a);return{f,ex:new Float64Array(nE),R:[1,0,0,0,-1,0,0,0,-1],t:[(c/729-v.w/2)/f*z,(d/729-v.h/2)/f*z,z]}});
    let cost=0,err=0;
    for(let k=0;k<=it;k++){
      const A=new Float64Array(N*N),b=new Float64Array(N);cost=0;err=0;let ne=0;
      for(let i=0;i<nI;i++){A[i*N+i]=lid;b[i]=-lid*id[i];cost+=lid*id[i]**2}
      views.forEach((v,q)=>{const o=nI+q*(nE+6),c=vs[q],{R,t,f}=c,row=new Float64Array(nI+nE+6),s0=v.side*.0022;
        for(let i=0;i<nE;i++){A[(o+i)*N+o+i]=lex;b[o+i]=-lex*c.ex[i];cost+=lex*c.ex[i]**2}
        for(let j=nE;j<nE+6;j++)A[(o+j)*N+o+j]+=1e-6;
        for(let l=0;l<729;l++){if(IRIS(l))continue;const vi=H.L[l];let X=H.V[3*vi],Y=H.V[3*vi+1],Z=H.V[3*vi+2];
          for(let i=0;i<nI;i++){const g=(i*729+l)*3,a=id[i];X+=a*H.LI[g];Y+=a*H.LI[g+1];Z+=a*H.LI[g+2]}
          for(let i=0;i<nE;i++){const g=(i*729+l)*3,a=c.ex[i];X+=a*H.LE[g];Y+=a*H.LE[g+1];Z+=a*H.LE[g+2]}
          const Yc=Y-.27,Zc=Z-.06,x=R[0]*X+R[1]*Yc+R[2]*Zc,y=R[3]*X+R[4]*Yc+R[5]*Zc,z=R[6]*X+R[7]*Yc+R[8]*Zc,px=x+t[0],py=y+t[1],pz=z+t[2],u=px/pz,w=py/pz;
          const r=[v.P[2*l]-v.w/2-f*u,v.P[2*l+1]-v.h/2-f*w],e=Math.hypot(...r),low=Y<.17?.15:1,sg2=s0*s0+v.S[l]**2,hw=1/(1+e*e/(36*sg2));let W=H.LT[l]*low*hw/sg2*.25;cost+=W*e*e;if(low==1){err+=e;ne++}
          if(k===it)continue;
          for(let a=0;a<2;a++){const gx=a?0:f/pz,gy=a?f/pz:0,gz=-(a?w:u)*f/pz,m0=gx*R[0]+gy*R[3]+gz*R[6],m1=gx*R[1]+gy*R[4]+gz*R[7],m2=gx*R[2]+gy*R[5]+gz*R[8];
            for(let i=0;i<nI;i++){const g=(i*729+l)*3;row[i]=m0*H.LI[g]+m1*H.LI[g+1]+m2*H.LI[g+2]}
            for(let i=0;i<nE;i++){const g=(i*729+l)*3;row[nI+i]=m0*H.LE[g]+m1*H.LE[g+1]+m2*H.LE[g+2]}
            const j=nI+nE;row[j]=gz*y-gy*z;row[j+1]=gx*z-gz*x;row[j+2]=gy*x-gx*y;row[j+3]=gx;row[j+4]=gy;row[j+5]=gz;
            const M=row.length,at=i=>i<nI?i:i-nI+o;
            for(let i=0;i<M;i++){const wi=row[i]*W;if(!wi)continue;const I=at(i);b[I]+=wi*r[a];const Q=I*N;for(let h=0,e=Math.min(i+1,nI);h<e;h++)A[Q+h]+=wi*row[h];if(i>=nI)for(let h=nI;h<=i;h++)A[Q+h-nI+o]+=wi*row[h]}}}});
      if(k===it){err/=ne;break}
      solve(A,b,N);for(let i=0;i<nI;i++)id[i]+=b[i];
      vs.forEach((c,q)=>{const o=nI+q*(nE+6);for(let i=0;i<nE;i++)c.ex[i]+=b[o+i];c.R=mul(rot([b[o+nE],b[o+nE+1],b[o+nE+2]]),c.R);for(let i=0;i<3;i++)c.t[i]+=b[o+nE+3+i]})}
    return{deg,id,vs,cost,err}};
  const tries=fov.map(d=>run(d,4));best=tries.reduce((a,b)=>b.cost<a.cost?b:a);best=run(best.deg,iters,best);best.tries=tries.map(t=>[t.deg,+t.cost.toFixed(1),+t.err.toFixed(2)]);return best}
export function shape(H,id,ex,slim){   // all corners
  const V=Float32Array.from(H.V),n3=H.n*3;for(let i=0;i<H.nid;i++){const a=id[i]*H.IDS[i],o=i*n3;if(a)for(let k=0;k<n3;k++)V[k]+=a*H.ID[o+k]}
  if(ex)for(let i=0;i<H.nex;i++){const a=ex[i]*H.EXS[i],o=i*n3;if(a)for(let k=0;k<n3;k++)V[k]+=a*H.EX[o+k]}
  // a woman's head is drawn larger on her body: her neck is not
  if(slim)for(let i=0;i<H.n;i++){if(H.comp[i])continue;const y=H.V[3*i+1],z=H.V[3*i+2];let w=(.212-.25*Math.max(0,z-.03)-y)/.026;if(w<=0)continue;w=Math.min(1,w);w=w*w*(3-2*w)*slim;V[3*i]*=1-w;V[3*i+2]-=w*.7*(V[3*i+2]-.008)}return V}
