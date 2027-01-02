// The photo laid on the head: every point of the skin picture looks up where the camera saw it. Plain JavaScript, no graphics chip.
export function normals(V,F,own){const N=new Float32Array(V.length);for(let i=0;i<F.length;i+=3){const a=own?own[F[i]]*3:F[i]*3,b=own?own[F[i+1]]*3:F[i+1]*3,c=own?own[F[i+2]]*3:F[i+2]*3,ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2],x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;for(const k of[a,b,c]){N[k]+=x;N[k+1]+=y;N[k+2]+=z}}for(let i=0;i<N.length;i+=3){const l=Math.hypot(N[i],N[i+1],N[i+2])||1;N[i]/=l;N[i+1]/=l;N[i+2]/=l}return N}
export function raster(W,H,n,at,put){   // at(t) -> six numbers x,y of a triangle or null; put(pixel,t,a,b,c)
  for(let t=0;t<n;t++){const q=at(t);if(!q)continue;const[ax,ay,bx,by,cx,cy]=q,d=(by-cy)*(ax-cx)+(cx-bx)*(ay-cy);if(Math.abs(d)<1e-9)continue;
    const x0=Math.max(0,Math.floor(Math.min(ax,bx,cx)-.5)),x1=Math.min(W-1,Math.ceil(Math.max(ax,bx,cx))),y0=Math.max(0,Math.floor(Math.min(ay,by,cy)-.5)),y1=Math.min(H-1,Math.ceil(Math.max(ay,by,cy)));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const X=x+.5,Y=y+.5,a=((by-cy)*(X-cx)+(cx-bx)*(Y-cy))/d,b=((cy-ay)*(X-cx)+(ax-cx)*(Y-cy))/d,c=1-a-b;if(a>-.02&&b>-.02&&c>-.02)put(y*W+x,t,a,b,c)}}}
export const place=(V,c,w,h)=>{const n=V.length/3,o=new Float32Array(n*3),{R,t,f}=c;for(let i=0;i<n;i++){const X=V[3*i],Y=V[3*i+1]-.27,Z=V[3*i+2]-.06,z=R[6]*X+R[7]*Y+R[8]*Z+t[2];o[3*i]=f*(R[0]*X+R[1]*Y+R[2]*Z+t[0])/z+w/2;o[3*i+1]=f*(R[3]*X+R[4]*Y+R[5]*Z+t[1])/z+h/2;o[3*i+2]=z}return o};
export function fill(rgb,w,S,min=.02){   // holes: from ever coarser pictures of what is known
  const L=[{rgb,w,S}];while(L.at(-1).S>2){const p=L.at(-1),s=p.S>>1,q=new Float32Array(s*s*3),g=new Float32Array(s*s);for(let y=0;y<s;y++)for(let x=0;x<s;x++){let sw=0,a=0,b=0,c=0;for(let k=0;k<4;k++){const i=(2*y+(k>>1))*p.S+2*x+(k&1),W=p.w[i];sw+=W;a+=W*p.rgb[3*i];b+=W*p.rgb[3*i+1];c+=W*p.rgb[3*i+2]}const i=y*s+x;if(sw>0){q[3*i]=a/sw;q[3*i+1]=b/sw;q[3*i+2]=c/sw}g[i]=Math.min(1,sw)}L.push({rgb:q,w:g,S:s})}
  for(let l=L.length-2;l>=0;l--){const p=L[l],q=L[l+1];for(let y=0;y<p.S;y++)for(let x=0;x<p.S;x++){const i=y*p.S+x,W=Math.min(1,p.w[i]);if(W>=1)continue;const fx=Math.max(0,Math.min(q.S-1,x/2-.25)),fy=Math.max(0,Math.min(q.S-1,y/2-.25)),a=fx|0,b=fy|0,u=fx-a,v=fy-b,a1=Math.min(a+1,q.S-1),b1=Math.min(b+1,q.S-1);for(let k=0;k<3;k++){const c=(q.rgb[3*(b*q.S+a)+k]*(1-u)+q.rgb[3*(b*q.S+a1)+k]*u)*(1-v)+(q.rgb[3*(b1*q.S+a)+k]*(1-u)+q.rgb[3*(b1*q.S+a1)+k]*u)*v;p.rgb[3*i+k]=p.rgb[3*i+k]*W+c*(1-W)}p.w[i]=1}}
  return rgb}
