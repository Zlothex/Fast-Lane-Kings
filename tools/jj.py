# JJ: Kafakirigi Games için sıfırdan modellenen yuvarlak hatlı coupe. Gövde SDF ile kurulur, camlar/lambalar/derzler yüzeyden kesilir.
# Çıktı /tmp/kit/jj*.v|.i ; tools/packkit.mjs paketler. ön -z, sağ +x, metre
import numpy as np,os,json,sys
from scipy.interpolate import PchipInterpolator as PC,CubicSpline as CS
from skimage.measure import marching_cubes
os.makedirs('/tmp/kit',exist_ok=True)
LOW='low' in sys.argv # rakipler için sade sürüm
def smax(a,b,k):
    h=np.clip(.5-.5*(b-a)/k,0,1);return b+(a-b)*h+k*h*(1-h)
def smin(a,b,k):return -smax(-a,-b,k)
A=np.abs
WB=1.21;WR=.322;WX=.70
_top=CS([-2.3,-2.02,-1.85,-1.6,-1.2,-.8,-.4,.5,1.2,1.6,1.85,2.02,2.3],[.56,.670,.708,.752,.808,.848,.874,.896,.920,.920,.896,.855,.77]);top=lambda z:_top(np.clip(z,-2.3,2.3))
_roof=CS([-1.3,-1.0,-.72,-.36,-.05,.22,.55,.9,1.25,1.55,1.8,2.1],[.56,.735,.905,1.135,1.285,1.342,1.330,1.262,1.128,.965,.80,.56]);roof=lambda z:_roof(np.clip(z,-1.3,2.1));droof=lambda z:_roof(np.clip(z,-1.3,2.1),1)
cw=lambda y:.742-.36*np.clip(y-.86,0,.6)**1.10-.35*np.clip(y-1.12,0,.4)**2
zeff=lambda x,z:z-np.where(z<.3,.20,-.24)*x*x*np.clip(A(z-.3)*1.6,0,1)
def lower(P):
    x,y,z=A(P[...,0]),P[...,1],P[...,2]
    ins=.050*np.clip((y-.60)/.30,0,1.2)**2+.055*np.clip((.52-y)/.34,0,1)**2
    iz=np.where(z<0,.105*np.clip((y-.44)/.24,0,1.5)**2+.05*np.clip((.40-y)/.2,0,1.2)**2,.085*np.clip((y-.56)/.30,0,1.4)**2+.09*np.clip((.42-y)/.22,0,1.2)**2)
    W=.862-ins-.030*(z/2)**2;L=2.015-iz;r=np.where(z<0,.60,.56)
    qx=x-(W-r);qz=A(z)-(L-r);d=np.hypot(np.maximum(qx,0),np.maximum(qz,0))+np.minimum(np.maximum(qx,qz),0)-r
    t=y-(top(z)-.055*(x/.86)**2.2);d=smax(d,t*.97,.075)
    return smax(d,.175+.03*np.clip(A(z)-1.6,0,1)-y,.05)
def cabin(P):
    x,y,z=A(P[...,0]),P[...,1],P[...,2];e=zeff(x,z);t=(y-(roof(e)-.045*(x/.6)**2))/np.sqrt(1+droof(e)**2)
    return np.maximum(smax(x-cw(y),t,.105),.72-y)
def arches(P,d):
    x,y,z=A(P[...,0]),P[...,1],P[...,2]
    for s in(-1,1):
        r=np.hypot(y-WR,z-s*WB);f=smax(r-.425,x-.888+.05*np.clip((r-.36)/.07,0,1.6)**2,.018);f=np.maximum(f,.5-x);f=smax(f,.20-y,.02);d=smin(d,f,.022)
    return d
def well(P):
    x,y,z=A(P[...,0]),P[...,1],P[...,2];d=1e9
    for s in(-1,1):d=np.minimum(d,np.maximum(np.hypot(y-WR,z-s*WB)-.366,.50-x))
    return d
def body(P):
    d=arches(P,lower(P));d=smin(d,cabin(P),.030);return d
def grad(f,v,e=.0012):
    n=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);return n/(np.linalg.norm(n,axis=1)[:,None]+1e-12)
def mesh(f,lo,hi,h,it=2):
    if LOW:h=min(h*3.2,.027)
    lo=np.array(lo,float)-h*np.array([.137,.241,.319]);hi=np.array(hi,float)+h # yüzey ızgaraya denk gelmesin
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)];D=np.stack([f(np.stack(np.meshgrid(ax[0][i:i+1],ax[1],ax[2],indexing='ij'),-1))[0] for i in range(len(ax[0]))])
    v,t,_,_=marching_cubes(D.astype(np.float32),0,spacing=(h,)*3);v=v.astype(float)+np.array(lo);n=grad(f,v)
    for _ in range(it):v=v-n*np.clip(f(v),-h,h)[:,None]
    n=grad(f,v);a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (a*n[t[:,0]]).sum()<0:t=t[:,::-1]
    return v,n,t
