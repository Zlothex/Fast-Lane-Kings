# Sürücünün eli ve gövdesi: yumuşak birleşen kapsüllerden (SDF) üretilir -> /tmp/fig/*.npz ; tools/packkit.mjs paketler
import numpy as np,os
from skimage.measure import marching_cubes
os.makedirs('/tmp/fig',exist_ok=True)
V=lambda *a:np.array(a,float)
def cap(P,a,b,r0,r1):
    a,b=np.array(a,float),np.array(b,float);d=b-a;t=np.clip(((P-a)@d)/(d@d),0,1);return np.linalg.norm(P-a-t[...,None]*d,axis=-1)-(r0+(r1-r0)*t)
def ell(P,c,r,ry=0,rx=0):
    q=P-np.array(c,float)
    if rx:
        s,k=np.sin(-rx),np.cos(-rx);q=np.stack([q[...,0],q[...,1]*k-q[...,2]*s,q[...,1]*s+q[...,2]*k],-1)
    r=np.array(r,float);k0=np.linalg.norm(q/r,axis=-1);k1=np.linalg.norm(q/(r*r),axis=-1)+1e-9;return k0*(k0-1)/k1
def su(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h)
def sub(a,b,k):
    h=np.clip(.5-.5*(a+b)/k,0,1);return a+(-b-a)*h+k*h*(1-h)
def mesh(f,lo,hi,h):
    ax=[np.arange(l,u+h,h) for l,u in zip(lo,hi)];G=np.stack(np.meshgrid(*ax,indexing='ij'),-1)
    D=np.concatenate([f(G[i:i+12]) for i in range(0,len(G),12)]);v,t,_,_=marching_cubes(D,0,spacing=(h,)*3);v+=np.array(lo)
    e=h*.35;n=np.stack([f(v+np.eye(3)[i]*e)-f(v-np.eye(3)[i]*e) for i in range(3)],-1);n/=np.linalg.norm(n,axis=1)[:,None]+1e-12
    # iki adim yuzeye yaklastir
    for _ in range(2):v=v-n*f(v)[:,None]
    a=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
    if (a*n[t[:,0]]).sum()<0:t=t[:,::-1]
    # ortam kapanmasi: normal boyunca bosluk
    ao=np.ones(len(v))
    for s in(.004,.010,.02):ao-=np.clip((s-f(v+n*s))/s,0,1)*.33
    return v,n,t,np.clip(ao,.15,1)
# ---- el: direksiyon halkası y ekseninde, merkez 0, yarıçap .0145; sürücü +z tarafında, sağ el (+x dışarı)
W=V(.050,-.062,.050);W2=V(.066,-.118,.092)
MCP=[V(.0300,.0330,-.0060),V(.0325,.0115,-.0110),V(.0320,-.0105,-.0100),V(.0290,-.0305,-.0050)]
FG=[]
for i,(m,s) in enumerate(zip(MCP,(.95,1.0,.96,.84))):
    y=m[1]+(.002,.0,-.0015,-.003)[i]
    FG.append([m,V(.0135,y+.0006,-.0300-.002*s),V(-.0125,y-.0004,-.0262),V(-.0250,y-.0016,-.0075+.003*(1-s))])
TH=[V(.044,-.036,.040),V(.0245,-.012,.0350),V(.0060,.0130,.0285),V(-.0050,.0330,.0225)]
def finger(P,q,r):
    d=cap(P,q[0],q[1],r*1.10,r*1.02);d=su(d,cap(P,q[1],q[2],r*1.03,r*.93),.0025);d=su(d,cap(P,q[2],q[3],r*.94,r*.86),.0025)
    for j,k in((1,1.12),(2,1.0)):d=su(d,np.linalg.norm(P-q[j],axis=-1)-r*k,.003)
    return d
def hand(P):
    # avuç: bilekten her parmağın köküne
    p=cap(P,W,MCP[0],.0165,.0125)
    for m,r in zip(MCP[1:],(.0125,.0120,.0112)):p=su(p,cap(P,W+(m-W)*.08,m,.0165,r),.010)
    p=su(p,ell(P,(.040,-.022,.018),(.013,.030,.020)),.012)
    p=su(p,cap(P,W,W2,.0205,.0245),.012)
    th=cap(P,TH[0],TH[1],.0165,.0128);th=su(th,cap(P,TH[1],TH[2],.0120,.0104),.004);th=su(th,cap(P,TH[2],TH[3],.0106,.0088),.004);th=su(th,np.linalg.norm(P-TH[2],axis=-1)-.0112,.003)
    p=su(p,th,.009)
    f=None
    for q,r in zip(FG,(.0090,.0094,.0088,.0077)):
        d=finger(P,q,r);f=d if f is None else su(f,d,.0012)
    p=su(p,f,.0045)
    for m in MCP:p=su(p,np.linalg.norm(P-(m+V(.0035,0,-.004)),axis=-1)-.0085,.004)
    # tırnak yuvası
    p=sub(p,nail(P)-.0002,.0006)
    p=sub(p,np.hypot(P[...,0],P[...,2])-.0140,.001)
    return p
