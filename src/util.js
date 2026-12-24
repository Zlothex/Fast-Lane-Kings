import * as T from 'three';
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const lerp=(a,b,t)=>a+(b-a)*t;
export const sst=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export function rng(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const h=(x,y)=>{let n=Math.imul(x,374761393)+Math.imul(y,668265263)|0;n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296};
export function noise(x,y){const i=Math.floor(x),j=Math.floor(y);let u=x-i,v=y-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(h(i,j),h(i+1,j),u),lerp(h(i,j+1),h(i+1,j+1),u),v)}
export function fbm(x,y,o=5){let a=.5,s=0;for(let i=0;i<o;i++){s+=a*noise(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s}
export function tab(keys,rows){ // monotone-ish catmull over z
 return z=>{let i=0;while(i<rows.length-2&&z>rows[i+1][0])i++;const a=rows[i],b=rows[i+1],p=rows[Math.max(0,i-1)],n=rows[Math.min(rows.length-1,i+2)];
 const d=b[0]-a[0],t=clamp((z-a[0])/d),o={};
 keys.forEach((k,j)=>{j++;const m0=i?(b[j]-p[j])/(b[0]-p[0])*d:(b[j]-a[j]),m1=i<rows.length-2?(n[j]-a[j])/(n[0]-a[0])*d:(b[j]-a[j]);const t2=t*t,t3=t2*t;
 o[k]=(2*t3-3*t2+1)*a[j]+(t3-2*t2+t)*m0+(-2*t3+3*t2)*b[j]+(t3-t2)*m1});return o}}
export function noiseTex(n=512,seed=3){const r=rng(seed),d=new Uint8Array(n*n*4);const g=[];
 const oct=(p)=>{const a=new Float32Array(p*p).map(()=>r());return(x,y)=>{const u=x/n*p,v=y/n*p,i=u|0,j=v|0;let f=u-i,q=v-j;f=f*f*(3-2*f);q=q*q*(3-2*q);const A=(a_,b_)=>a[(b_%p)*p+a_%p];return lerp(lerp(A(i,j),A(i+1,j),f),lerp(A(i,j+1),A(i+1,j+1),f),q)}};
 const mk=l=>l.map(p=>oct(p));const A=mk([4,8,16,32,64]),B=mk([32,64,128,256]),C=mk([128,256]);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){let k=(y*n+x)*4,s=0,a=.5;for(const f of A){s+=a*f(x,y);a*=.55}d[k]=clamp(s/1.05)*255;s=0;a=.5;for(const f of B){s+=a*f(x,y);a*=.6}d[k+1]=clamp(s/1.05)*255;d[k+2]=(C[0](x,y)*.4+C[1](x,y)*.3+r()*.3)*255;d[k+3]=255}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function canvasTex(w,h,f,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export function leafCanvas(n,f){const c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d',{willReadFrequently:true});f(x,n,n);const d=x.getImageData(0,0,n,n).data;const o=new Uint8Array(n*n*4);let R=0,G=0,B=0,k=0;for(let i=0;i<d.length;i+=4)if(d[i+3]>200){R+=d[i];G+=d[i+1];B+=d[i+2];k++}R/=k;G/=k;B/=k;
 for(let y=0;y<n;y++)for(let q=0;q<n;q++){const i=(y*n+q)*4,j=((n-1-y)*n+q)*4,a=d[i+3];const s=a>200;o[j]=s?d[i]:R;o[j+1]=s?d[i+1]:G;o[j+2]=s?d[i+2]:B;o[j+3]=a}
 const t=new T.DataTexture(o,n,n);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function grid(nu,nv,f){const p=[],uv=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){const q=f(i/nu,j/nv);p.push(q[0],q[1],q[2]);uv.push(q[3]??i/nu,q[4]??j/nv)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