class M:
    def __init__(s,v,n,t,c):s.v,s.n,s.t,s.c=v,n,t,np.full(len(t),c) if np.isscalar(c) else c
    # g(v)=0 egrisi boyunca ucgenleri tam keser
    def cut(s,g,mask=None):
        q=g(s.v);q=np.where(A(q)<1e-7,1e-7,q);t=s.t;S=q[t]>0;k=S.sum(1);cr=(k==1)|(k==2)
        if mask is not None:cr&=mask(s)
        if not cr.any():return s
        T=t[cr];SS=S[cr];kk=k[cr];odd=np.where(kk==1,np.argmax(SS,1),np.argmin(SS,1));r=np.arange(len(T));a,b,c=T[r,odd],T[r,(odd+1)%3],T[r,(odd+2)%3]
        E=np.concatenate([np.stack([a,b],1),np.stack([a,c],1)]);E=np.sort(E,1);u,inv=np.unique(E,axis=0,return_inverse=True);inv=inv.reshape(-1);w=(q[u[:,0]]/(q[u[:,0]]-q[u[:,1]]))[:,None]
        nv=s.v[u[:,0]]*(1-w)+s.v[u[:,1]]*w;nn=s.n[u[:,0]]*(1-w)+s.n[u[:,1]]*w;nn/=np.linalg.norm(nn,axis=1)[:,None];o=len(s.v);p=inv[:len(T)]+o;m=inv[len(T):]+o
        s.v=np.concatenate([s.v,nv]);s.n=np.concatenate([s.n,nn]);cc=s.c[cr];s.t=np.concatenate([t[~cr],np.stack([a,p,m],1),np.stack([p,b,c],1),np.stack([p,c,m],1)]);s.c=np.concatenate([s.c[~cr],cc,cc,cc])
        # maske dışında kalan komşular da aynı noktadan bölünür (T birleşimi kalmaz)
        big=len(s.v)+1;ky=u[:,0].astype(np.int64)*big+u[:,1];od=np.argsort(ky);ky=ky[od];nt=(~cr).sum();TT=s.t[:nt]
        def look(p,q):
            z=np.minimum(p,q).astype(np.int64)*big+np.maximum(p,q);j=np.clip(np.searchsorted(ky,z),0,len(ky)-1);return np.where(ky[j]==z,od[j]+o,-1)
        e=np.stack([look(TT[:,0],TT[:,1]),look(TT[:,1],TT[:,2]),look(TT[:,2],TT[:,0])],1);h=(e>=0).any(1)
        if h.any():
            nt_=[];nc_=[]
            for (a,b,c),(x,y,z),k_ in zip(TT[h],e[h],s.c[:nt][h]):
                p=[a]+([x] if x>=0 else [])+[b]+([y] if y>=0 else [])+[c]+([z] if z>=0 else [])
                j=next((i for i in range(len(p)) if p[i] in(x,y,z)),0);p=p[j:]+p[:j]
                for i in range(1,len(p)-1):nt_.append((p[0],p[i],p[i+1]));nc_.append(k_)
            kp=np.r_[~h,np.ones(len(s.t)-nt,bool)];s.t=np.concatenate([s.t[kp],np.array(nt_)]);s.c=np.concatenate([s.c[kp],np.array(nc_)])
        return s
    def cen(s):return s.v[s.t].mean(1)
    def nor(s):return s.n[s.t].mean(1)
# ---- gövde
B=M(*mesh(body,(-.93,.13,-2.08),(.93,1.38,2.08),.0085),0);B.cut(well);k_=well(B.cen())>0;B.t,B.c=B.t[k_],B.c[k_];print('ham',len(B.t));sys.stdout.flush()
X=lambda v:A(v[...,0]);Y=lambda v:v[...,1];Z=lambda v:v[...,2]
rnd=lambda *a:np.min(np.stack(a),0) # icerisi +
def rs(a,b,k):return smin(a,b,k)
pd=lambda v:((roof(zeff(X(v),Z(v)))-.045*(X(v)/.6)**2)-Y(v))/np.sqrt(1+droof(zeff(X(v),Z(v)))**2)
cab=lambda v:cabin(v)<lower(v)-.004
# yan cam
def side(v,m=0):
    z,y=Z(v),Y(v);g=rs(pd(v)-(.086-m),y-(.918-m)-.012*(z-.2),.035);g=rs(g,(z+.52+m)-(y-.92)*.10,.03);return np.where(X(v)>.42,g,-.05)
def wsh(v,m=0):
    x,y=X(v),Y(v);e=zeff(x,Z(v));g=rs(cw(y)-.052+m-x-.02*np.clip(y-1.1,0,1),1.272+m-y-.10*x*x,.07);g=rs(g,y-(.895-m)+.03*x*x,.05);return np.where(Z(v)<.12,g,-.05)
def rwn(v,m=0):
    x,y=X(v),Y(v);g=rs(cw(y)-.085+m-x,1.235+m-y-.16*x*x,.10);g=rs(g,y-(.985-m)-.02*x*x,.07);return np.where(Z(v)>.5,g,-.05)
pil=lambda v:np.minimum(side(v),.034-A(Z(v)-.485+(Y(v)-.92)*.10)) # B diregi
qpl=lambda v:np.minimum(side(v),.010-A(Z(v)-1.06+(Y(v)-.92)*.25))
C=lambda s:cabin(s.v[s.t].mean(1))<lower(s.v[s.t].mean(1))+.012
for g,c,cm in((side,4,2),(wsh,4,2),(rwn,4,2)):
    m=lambda v,g=g:g(v,.014);B.cut(m,C);o=C(B)&(m(B.cen())>0)&(B.c==0);B.c[o]=cm;f=lambda s:s.c==cm;B.cut(g,f);o=(B.c==cm)&(g(B.cen())>0);B.c[o]=c
for g in(pil,qpl):B.cut(g,lambda s:s.c==4);o=(B.c==4)&(g(B.cen())>0);B.c[o]=3
# far: yuvarlatılmış, köşeye dönen
def lamp(v,m=0):
    x,y=X(v),Y(v);yc=.655+.050*(x-.62)-.05*np.clip(x-.70,0,1);a,b=(x-.622)/(.190+m),(y-yc)/(.080+m);r=(A(a)**2.8+A(b)**2.5)**(1/2.6);g=(1-r)*.09;return np.where(Z(v)<-1.2,g,-.05)
