// which parts of the photo are hair, skin, clothes (MediaPipe, Apache-2.0), on the processor
import{ImageSegmenter}from'./see/vision.js';import see from'./see/see.js';let S;const here=f=>new URL(f,import.meta.url).href;
export async function parts(img){if(!S)self.ModuleFactory=see;S??=await ImageSegmenter.createFromOptions({wasmLoaderPath:'',wasmBinaryPath:here('./see/see.wasm')},{baseOptions:{modelAssetPath:new URL('./x/multi.tflite',import.meta.url).href,delegate:'CPU'},runningMode:'IMAGE',outputConfidenceMasks:true,outputCategoryMask:false});
  const c=new OffscreenCanvas(img.width,img.height);c.getContext('2d').drawImage(img,0,0);const r=S.segment(await createImageBitmap(c)),m=r.confidenceMasks,w=m[0].width,h=m[0].height,o=m.map(q=>q.getAsFloat32Array().slice());r.close();
  // near hair nothing counts as clean skin
  {const a=o[1],t=new Float32Array(a.length),r=Math.max(1,Math.round(w/110));for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=0;for(let i=-r;i<=r;i++)q=Math.max(q,a[y*w+Math.max(0,Math.min(w-1,x+i))]);t[y*w+x]=q}const u=o[6]=new Float32Array(a.length);for(let y=0;y<h;y++)for(let x=0;x<w;x++){let q=0;for(let i=-r;i<=r;i++)q=Math.max(q,t[Math.max(0,Math.min(h-1,y+i))*w+x]);u[y*w+x]=q}}
  const at=k=>(x,y)=>{const u=Math.max(0,Math.min(w-1.001,x/img.width*w-.5)),v=Math.max(0,Math.min(h-1.001,y/img.height*h-.5)),a=u|0,b=v|0,s=u-a,t=v-b,d=o[k],i=b*w+a;return(d[i]*(1-s)+d[i+1]*s)*(1-t)+(d[i+w]*(1-s)+d[i+w+1]*s)*t};
  return{hair:at(1),wide:at(6),body:at(2),face:at(3),cloth:at(4),other:at(5),w,h}}