D=TH[3]-TH[2];D/=np.linalg.norm(D);Nn=V(.35,.35,1.);Nn-=D*(Nn@D);Nn/=np.linalg.norm(Nn);B=np.cross(D,Nn)
def nail(P):
    q=P-(TH[3]-D*.0005+Nn*.0082);l=np.stack([q@D,q@B,q@Nn],-1);return ell(l+V(0,0,0),(0,0,0),(.0078,.0062,.0016))
v,n,t,ao=mesh(hand,(-.045,-.125,-.055),(.10,.060,.125),.00125)
keep=((v-W)@((W2-W)/np.linalg.norm(W2-W))<.020)
t=t[keep[t].all(1)]
c=np.zeros(len(v),int);c[nail(v)<.0006]=1
# renk: boğumlar ve parmak uçları biraz daha pembe
red=np.zeros(len(v))
for q in FG:
    for j,w in((0,.6),(1,.8),(2,.5),(3,.9)):red=np.maximum(red,w*np.exp(-(np.linalg.norm(v-q[j],axis=1)/.011)**2*.6))
red=np.maximum(red,.8*np.exp(-(np.linalg.norm(v-TH[3],axis=1)/.012)**2));red=np.maximum(red,.6*np.exp(-(np.linalg.norm(v-TH[2],axis=1)/.012)**2))
np.savez('/tmp/fig/hand.npz',v=v,n=n,t=t,ao=ao,c=c,red=red);print('el',len(v),len(t))
# ---- sürücü gövdesi: kafa, boyun, omuz, gövde (kol hariç). merkez x=0; koltuk ölçüsü 124 ile aynı
def head(P):
    c=ell(P,(0,1.205,.262),(.074,.088,.092));c=su(c,ell(P,(0,1.150,.232),(.054,.060,.062)),.040);c=su(c,ell(P,(0,1.112,.196),(.026,.018,.020)),.030)
    c=su(c,cap(P,(0,1.188,.172),(0,1.158,.154),.007,.0115),.010);c=su(c,cap(P,(-.030,1.196,.180),(.030,1.196,.180),.010,.010),.014)
    for s in(1,-1):
        c=su(c,ell(P,(s*.040,1.158,.190),(.020,.018,.018)),.018);c=sub(c,ell(P,(s*.030,1.182,.166),(.015,.0085,.012)),.008);c=su(c,ell(P,(s*.076,1.170,.262),(.008,.028,.018)),.006)
        c=su(c,ell(P,(s*.030,1.182,.182),(.0125,.0105,.0105)),.003)
    c=su(c,cap(P,(-.016,1.131,.172),(.016,1.131,.172),.0065,.0065),.007);c=sub(c,cap(P,(-.022,1.1305,.163),(.022,1.1305,.163),.0012,.0012),.0015)
    c=su(c,cap(P,(0,1.12,.275),(0,1.0,.315),.050,.056),.022);return c
def hair(P):
    h=ell(P,(0,1.222,.272),(.083,.088,.098));n=.0022*np.sin(P[...,0]*230+np.sin(P[...,2]*90))*np.sin(P[...,2]*120)
    h=sub(h,ell(P,(0,1.140,.160),(.085,.086,.100)),.014);h=sub(h,ell(P,(0,1.085,.30),(.12,.060,.13)),.02);return h+n
def torso(P):
    d=ell(P,(0,.80,.285),(.170,.26,.125),rx=-.12);d=su(d,ell(P,(0,.955,.312),(.185,.105,.105)),.06)
    for s in(1,-1):d=su(d,ell(P,(s*.185,.985,.312),(.070,.068,.070)),.05)
    col=np.abs(np.hypot(P[...,0]/1.1,(P[...,2]-.300)+(P[...,1]-1.06)*.35)-.066)-.010;col=np.maximum(col,np.abs(P[...,1]-1.045-(P[...,2]-.30)*.35)-.028);d=su(d,col,.012)
    z=cap(P,(0,1.02,.222),(0,.66,.168),.0035,.0035);d=su(d,z,.004)
    return d+.0030*np.sin(P[...,1]*62+np.sin(P[...,0]*22)*1.6)*np.clip((1.0-P[...,1])*4,0,1)
al=lambda P:np.minimum(np.minimum(head(P),hair(P)),torso(P))
v,n,t,ao=mesh(al,(-.28,.56,.10),(.28,1.34,.46),.0052)
H,R,Q=head(v),hair(v),torso(v);c=np.where(R<=np.minimum(H,Q)+.0004,3,np.where(Q<H,2,0))
eye=np.zeros(len(v),bool)
for s in(1,-1):eye|=np.linalg.norm(v-V(s*.030,1.182,.1725),axis=1)<.0095
c[eye]=4 # göz
br=np.zeros(len(v),bool)
for s in(1,-1):br|=(np.abs(v[:,1]-1.199)<.0042)&(np.abs(v[:,0]-s*.032)<.017)&(v[:,2]<.19)
c[br&(c==0)]=3
np.savez('/tmp/fig/drv.npz',v=v,n=n,t=t,ao=ao,c=c,red=np.zeros(len(v)));print('govde',len(v),len(t))