def tail(v,m=0):
    x,y=X(v),Y(v);yc=.760+.02*(x-.62);a,b=(x-.640)/(.150+m),(y-yc)/(.074+m);r=(A(a)**3.4+A(b)**3)**(1/3.2);g=(1-r)*.08;return np.where(Z(v)>1.2,g,-.05)
def grl(v,m=0):
    x,y=X(v),Y(v);w=.335+.30*(y-.57);g=rs(w+m-x,.625+m-y,.05);g=rs(g,y-.512+m,.05);return np.where(Z(v)<-1.6,g,-.05)
def inl(v,m=0):
    x,y=X(v),Y(v);g=rs(.29+m-x+.25*(y-.3),.385+m-y,.03);g=rs(g,y-.245+m,.03);return np.where(Z(v)<-1.5,g,-.05)
def ins(v,m=0):
    x,y=X(v),Y(v);g=rs(.70+m-x,x-.375+m+.25*(y-.3),.05);g=rs(rs(g,.385+m-y,.04),y-.262+m,.04);return np.where(Z(v)<-1.2,g,-.05)
def plr(v,m=0):
    x,y=X(v),Y(v);g=rs(.285+m-x,.735+m-y,.03);g=rs(g,y-.575+m,.03);return np.where(Z(v)>1.6,g,-.05)
dif=lambda v:np.where(Z(v)>1.5,.325-Y(v)-.06*np.clip(X(v)-.45,0,1),-.05)
sil=lambda v:np.where(A(Z(v))<.95,.232-Y(v),-.05)
lens=[]
low=lambda s:s.c==0
for g,c,fr,w in((a,b,c,0 if LOW else d) for a,b,c,d in((lamp,6,2,.006),(tail,8,2,.006),(grl,5,1,.014),(inl,5,0,0),(ins,5,0,0),(plr,3,0,0),(dif,2,0,0),(sil,2,0,0))):
    if w:
        m=lambda v,g=g:g(v,w);B.cut(m,low);o=(B.c==0)&(m(B.cen())>0);B.c[o]=30;B.cut(g,lambda s:s.c==30);B.c[(B.c==30)&(g(B.cen())>0)]=c;B.c[B.c==30]=fr
    else:B.cut(g,low);B.c[(B.c==0)&(g(B.cen())>0)]=c
# arka lamba bölmeleri
amb=lambda v:np.where(Z(v)>1.2,.0345-np.hypot(X(v)-.700,Y(v)-.762),-.05);rev=lambda v:np.where(Z(v)>1.2,.0345-np.hypot(X(v)-.612,Y(v)-.760),-.05)
for g,c in((amb,7),(rev,9)):B.cut(g,lambda s:s.c==8);B.c[(B.c==8)&(g(B.cen())>0)]=c
# derzler: kapı, kaput, bagaj, tampon, depo kapağı
W_=.0021
def door(v):
    y,z=Y(v),Z(v);zf=-.62+.05*np.clip(.55-y,0,1);zr=.515+.30*np.clip(.62-y,0,.5)**1.6-.02*(y-.9);g=np.minimum(z-zf,zr-z);g=smin(g,y-.270,.05);return np.where((X(v)>.55),g,-1)
def hood(v):
    x,z=X(v),Z(v);g=smin(.655+.05*np.clip(z+1.0,-1,1)-x,z+1.735-.16*x*x,.10);return np.where((Z(v)<-.55)&(Y(v)>.55),g,-1)
def hat(v):
    x,y,z=X(v),Y(v),Z(v);w=np.where(y>.93,cw(y)-.035,np.where(y>.84,.640,.475+.0*y));g=np.minimum(w-x,y-.545);g=smin(g,1.285-y,.05);return np.where(z>.75,g,-1)
bmp=lambda v:np.where(Z(v)<-.9,Y(v)-(.478+.07*np.clip(Z(v)+1.9,0,1)),np.where(Z(v)>.9,Y(v)-(.560-.05*np.clip(1.9-Z(v),0,1)),1.))
cap_=lambda v:np.where((v[...,0]>.5)&(Z(v)>1),.074-np.hypot(Y(v)-.822,Z(v)-1.36),-1)
wind=lambda v:Y(v)-.905
# derzler oyunda gölgelendiricide çizilir (src/kits.js, aynı denklemler); burada yalnız depo kapağı kesilir
B.cut(lambda v:cap_(v)-.012,low);W_=.012
B.c[cap_(B.cen())>W_]=np.where(B.c[cap_(B.cen())>W_]==0,19,B.c[cap_(B.cen())>W_])
# çukurlar: ızgara, hava girişi, plaka yuvası, lamba içi geriye çekilir
def sep(m,c,push,code=None,rim=None):
    o=m.c==c;t=m.t[o];u,i=np.unique(t,return_inverse=True);i=i.reshape(-1,3);v,n=m.v[u].copy(),m.n[u].copy();m.t,m.c=m.t[~o],m.c[~o]
    e=np.sort(np.concatenate([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]]),1);eu,ec=np.unique(e,axis=0,return_counts=True);bd=eu[ec==1]
    di=np.concatenate([i[:,[0,1]],i[:,[1,2]],i[:,[2,0]]]);S=set(map(tuple,bd));dr=np.array([d for d in di if (min(d),max(d)) in S])
    w=v+push(v,n);k=len(v);side_=np.concatenate([np.stack([dr[:,0],dr[:,0]+k,dr[:,1]],1),np.stack([dr[:,1],dr[:,0]+k,dr[:,1]+k],1)])
    # yan duvar normali
    ed=v[dr[:,1]]-v[dr[:,0]];wn=np.cross(ed,n[dr[:,0]]);wn/=np.linalg.norm(wn,axis=1)[:,None]+1e-9
    # yan duvar köşeleri ortak: sadeleştirici düzgün çalışsın
    N_=np.zeros((k,3));np.add.at(N_,dr[:,0],-wn);np.add.at(N_,dr[:,1],-wn);N_/=np.linalg.norm(N_,axis=1)[:,None]+1e-9
    sv=np.concatenate([v,w]);sn=np.concatenate([N_,N_]);p,q=dr[:,0],dr[:,1];st=np.concatenate([np.stack([p,p+k,q],1),np.stack([q,p+k,q+k],1)])
    return M(w,n,i,c if code is None else code),M(sv,sn,st,(code if code is not None else c) if rim is None else rim),(v,n,i)
