# MY: 'vw_beetle_1969' (Matej Ondra, CC BY 4.0, sketchfab.com/3d-models/vw-beetle-1969-3d166ec739cb440984cbcd17608675e0) modelini parçalara ayırır.
# Model dosyası büyük olduğu için depoda yoktur; yolu komutta ver. Sonra tools/packkit.mjs çalıştırılır.
import json,struct,numpy as np,collections
from PIL import Image
b=open('/tmp/view/b.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);o=28+n
def acc(i):
    a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];t={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]
    s=o+v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);sz=np.dtype(t).itemsize*c
    if st and st!=sz: return np.stack([np.frombuffer(b,t,c,s+k*st) for k in range(a['count'])])
    return np.frombuffer(b,t,c*a['count'],s).reshape(-1,c).copy()
def M(nd):
    if 'matrix' in nd:return np.array(nd['matrix']).reshape(4,4).T
    m=np.eye(4)
    if 'scale' in nd:m=np.diag(nd['scale']+[1])
    if 'rotation' in nd:
        x,y,z,w=nd['rotation'];R=np.eye(4);R[:3,:3]=[[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]];m=R@m
    if 'translation' in nd:
        t=np.eye(4);t[:3,3]=nd['translation'];m=t@m
    return m
tx=lambda i:np.asarray(Image.open(f'/tmp/view/t{i}.png').convert('RGBA')).astype(float)/255
T=[tx(i) for i in range(18)]
MT=[(0,1,2,4),(5,6,7,None),(9,10,11,None),(13,14,15,17)]
out=[]
def walk(i,W,name):
    nd=j['nodes'][i];W=W@M(nd);nm=nd.get('name') if nd.get('name','').startswith('Object') else name
    if 'mesh' in nd:
        for p in j['meshes'][nd['mesh']]['primitives']:
            P=acc(p['attributes']['POSITION']);N=acc(p['attributes']['NORMAL']);U=acc(p['attributes']['TEXCOORD_0']);I=acc(p['indices']).reshape(-1,3).astype(int)
            P=(np.c_[P,np.ones(len(P))]@W.T)[:,:3];N=N@np.linalg.inv(W[:3,:3]);N/=np.linalg.norm(N,axis=1)[:,None]+1e-9
            out.append((nm,p['material'],P,N,U,I))
    for c in nd.get('children',[]):walk(c,W,nm)