export function paint(H,V,cam,img,{S=1024,keep=null,lo=.18,wide=.35,rim=0}={}){   // keep(x,y) 0..1: how much of this point of the photo is skin
  const w=img.width,h=img.height,cv=new OffscreenCanvas(w,h),x=cv.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0);const D=x.getImageData(0,0,w,h).data;
  const Q=place(V,cam,w,h),N=normals(V,H.F,H.own),q=w/Math.max(1,Math.round(w/640)),sc=q/w,zw=Math.round(w*sc),zh=Math.round(h*sc),Z=new Float32Array(zw*zh).fill(1e9),F=H.F,own=H.own,n=F.length/3;
  raster(zw,zh,n,t=>{const a=own[F[3*t]]*3,b=own[F[3*t+1]]*3,c=own[F[3*t+2]]*3;return[Q[a]*sc,Q[a+1]*sc,Q[b]*sc,Q[b+1]*sc,Q[c]*sc,Q[c+1]*sc]},(p,t,a,b,c)=>{const z=a*Q[own[F[3*t]]*3+2]+b*Q[own[F[3*t+1]]*3+2]+c*Q[own[F[3*t+2]]*3+2];if(z<Z[p])Z[p]=z});
  // next to an outline (jaw over neck, nose over cheek) the photo may show the wrong side: stay a little away
  let bad=null;if(rim){bad=new Uint8Array(zw*zh);const r=Math.max(1,Math.round(rim*zw));for(let y=1;y<zh-1;y++)for(let X=1;X<zw-1;X++){const i=y*zw+X,z=Z[i];if(z>1e8)continue;for(const[j,dx,dy]of[[i+1,1,0],[i-1,-1,0],[i+zw,0,1],[i-zw,0,-1]])if(Z[j]-z>.012){for(let k=1;k<=r;k++)for(let q=-r;q<=r;q++){const a=X+dx*k+(dy?q:0),b=y+dy*k+(dx?q:0);if(a>=0&&b>=0&&a<zw&&b<zh&&Z[b*zw+a]>z+.008)bad[b*zw+a]=1}}}}
  const rgb=new Float32Array(S*S*3),W=new Float32Array(S*S),used=new Uint8Array(S*S),pos=new Float32Array(S*S*3),nrm=new Float32Array(S*S*3),{R,t:T}=cam;
  // the eye of the camera in the head's own space
  const cx=-(R[0]*T[0]+R[3]*T[1]+R[6]*T[2]),cy=-(R[1]*T[0]+R[4]*T[1]+R[7]*T[2])+.27,cz=-(R[2]*T[0]+R[5]*T[1]+R[8]*T[2])+.06;
  raster(S,S,n,t=>{if(H.comp[own[F[3*t]]])return null;const a=F[3*t]*2,b=F[3*t+1]*2,c=F[3*t+2]*2,u=H.uv;return[u[a]*S,(1-u[a+1])*S,u[b]*S,(1-u[b+1])*S,u[c]*S,(1-u[c+1])*S]},(p,t,a,b,c)=>{
    if(used[p])return;used[p]=1;const i=own[F[3*t]]*3,j=own[F[3*t+1]]*3,k=own[F[3*t+2]]*3,m=(A,e)=>a*A[i+e]+b*A[j+e]+c*A[k+e],X=m(V,0),Y=m(V,1),ZZ=m(V,2);pos[3*p]=X;pos[3*p+1]=Y;pos[3*p+2]=ZZ;
    let nx=m(N,0),ny=m(N,1),nz=m(N,2),l=Math.hypot(nx,ny,nz)||1,dx=cx-X,dy=cy-Y,dz=cz-ZZ,e=Math.hypot(dx,dy,dz),cs=(nx*dx+ny*dy+nz*dz)/l/e;nrm[3*p]=nx/l;nrm[3*p+1]=ny/l;nrm[3*p+2]=nz/l;if(cs<lo*.66)return;
    const px=m(Q,0),py=m(Q,1),z=m(Q,2);if(px<1||py<1||px>w-2||py>h-2)return;if(z>Z[Math.min(zh-1,py*sc|0)*zw+Math.min(zw-1,px*sc|0)]+.005)return;if(bad&&bad[Math.min(zh-1,py*sc|0)*zw+Math.min(zw-1,px*sc|0)])return;
    let g=Math.min(1,Math.max(0,(cs-lo)/wide));g*=g*(3-2*g);if(keep)g*=keep(px,py);if(g<=0)return;
    const fx=px-.5,fy=py-.5,a0=fx|0,b0=fy|0,u=fx-a0,v=fy-b0,o=(b0*w+a0)*4;for(let c=0;c<3;c++)rgb[3*p+c]=((D[o+c]*(1-u)+D[o+4+c]*u)*(1-v)+(D[o+4*w+c]*(1-u)+D[o+4*w+4+c]*u)*v);W[p]=g});
  return{rgb,W,used,pos,nrm,S,Q}}