O=[]
def xs(y,z):
    lo,hi=.4,1.
    for _ in range(40):
        m=(lo+hi)/2
        if body(np.array([[m,y,z]]))[0]<0:lo=m
        else:hi=m
    return lo
# teker boşluğu: silindir ve iç duvar
for sx in(1,-1):
    for sz in(1,-1):
        an=np.linspace(-.42,np.pi+.42,45);yy=WR+.366*np.sin(an);zz=sz*WB+.366*np.cos(an);xo=np.array([xs(y,z) for y,z in zip(yy,zz)]);v=[];n=[]
        for u in np.linspace(0,1,4):v.append(np.c_[sx*(.50+(xo-.50)*u),yy,zz]);n.append(np.c_[0*an,-np.sin(an),-np.cos(an)])
        v.append(np.array([[sx*.50,WR,sz*WB]]));n.append(np.array([[sx*1.,0,0]]));v.append(v[0].copy());n.append(np.tile([sx*1.,0,0],(45,1)));v=np.concatenate(v);n=np.concatenate(n);t=[]
        for j in range(3):
            for i in range(44):a=j*45+i;t+=[[a,a+45,a+1],[a+1,a+45,a+46]]
        t+=[[180,181+i,182+i] for i in range(44)];t=np.array(t);f=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]]);w=(f*n[t[:,0]]).sum(1)<0;t[w]=t[w][:,::-1];O.append(M(v,n,t,3))
ax=lambda d:(lambda v,n:np.array(d)*1.)
P_=[]
fr=lambda k:(lambda v,n:np.stack([v[:,0]*0,v[:,0]*0,np.full(len(v),k)],1)*np.sign(-v[:,2:3])+0*n)
g0,w0,_=sep(B,5,fr(.055),3,3);O+=[g0,w0]
p0=(B.c==3)&(plr(B.cen())>0);B.c[p0]=34;g1,w1,_=sep(B,34,lambda v,n:np.stack([0*v[:,0],0*v[:,0],1.905-v[:,2]],1),0,0);O+=[g1,w1]
L_=B.c==6;t=B.t[L_];O.append(M(B.v,B.n,t,6)) # saydam far camı ayrı parça
B.t,B.c=B.t[~L_],B.c[~L_]
lb=M(B.v,B.n,t,35);g3,w3,_=sep(lb,35,lambda v,n:np.stack([-.10*np.sign(v[:,0])*np.clip((X(v)-.62)/.2,0,1)*.9,0*v[:,0],np.full(len(v),.055)-.02*np.clip((X(v)-.62)/.2,0,1)],1),5,5);O+=[g3,w3]
# ---- ek parçalar
def prim(f,lo,hi,h,c,mir=False):
    if LOW and h<.0055 and c!=12:return
    v,n,t=mesh(f,lo,hi,h);O.append(M(v,n,t,c))
    if mir:O.append(M(v*[-1,1,1],n*[-1,1,1],t[:,::-1],c))
def rbox(P,c,h,r,rx=0,ry=0,rz=0):
    q=P-np.array(c,float)
    if ry:s,k=np.sin(-ry),np.cos(-ry);q=np.stack([q[...,0]*k+q[...,2]*s,q[...,1],-q[...,0]*s+q[...,2]*k],-1)
    if rx:s,k=np.sin(-rx),np.cos(-rx);q=np.stack([q[...,0],q[...,1]*k-q[...,2]*s,q[...,1]*s+q[...,2]*k],-1)
    if rz:s,k=np.sin(-rz),np.cos(-rz);q=np.stack([q[...,0]*k-q[...,1]*s,q[...,0]*s+q[...,1]*k,q[...,2]],-1)
    q=A(q)-np.array(h,float)+r;return np.linalg.norm(np.maximum(q,0),axis=-1)+np.minimum(q.max(-1),0)-r
def cyl(P,c,ax_,r,h,rr=.003):
    q=P-np.array(c,float);k=A(q[...,ax_])-h+rr;o=[i for i in range(3) if i!=ax_];R=np.hypot(q[...,o[0]],q[...,o[1]])-r+rr;return np.hypot(np.maximum(k,0),np.maximum(R,0))+np.minimum(np.maximum(k,R),0)-rr
def ell(P,c,r):
    q=P-np.array(c,float);r=np.array(r,float);a=np.linalg.norm(q/r,axis=-1);b=np.linalg.norm(q/(r*r),axis=-1)+1e-9;return a*(a-1)/b
def tor(P,c,R,r,ax_=2,sy=1):
    q=P-np.array(c,float);o=[i for i in range(3) if i!=ax_];return np.hypot(np.hypot(q[...,o[0]],q[...,o[1]]*sy)-R,q[...,ax_])-r
def capl(P,a,b,r):
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-r
near=lambda f,p:lambda P:np.maximum(f(P),p(P))
# far içi: iki yuvarlak mercek + sinyal
fz=lambda x,y:-1.0*np.array([1]) 
from numpy import linalg as LA
def zsurf(x,y,s):
    lo,hi=(1.0,2.1)
    for _ in range(40):
        m=(lo+hi)/2
        if body(np.array([[x,y,s*m]]))[0]<0:lo=m
        else:hi=m
    return s*lo