for r in j['scenes'][0]['nodes']:walk(r,np.eye(4),'')
A=np.concatenate([q[2] for q in out]);lo,hi=A.min(0),A.max(0);print('gercek kutu',lo,hi)
S=4.05/(hi[2]-lo[2]);cx=(lo[0]+hi[0])/2;cz=(lo[2]+hi[2])/2;print('olcek',S,'gen',(hi[0]-lo[0])*S,'yuk',(hi[1]-lo[1])*S)
isl=[]
for k,(nm,mt,P,N,U,I) in enumerate(out):
    P=(P-[cx,lo[1],cz])*S;P[:,0]*=-1;P[:,2]*=-1;N=N*[-1,1,-1]
    par=np.arange(len(P))
    def f(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    for t in I:
        a,b_,c=map(f,t);par[b_]=a;par[f(c)]=a
    R=np.array([f(a) for a in I[:,0]]);C=U[I].mean(1)%1
    def s(i):
        if i is None:return np.zeros((len(C),4))
        im=T[i];h,w=im.shape[:2];return im[np.minimum((C[:,1]*h).astype(int),h-1),np.minimum((C[:,0]*w).astype(int),w-1)]
    a_,mr,em,tr=[s(i) for i in MT[mt]]
    for r in np.unique(R):
        q=R==r;pt=P[I[q]].reshape(-1,3);area=np.linalg.norm(np.cross(P[I[q][:,1]]-P[I[q][:,0]],P[I[q][:,2]]-P[I[q][:,0]]),axis=1)
        w=area+1e-12;av=lambda x:np.average(x,axis=0,weights=w)
        isl.append(dict(k=k,o=nm,mt=mt,r=int(r),n=int(q.sum()),c=np.median(a_[q],0).round(2).tolist(),met=round(float(np.median(mr[q][:,2])),2),ro=round(float(np.median(mr[q][:,1])),2),tr=round(float(np.median(tr[q][:,0])),2),lo=pt.min(0).round(2).tolist(),hi=pt.max(0).round(2).tolist(),em=round(float(em[q][:,:3].max()),2)))
import pickle;pickle.dump((out,S,cx,cz,lo,isl),open('/tmp/my/d.pkl','wb'))
print(len(isl));isl.sort(key=lambda e:-e['n'])
for e in isl[:150]:print(e['k'],e['o'][-3:],e['mt'],e['r'],'n',e['n'],'c',e['c'],'m',e['met'],'r',e['ro'],'t',e['tr'],e['lo'],e['hi'],'e',e['em'])
import pickle,numpy as np,json
from PIL import Image,ImageFilter
out,S,cx,cz,lo,isl=pickle.load(open('/tmp/my/d.pkl','rb'))
D=.09
MR=[np.asarray(Image.open(f'/tmp/view/t{i}.png').convert('RGB').filter(ImageFilter.BoxBlur(3))).astype(float)[:,:,0]/255 for i in(1,6,10,14)]
def code(e):
    c,m,r,t,k,lo,hi=e['c'],e['met'],e['ro'],e['tr'],e['k'],np.array(e['lo']),np.array(e['hi']);ctr=(lo+hi)/2;ext=k>=13
    if e['em']>.5:return -1
    sat=max(c[:3])-min(c[:3]);v=max(c[:3])
    if t>.3 or c[3]<.6:
        return 4 if hi[1]>.95 else 6
    if m>.5:
        if c[0]>.93:return 5 if r<.3 else 19
        return 1
    if c[2]>c[0]+.05:return -2 # mavi plaka
    if v<.52 and sat<.04:return 2
    if k in(9,10):
        if v>.8:return 0
        if .5<ctr[1]+.3 and v<.56:return 11
        return 10
    if k==0 and v<.6:return 10
    if k==12:return 20
    if v>.7:return 0
    if v<.56:return 2
    return 12
big=[];wh={}
par=None
for e in isl:e['code']=code(e)
import collections
print(collections.Counter(e['code'] for e in isl))
# tekerlek adalari
def wheel(e):
    lo,hi=np.array(e['lo']),np.array(e['hi']);z=(lo[2]+hi[2])/2
    return e['k']>=13 and min(abs(lo[0]),abs(hi[0]))>.50 and max(abs(lo[0]),abs(hi[0]))<.74 and any(np.hypot(max(abs(lo[2]-a),abs(hi[2]-a)),0)<.35 for a in(-1.27,1.09)) and lo[1]>-.01 and hi[1]<.68
for e in isl:e['wh']=wheel(e)
# ada -> ucgen
parts=[]
byk=collections.defaultdict(list)
for e in isl:byk[e['k']].append(e)
for k,(nm,mt,P,N,U,I) in enumerate(out):
    P=(P-[cx,lo[1],cz])*S;P[:,0]*=-1;P[:,2]*=-1;P[:,2]+=D;N=N*[-1,1,-1]
    par=np.arange(len(P))
    def f(a):
        while par[a]!=a:par[a]=par[par[a]];a=par[a]
        return a
    for t in I:
        a,b_,c=map(f,t);par[b_]=a;par[f(c)]=a
    R=np.array([f(a) for a in I[:,0]]);A=MR[mt];u=U%1;ao=A[np.minimum((u[:,1]*1024).astype(int),1023),np.minimum((u[:,0]*1024).astype(int),1023)]
    M={e['r']:e for e in byk[k]}
    cd=np.array([M[r]['code'] for r in R]);w=np.array([M[r]['wh'] for r in R]);isle=np.array([k*100000+r for r in R])
    parts.append((P,N,ao,I,cd,w,isle))
pickle.dump((parts,isl),open('/tmp/my/p.pkl','wb'))
# goruntuleyici icin renkli dokum
V=[];C=[];pal={0:(.8,.75,.6),1:(.75,.8,.85),2:(.05,.05,.05),4:(.2,.5,.9),5:(1,1,1),6:(1,1,.3),10:(.5,.3,.2),11:(.6,.1,.1),12:(.9,.4,0),19:(.5,.9,.9),20:(.3,.8,.3),-1:(1,0,1),-2:(0,0,1)}
W=[];
for P,N,ao,I,cd,w,isle in parts:
    V.append(P[I].reshape(-1,3));c=np.array([pal[x] for x in cd]);c[w]=(.9,0,.5);C.append(np.repeat(c,3,0)*np.repeat(np.ones(1),1))
np.concatenate(V).astype('<f4').tofile('/tmp/view/p.bin');np.concatenate(C).astype('<f4').tofile('/tmp/view/c.bin');print(sum(len(x) for x in V)//3)
for e in sorted(isl,key=lambda e:-e['n']):
    if e['code'] in(12,-2,6) or (e['code']==1 and abs(e['lo'][0]+e['hi'][0])<.06 and e['n']>30) or (e['k']>=13 and e['code']==2 and e['lo'][2]>1.3):print(e['code'],e['k'],e['r'],e['n'],e['c'],e['met'],e['lo'],e['hi'])
# ayrıştırılmış Beetle -> ara dosyalar
import pickle,numpy as np,json,os
parts,isl=pickle.load(open('/tmp/my/p.pkl','rb'));M={e['k']*100000+e['r']:e for e in isl};D=.09
os.makedirs('/tmp/kit',exist_ok=True);man={}
def dump(name,v,n,ao,c,t):
    u,inv=np.unique(t,return_inverse=True);t=inv.reshape(-1,3);v,n,ao,c=v[u],n[u],ao[u],c[u]
    np.c_[v,n,ao,c].astype('<f4').tofile(f'/tmp/kit/{name}.v');t.astype('<u4').tofile(f'/tmp/kit/{name}.i');man[name]=[len(v),len(t)];print(name,len(v),len(t))
V=[];N=[];A=[];C=[];I=[];K=[];off=0
def recode(i):
    e=M[i];c=e['code'];lo,hi=np.array(e['lo'])+[0,0,D],np.array(e['hi'])+[0,0,D];ct=(lo+hi)/2;k=e['k'];sz=hi-lo
    if e['wh']:return 'W'
    if c==-1 or c==-2:return None
    if abs(ct[0])<.17 and (ct[2]<-1.88 or ct[2]>1.74) and .3<ct[1]<.76 and sz[0]>.02 and c!=0 and k==15 and sz[0]<.34 and e['met']<.5:return None # plaka cercevesi
    if k>=13 and abs(ct[0])<.02 and sz[0]<.14 and -.95<ct[2]<-.75 and ct[1]>1.03:return None # kaput amblemi
    if k in(14,15) and c==1 and abs(ct[2])>1.70 and hi[1]>.46 and ct[1]>.38 and not(abs(ct[0])<.06) and not(.36<abs(ct[0])<.64 and sz[1]>.15 and lo[1]>.48):return None # tampon korkulugu
    if k in(9,10,11) and -.45<lo[0] and hi[0]<-.10 and lo[1]>.74 and hi[1]<1.08 and lo[2]>-.52 and hi[2]<-.33:return 'S'
    if k>=13 and c in(2,12) and ct[2]>1.5 and .44<abs(ct[0])<.6 and .5<ct[1]<.7 and k!=13:return 8
    if c==12:
        if -1.26<ct[2]<-1.1 and ct[1]>.8:return 7
        if abs(ct[2]+.575)<.03 or e['n']<=16:return 1 if e['met']<.5 else 1
        return 12
    if c==0 and k in(9,):return 0
    return c
W=[];S=[]
for P,Nn,ao,I0,cd,w,isle in parts:
    cc=np.empty(len(I0),object);R={i:recode(i) for i in np.unique(isle)};cc[:]=[R[i] for i in isle]
    V.append(P);N.append(Nn);A.append(ao);I.append(I0+off);K.append(cc);C.append(cd);off+=len(P)
V=np.concatenate(V);N=np.concatenate(N);A=np.concatenate(A);I=np.concatenate(I);K=np.concatenate(K);C=np.concatenate(C)
def build(mask,code):
    t=I[mask];c=np.asarray(code,float);vv=t.reshape(-1);# her ucgenin kosesi kendi koduyla
    key=vv.astype(np.int64)*64+np.repeat(c,3).astype(np.int64);u,inv=np.unique(key,return_inverse=True);vi=u//64
    return V[vi],N[vi],A[vi],(u%64).astype(float),inv.reshape(-1,3)
num=np.array([isinstance(k,(int,np.integer)) for k in K]);dump('my',*build(num,K[num].astype(int)))
sm=np.array([k=='S' for k in K]);v,n,a,c,t=build(sm,np.where(C[sm]==19,19,np.where(C[sm]==1,1,2)));cen=(v.min(0)+v.max(0))/2
rim=v[np.unique(t)];q=rim-rim.mean(0);w,U=np.linalg.eigh(q.T@q);nm=U[:,0];nm*=np.sign(nm[2]);rr=np.linalg.norm(q-np.outer(q@nm,nm),axis=1);print('direksiyon merkez',rim.mean(0),cen,'eksen',nm,'yaricap',rr.max());dump('mys',v,n,a,c,t)
# tekerlek: +x on
wm=np.array([k=='W' for k in K]);ct=V[I].mean(1);wm&=(ct[:,0]>0)&(ct[:,2]<0);isw=np.concatenate([p[6] for p in parts])[wm]
cx=V[I[wm]].reshape(-1,3);zc=(cx[:,2].min()+cx[:,2].max())/2;yc=(cx[:,1].min()+cx[:,1].max())/2;xc=(cx[:,0].min()+cx[:,0].max())/2;print('tekerlek',xc,yc,zc,(cx[:,1].max()-cx[:,1].min())/2,cx[:,0].min(),cx[:,0].max())
code=[]
for i in isw:
    e=M[i];c=e['code'];col=e['c']
    if e['n']>10000 or (e['met']<.5 and max(col[:3])<.62):code.append(2)
    elif abs(e['lo'][0])>.715 and e['n']<=230 and e['hi'][1]-e['lo'][1]<.1:code.append(-9)
    elif e['met']>.5:code.append(1)
    else:code.append(0)
code=np.array(code);idx=np.where(wm)[0][code!=-9];mk=np.zeros(len(I),bool);mk[idx]=1;v,n,a,c,t=build(mk,code[code!=-9]);v=v-[xc,yc,zc];dump('myw',v,n,a,c,t)
for e in isl:
    if e['k'] in(9,) and e['met']>.9 and e['lo'][1]>.85:print('kadran',e['r'],e['n'],e['lo'],e['hi'])
for f in('hand','drv'):
    d=np.load(f'/tmp/fig/{f}.npz');dump(f,d['v'],d['n'],d['ao'],d['c']+16*np.round(d['red']*3),d['t'])
json.dump(man,open('/tmp/kit/man.json','w'))