for x,r in((.545,.057),(.668,.050)):
    z=zsurf(x,.655,-1)+.036;prim(lambda P:np.maximum(tor(P,(x,.655,z-.004),r,.0055),-1),(x-r-.02,.655-r-.02,z-.03),(x+r+.02,.655+r+.02,z+.03),.003,1,True)
    prim(lambda P:np.maximum(ell(P,(x,.655,z+.012),(r*.93,r*.93,.030)),P[...,2]-z-.012),(x-r-.01,.655-r-.01,z-.03),(x+r+.01,.655+r+.01,z+.03),.003,12,True)
z=zsurf(.755,.655,-1);prim(lambda P:rbox(P,(.752,.655,z+.052),(.020,.038,.012),.010,0,-.7),(.70,.595,z-.0),(.80,.72,z+.10),.003,7,True)
# ızgara çıtaları
gz_=zsurf(0,.565,-1)
def slat(P):
    k=np.round((P[...,1]-.569)/.0215).clip(-2,2);y=P[...,1]-.569-k*.0215;zz=P[...,2]-(gz_+.020)-.42*P[...,0]**2-.6*np.clip(A(P[...,0])-.25,0,1)**1.0*0;return np.maximum(np.hypot(y,zz*.45)-.0042,A(P[...,0])-.335)
prim(slat,(-.36,.50,gz_-.03),(.36,.635,gz_+.12),.0045,1)
iz_=zsurf(0,.31,-1)
def mesh2(P):
    k=np.round((P[...,1]-.312)/.030).clip(-2,2);y=P[...,1]-.312-k*.030;return np.maximum(np.hypot(y,(P[...,2]-iz_-.028-.40*P[...,0]**2)*.5)-.0045,A(P[...,0])-.29)
prim(mesh2,(-.31,.24,iz_-.02),(.31,.39,iz_+.12),.005,2)
sz=zsurf(.53,.325,-1);prim(lambda P:tor(P,(.53,.325,sz+.022),.043,.006),(.46,.26,sz-.02),(.60,.39,sz+.06),.004,1,True);prim(lambda P:ell(P,(.53,.325,sz+.026),(.041,.041,.016)),(.48,.27,sz),(.58,.38,sz+.05),.004,12,True)
# ayna
prim(lambda P:smin(smax(ell(P,(.905,.955,-.475),(.096,.060,.070)),P[...,2]+.452,.012),1e3,.01),(.78,.87,-.57),(1.03,1.04,-.43),.006,0,True);prim(lambda P:capl(P,(.725,.905,-.50),(.86,.925,-.49),.017),(.69,.87,-.54),(.89,.96,-.45),.006,2,True);prim(lambda P:np.maximum(ell(P,(.905,.955,-.475),(.086,.051,.070)),A(P[...,2]+.449)-.004),(.79,.88,-.46),(1.02,1.03,-.44),.004,1,True)
# kapı kolu, depo kapağı halkası ve vidaları
def xs(y,z):
    lo,hi=.4,1.
    for _ in range(40):
        m=(lo+hi)/2
        if body(np.array([[m,y,z]]))[0]<0:lo=m
        else:hi=m
    return lo
hx=xs(.755,.38);prim(lambda P:smin(capl(P,(hx+.022,.757,.305),(hx+.022,.757,.445),.0095),smin(capl(P,(hx-.01,.757,.315),(hx+.02,.757,.315),.007),capl(P,(hx-.01,.757,.437),(hx+.02,.757,.437),.007),.006),.006),(hx-.02,.735,.28),(hx+.04,.78,.47),.004,19,True)
fx=xs(.822,1.36);nn=grad(body,np.array([[fx,.822,1.36]]))[0]
def fc(P):
    q=P-np.array([fx,.822,1.36]);h=q@nn;r=np.sqrt(np.maximum((q*q).sum(-1)-h*h,0));d=np.hypot(r-.066,h-.001)-.0065
    for k in range(8):
        a=k*np.pi/4+.2;u=np.cross(nn,[0,1,0]);u/=LA.norm(u);w=np.cross(nn,u);c=u*np.cos(a)*.053+w*np.sin(a)*.053+nn*.002;d=np.minimum(d,np.linalg.norm(q-c,axis=-1)-.0055)
    return d
prim(fc,(fx-.07,.735,1.27),(fx+.05,.91,1.45),.0032,19)
# küçük arka spoyler dudağı, egzozlar, alt taban, silecekler, anten
zl=lambda x:1.775-.17*x*x-.10*np.clip(A(x)-.45,0,1)
def lip(P):
    x=P[...,0];c=zl(x);y0=.900-.05*x*x+.0;u=P[...,2]-c;yl=y0+.022+.24*(u+.09);return smax(smax(A(P[...,1]-yl)-.0085-.10*np.clip(-u,0,.09),A(u)-.085,.008),A(x)-.60,.02)*.9
prim(lip,(-.64,.82,1.55),(.64,1.02,1.92),.007,0)
for x in(.36,.455):
    prim(lambda P:np.maximum(tor(P,(x,.262,2.0),.036,.0045)*0+np.maximum(A(np.hypot(P[...,0]-x,P[...,1]-.262)-.037)-.0035,A(P[...,2]-1.94)-.075),-1),(x-.05,.21,1.85),(x+.05,.315,2.03),.004,1);prim(lambda P:cyl(P,(x,.262,1.93),2,.034,.01),(x-.045,.22,1.91),(x+.045,.305,1.95),.005,3)
O.append(M(*(lambda q:(q.v,q.n,q.t))(M(*mesh(lambda P:rbox(P,(0,.215,0),(.66,.035,1.75),.02),(-.7,.16,-1.8),(.7,.27,1.8),.02),32)),32))
for x0,x1 in((-.05,-.52),(.42,-.06)):
    P0=np.array([x0,.0,0]);pts=[]
    for k in range(5):
        x=x0+(x1-x0)*k/4;y=.905+.028*np.sin(k/4*np.pi*.5);
        lo,hi=-1.4,-.2
        for _ in range(40):
            m=(lo+hi)/2
            if cabin(np.array([[x,y,m]]))[0]>0:lo=m
            else:hi=m
        pts.append((x,y+.006,lo-.010))
    f=lambda P:np.min(np.stack([capl(P,pts[i],pts[i+1],.006) for i in range(4)]),0);a=np.array(pts);prim(f,a.min(0)-.02,a.max(0)+.02,.0045,2)
prim(lambda P:capl(P,(0,1.33,.72),(0,1.50,.93),.004),(-.012,1.30,.70),(.012,1.52,.95),.0035,2)
# ---- iç mekân
def seat(P,cx,cz):
    q=P-np.array([cx,0,cz]);x,y,z=q[...,0],q[...,1],q[...,2];ax_=A(x)
    b=rbox(q,(0,.455,-.02),(.235,.065,.255),.05,.10);b=smin(b,rbox(q,(.205,.485,-.02),(.045,.075,.23),.04,.10),.03);b=smin(b,rbox(q,(-.205,.485,-.02),(.045,.075,.23),.04,.10),.03)
    r=.26;s,k=np.sin(r),np.cos(r);yy=y-.50;zz=z-.225;u=yy*k+zz*s;w=-yy*s+zz*k # sirt eksenleri
    bw=.235-.05*np.clip((u-.35)/.25,0,1)**1.5;d=smax(smax(ax_-bw,A(u-.26)-.31,.09),A(w)-.055,.05);bl=smax(smax(A(ax_-bw+.03)-.040,A(u-.24)-.24,.07),A(w+.045)-.045,.03);d=smin(d,bl,.03)
    h=smax(smax(ax_-.115,A(u-.665)-.085,.06),A(w+.01)-.042,.035);d=smin(d,h,.05);d=smin(d,b,.03)
    # dikiş olukları
    d+=.0035*np.exp(-((np.mod(u+10,.085)-.0425)/.004)**2)*(ax_<.15)*(A(u-.27)<.25)+.003*np.exp(-((ax_-.155)/.005)**2);return d
for s in(1,-1):prim(lambda P:seat(P,s*.37,.10),(s*.37-.29,.36,-.24),(s*.37+.29,1.24,.62),.0085,11)
prim(lambda P:smin(rbox(P,(0,.50,.93),(.52,.06,.20),.05),rbox(P,(0,.72,1.14),(.50,.22,.055),.05,.30),.04),(-.58,.42,.68),(.58,.99,1.34),.014,11)
# gösterge tablosu
DX,DY,DZ=-.37,.838,-.47 # gösterge merkezi
def dash(P):
    x,y,z=P[...,0],P[...,1],P[...,2];e=(x/.72)**2;d=rbox(np.stack([x,y,z+.10*e*-1-.0],-1),(0,.775,-.66),(.70,.085,.21),.07,.10)
    # yuvarlak siperlik
    hd=smax(np.hypot((x-DX)*.86,(y-.835))-.118,A(z+.52)-.085,.02);d=smin(d,hd,.05);cut_=np.maximum(np.hypot((x-DX)*.86,(y-.835))-.100,-(z+.490));d=smax(d,-cut_,.014)
    # orta konsol
    c=rbox(P,(0,.60,-.47),(.135,.22,.085),.04,-.22);d=smin(d,c,.035);return smax(d,cabin(P)+.03,.01)
prim(dash,(-.74,.36,-.92),(.74,.98,-.36),.0075,10)
VT=[(-.655,.800),(.0-.082,.800),(.082,.800),(.655,.800),(.37,.800)];VZ={}
for i,(x,y) in enumerate(VT):
    lo,hi=-.60,-.30
    for _ in range(30):
        m=(lo+hi)/2
        if dash(np.array([[x,y,m]]))[0]<0:lo=m
        else:hi=m
    z=lo;prim(lambda P:tor(P,(x,y,z+.004),.040,.0068),(x-.055,y-.055,z-.02),(x+.055,y+.055,z+.02),.0038,19);prim(lambda P:np.minimum(cyl(P,(x,y,z),2,.036,.004),np.minimum(rbox(P,(x,y+.012,z+.004),(.034,.0022,.004),.001),np.minimum(rbox(P,(x,y-.012,z+.004),(.034,.0022,.004),.001),rbox(P,(x,y,z+.004),(.034,.0022,.004),.001)))),(x-.045,y-.045,z-.012),(x+.045,y+.045,z+.014),.0032,3)
# orta konsol yüzü: radyo kapağı, üç düğme, yan destekler, vites
cz_=-.355
prim(lambda P:rbox(P,(0,.655,-.402),(.098,.052,.008),.006,-.22),(-.11,.59,-.44),(.11,.72,-.37),.005,19);prim(lambda P:rbox(P,(0,.655,-.394),(.030,.006,.006),.003,-.22),(-.05,.64,-.42),(.05,.67,-.37),.0035,3)
for x in(-.066,0,.066):prim(lambda P:cyl(P,(x,.557,-.418),2,.023,.017,.005),(x-.03,.52,-.45),(x+.03,.59,-.385),.0038,19)
prim(lambda P:capl(P,(.165,.36,-.24),(.150,.735,-.475),.0125),(.12,.33,-.52),(.20,.77,-.20),.006,19,True)
prim(lambda P:smin(rbox(P,(0,.40,.02),(.085,.055,.48),.035),rbox(P,(0,.445,.30),(.07,.05,.16),.03),.03),(-.12,.32,-.50),(.12,.52,.52),.011,10)
prim(lambda P:tor(P,(0,.458,-.10),.050,.007,1),(-.07,.44,-.17),(.07,.48,-.03),.004,19);prim(lambda P:smin(np.maximum(np.hypot(P[...,0],P[...,2]+.10)-.046+.36*np.clip(P[...,1]-.45,0,1),A(P[...,1]-.50)-.05),capl(P,(0,.50,-.10),(0,.585,-.105),.0065),.012),(-.06,.44,-.16),(.06,.60,-.04),.0042,2);prim(lambda P:ell(P,(0,.602,-.107),(.022,.026,.024)),(-.03,.57,-.14),(.03,.64,-.07),.004,19)
# kapı döşemesi, taban, arka duvar
def dc(P):
    x=A(P[...,0]);d=rbox(np.stack([x,P[...,1],P[...,2]],-1),(.765,.62,-.02),(.035,.27,.57),.03);d=smin(d,rbox(np.stack([x,P[...,1],P[...,2]],-1),(.715,.66,.05),(.045,.030,.27),.025),.03);return smax(d,lower(P)+.018,.006)
prim(dc,(.66,.33,-.62),(.86,.93,.58),.010,10,True)
prim(lambda P:capl(P,(.655,.655,-.17),(.655,.715,-.03),.010),(.62,.62,-.20),(.69,.75,.0),.005,19,True)
prim(lambda P:np.maximum(np.minimum(rbox(P,(0,.325,.10),(.74,.02,.92),.01),np.minimum(rbox(P,(0,.55,-.80),(.72,.25,.02),.01),rbox(P,(0,.83,1.42),(.62,.015,.36),.01))),lower(P)+.03),(-.78,.28,-.86),(.78,.90,1.82),.016,20)
prim(lambda P:np.maximum(rbox(P,(0,.60,1.24),(.62,.24,.02),.01),lower(P)+.03),(-.66,.34,1.18),(.66,.87,1.30),.016,20)
prim(lambda P:smin(rbox(P,(0,1.205,-.235),(.112,.030,.010),.010),capl(P,(0,1.215,-.23),(0,1.262,-.19),.008),.01),(-.13,1.16,-.27),(.13,1.28,-.17),.005,2)
for x in(-.44,-.37,-.52):prim(lambda P:rbox(P,(x+.0,.43,-.66),(.028,.04,.007),.005,-.5),(x-.04,.37,-.72),(x+.04,.49,-.61),.005,19)
# pilot koltuğu arkası devrilme çemberi yok; plaka zemini ve plaka
def quad(cx,cy,z,w,h,nz,c,u=(0,1,0,1)):
    s=1 if nz>0 else -1;v=np.array([[cx-s*w,cy-h,z],[cx+s*w,cy-h,z],[cx+s*w,cy+h,z],[cx-s*w,cy+h,z]]);return v
Q=[quad(0,.655,1.9135,.236,.0535,1,16),quad(0,.432,-0,.0,.0,-1,16)]
# ---- direksiyon (merkez, eksen kitlerde)
SC=np.array([-.37,.79,-.335]);SA=np.array([0,.375,.927]);SA/=LA.norm(SA)
def sw(P):
    x,y,z=P[...,0],P[...,1],P[...,2];a=np.arctan2(y,x);r=np.hypot(x,y);d=np.hypot(r-.180,z)-.0145-.0025*np.exp(-((A(A(a)-.45))/.16)**2);return d
SWL=[]
def sprim(f,lo,hi,h,c):
    if LOW:return
    v,n,t=mesh(f,lo,hi,h);SWL.append(M(v,n,t,c))
sprim(sw,(-.21,-.21,-.03),(.21,.21,.03),.0052,2)
hub=lambda P:smax(np.hypot(P[...,0],P[...,1]*1.05)-.062,A(P[...,2]+.012)-.028+.9*np.hypot(P[...,0],P[...,1])**2*1.6,.014)
sprim(hub,(-.08,-.08,-.06),(.08,.08,.04),.0045,10)
def spk(P):
    d=1e9
    for a in(0.05,np.pi-.05,-np.pi/2):
        c,s=np.cos(a),np.sin(a);u=P[...,0]*c+P[...,1]*s;w=-P[...,0]*s+P[...,1]*c;b=smax(smax(A(w)-.017-.012*np.clip((.10-u)/.05,0,1)**2,A(P[...,2]+.012-.06*np.clip(u-.06,0,1))-.0065,.005),A(u-.112)-.066,.004);b=np.maximum(b,-(np.hypot((u-.118)*.55,w)-.0085));d=np.minimum(d,b)
    return d
sprim(spk,(-.19,-.19,-.04),(.19,.07,.02),.0042,19)
sprim(lambda P:tor(P,(0,0,.0145),.0235,.0028),(-.03,-.03,.005),(.03,.03,.025),.0026,19)
# eksene oturt
za=SA;xa=np.array([1.,0,0]);ya=np.cross(za,xa);R=np.stack([xa,ya,za],0)
def merge(L):
    v=[];n=[];t=[];c=[];k=0
    for m in L:
        u,i=np.unique(m.t,return_inverse=True);i=i.reshape(-1,3);v.append(m.v[u]);n.append(m.n[u]);t.append(i+k);c.append(m.c);k+=len(u)
    return np.concatenate(v),np.concatenate(n),np.concatenate(t),np.concatenate(c)
def dump(name,v,n,t,c,ao=None):
    key=t.reshape(-1).astype(np.int64)*64+np.repeat(c,3);u,inv=np.unique(key,return_inverse=True);vi=u//64;a=np.ones(len(vi)) if ao is None else ao[vi];np.c_[v[vi],n[vi],a,u%64].astype('<f4').tofile(f'/tmp/kit/{name}.v');inv.reshape(-1,3).astype('<u4').tofile(f'/tmp/kit/{name}.i');print(name,len(vi),len(t))
v,n,t,c=merge([B]+O)
# ---- voksel ortam kapanması
h=.022;lo=np.array([-1.1,.0,-2.2]);dim=np.array([100,72,200]);occ=np.zeros(dim,bool)
def put(p):q=((p-lo)/h).astype(int);ok=((q>=0)&(q<dim)).all(1);q=q[ok];occ[q[:,0],q[:,1],q[:,2]]=True
sk=~np.isin(c,[4,6]);tr=v[t[sk]]
for w in((1/3,1/3,1/3),(.6,.2,.2),(.2,.6,.2),(.2,.2,.6)):put((tr*np.array(w)[None,:,None]).sum(1))
for x in(-1,1):
    for z in(-1,1):
        a=np.random.rand(6000)*6.283;r=np.sqrt(np.random.rand(6000))*WR;put(np.c_[x*(WX-.1+np.random.rand(6000)*.2),WR+r*np.cos(a),z*WB+r*np.sin(a)])
rg=np.random.default_rng(1);D=rg.normal(size=(40,3));D/=LA.norm(D,axis=1)[:,None];ao=np.zeros(len(v));wt=np.zeros(len(v))
for d in D:
    k=(n@d);k=np.where(k>.12,k,0);hit=np.zeros(len(v),bool);acc=np.zeros(len(v))
    for s in(2.0,3.0,4.2,5.6,7.4,9.6,12.5,16,21,27):
        q=((v+n*h*.9+d*h*s-lo)/h).astype(int);ok=((q>=0)&(q<dim)).all(1);o=np.zeros(len(v),bool);qq=q[ok];o[ok]=occ[qq[:,0],qq[:,1],qq[:,2]];o|=q[:,1]<0;nw=o&~hit;acc[nw]=1-.55*(s/27);hit|=o
    ao+=k*(1-acc);wt+=k
ao=np.clip(ao/np.maximum(wt,1e-6),.08,1)
# komşularla yumuşat
from scipy.sparse import coo_matrix
E=np.concatenate([t[:,[0,1]],t[:,[1,2]],t[:,[2,0]]]);S=coo_matrix((np.ones(len(E)*2),(np.r_[E[:,0],E[:,1]],np.r_[E[:,1],E[:,0]])),shape=(len(v),)*2).tocsr();dg=np.asarray(S.sum(1)).ravel()+1e-9
for _ in range(6):ao=.4*ao+.6*(S@ao)/dg
dump('jjl' if LOW else 'jj',v,n,t,c,ao)
if LOW:sys.exit()
v,n,t,c=merge(SWL);dump('jjs',v@R+SC,n@R,t,c)
json.dump({'sc':SC.tolist(),'sa':SA.tolist(),'vt':VT},open('/tmp/kit/jj.json','w'))
# ---- jant: altı kalın kollu, yarıçap .35 (oyunun ortak tekerlek ölçüsü), dış yüz +x
def tyre(P):
    r=np.hypot(P[...,1],P[...,2]);x=A(P[...,0]);d=smax(A(r-.297)-.053,x-.118,.030);g=np.minimum(A(x-.030),A(x-.078))-.004;return np.maximum(d,-np.maximum(g,.343-r))
def rimf(P):
    x,y,z=P[...,0],P[...,1],P[...,2];r=np.hypot(y,z);a=np.arctan2(z,y);d=np.maximum(A(r-.244+.010*np.clip((.09-x)/.05,0,1))-.0055,A(x)-.112);d=smin(d,np.maximum(A(r-.252)-.010,A(x-.108)-.007),.004)
    k=np.mod(a+np.pi/6,np.pi/3)-np.pi/6;u=r*np.cos(k);w=A(r*np.sin(k));f=.092-.030*np.clip(1-r/.12,0,1)**2+.010*np.clip((r-.16)/.09,0,1);s=smax(smax(w-.034+.012*np.clip(1-A(u-.16)/.09,0,1),A(x-f+.010)-.011,.010),u-.25,.004);s=smax(s,-(np.hypot((u-.15)*.55,w)-.0075),.003);d=smin(d,s,.012)
    c=smax(r-.058,A(x-.060)-.020,.008);d=smin(d,c,.014);
    for i in range(5):b=i*2*np.pi/5;d=np.maximum(d,-np.maximum(np.hypot(y-.040*np.cos(b),z-.040*np.sin(b))-.0085,.070-x))
    return np.maximum(d,-(r-.0))
w0=[M(*mesh(tyre,(-.13,-.36,-.36),(.13,.36,.36),.0085),2),M(*mesh(rimf,(-.13,-.28,-.28),(.13,.28,.28),.0062),1),M(*mesh(lambda P:cyl(P,(.012,0,0),0,.175,.012,.004),(-.01,-.19,-.19),(.035,.19,.19),.007),5),M(*mesh(lambda P:rbox(P,(.020,.135,.03),(.034,.055,.075),.015),(-.03,.06,-.07),(.07,.21,.13),.007),5),M(*mesh(lambda P:cyl(P,(-.05,0,0),0,.236,.006,.003),(-.07,-.25,-.25),(-.03,.25,.25),.009),3)]
v,n,t,c=merge(w0);r=np.hypot(v[:,1],v[:,2]);aw=np.clip(.35+(v[:,0]+.02)/.13,.25,1);aw=np.where(r>.25,1,aw);dump('jjw',v,n,t,c,aw)
