import numpy as np, math
from escultura import Esc, ramp
A,B,W,H,K,F='upperarm01.L','lowerarm01.L','wrist.L','upperleg01.L','lowerleg01.L','foot.L'
def LIN(s):
    f,e,p=s.f,s.e,s.per; pt=e(A,B,.56,(.35,.05,.9))
    return {
    'peito':[([f(.050,1.400),f(.150,1.405)],.038,.15),([f(.055,1.350),f(.172,1.385)],.052,.15),([f(.055,1.315),f(.160,1.345)],.045,.15),([f(.060,1.298),f(.140,1.312)],.044,.15)],
    'biceps':[([e(A,B,.34,(0,-1,-.15)),e(A,B,.65,(0,-1,.0)),e(A,B,.97,(0,-1,.05))],.034,.45)],
    'antebraco':[([e(A,B,.80,(.4,-.2,1)),e(B,W,.15,(.45,-.1,.9)),e(B,W,.55,(.2,-.3,1))],.023,.5),([e(B,W,.05,(-.5,-.4,-.5)),e(B,W,.30,(-.6,-.3,-.7)),e(B,W,.62,(-.4,-.2,-.8))],.026,.5)],
    'triceps':[([e(A,B,.22,(0,1,.35)),e(A,B,.50,(0,1,.45)),e(A,B,.76,(0,.9,.4))],.029,.5),([e(A,B,.16,(0,1,-.5)),e(A,B,.50,(0,1,-.5)),e(A,B,.84,(0,1,-.2))],.031,.5),([e(A,B,.3,(0,1,0)),e(A,B,.6,(0,1,0))],.022,.4)],
    'deltfrente':[([p(.165,-.075,1.445),e(A,B,.20,(0,-1,.35)),pt],.032,.5)],
    'deltlado':[([p(.198,-.02,1.475),e(A,B,.22,(.1,-.05,1)),pt],.040,.45)],
    'deltpost':[([p(.150,.045,1.440),e(A,B,.18,(0,1,.35)),e(A,B,.54,(.25,.5,.9))],.034,.5)],
    'trapezio':[([p(.001,.10,1.45),p(.001,.10,1.19)],.082,.9)],
    'lombar':[([p(.034,.10,1.27),p(.036,.10,1.02)],.034,.2)],
    'obliquo':[([p(.135,-.05,1.24),p(.140,-.03,1.05)],.042,.3)],
    'adutor':[([p(.045,-.03,.86),p(.070,-.02,.74),p(.105,-.01,.60)],.046,.35)],
    'abdomen':[([f(.043,1.245),f(.043,1.02)],.046,.1)],
    'dorsal':[([p(.175,.06,1.345),p(.150,.08,1.235),p(.070,.10,1.095)],.047,.35),([p(.105,.10,1.29),p(.075,.10,1.19),p(.045,.10,1.09)],.044,.3),([p(.06,.10,1.27),p(.04,.10,1.12)],.032,.3)],
    'posterior':[([e(H,K,.12,(.45,1,0)),e(H,K,.5,(.5,1,0)),e(H,K,.94,(.75,.8,0))],.036,.4),([e(H,K,.12,(-.45,1,0)),e(H,K,.5,(-.5,1,0)),e(H,K,.94,(-.75,.8,0))],.036,.4),([e(H,K,.10,(0,1,0)),e(H,K,.72,(0,1,0))],.030,.3)],
    'panturrilha':[([e(K,F,.04,(-.6,.8,0)),e(K,F,.24,(-.8,.8,0)),e(K,F,.53,(-.6,.8,0))],.056,.45),([e(K,F,.04,(.6,.8,0)),e(K,F,.23,(.7,.9,0)),e(K,F,.48,(.6,.9,0))],.053,.45)],
    }
def dist(Q,pts,w,pon):
    pts=[np.array(p) for p in pts]; L=[0]
    for a,b in zip(pts,pts[1:]): L.append(L[-1]+np.linalg.norm(b-a))
    best=np.full(len(Q),9.); T=np.zeros(len(Q))
    for i,(a,b) in enumerate(zip(pts,pts[1:])):
        u=b-a; l=u@u; t=np.clip((Q-a)@u/l,0,1); d=np.linalg.norm(Q-a-t[:,None]*u,axis=1); m=d<best; best[m]=d[m]; T[m]=(L[i]+t[m]*math.sqrt(l))/L[-1]
    return w*(np.sin(np.pi*np.clip(T,0,1))**pon*.72+.28)-best
def mascara(prin,aux=(),lado=None):
    SH=('gluteo','medio'); sh=[(n,0) for n in prin if n in SH]+[(n,1) for n in aux if n in SH]; prin=[n for n in prin if n not in SH]; aux=[n for n in aux if n not in SH]
    def faz(c,P):
        s=Esc(c,P,c.N); D=LIN(s); M=np.zeros((len(P),3)); M[:,:2]=-1
        E=np.empty(len(c.ob.data.edges)*2,int); c.ob.data.edges.foreach_get('vertices',E); E=E.reshape(-1,2); g=np.zeros(len(P)); np.add.at(g,E[:,0],1); np.add.at(g,E[:,1],1)
        def campo(n):
            if n=='quadriceps': return quadri(c,P)
            r=np.full(len(P),-1.); pl=np.array([1,0,1]) if n in ('peito','dorsal','abdomen','trapezio','lombar') else np.ones(3)
            for l in D[n]: 
                d=dist(s.Q*pl,[np.array(p)*pl for p in l[0]],l[1],l[2]); k=.004 if n=='panturrilha' else .014; h=np.clip(.5+.5*(d-r)/k,0,1); r=r*(1-h)+d*h+k*h*(1-h)
            if n=='peito': r=np.minimum(r,np.minimum(s.Q[:,0]-.0085,np.where((c.N[:,1]<.35)&(s.Q[:,1]<.02),1,-1)))
            if n=='abdomen': r=np.minimum(r,np.minimum(s.Q[:,0]-.004,np.where((c.N[:,1]<.2)&(s.Q[:,1]<0),1,-1)))
            if n in ('trapezio','lombar'): r=np.minimum(r,np.minimum(s.Q[:,0]-(.004 if n=='lombar' else -1),np.where((c.N[:,1]>-.2)&(s.Q[:,1]>0),1,-1)))
            if n=='dorsal': r=np.minimum(r,np.where(c.N[:,1]>-.35,1,-1)*np.where(s.Q[:,1]>-.03,1,-1)*.02+0*r) if False else np.where((c.N[:,1]>-.3)&(s.Q[:,1]>-.04),r,-.02)
            r=np.clip(r,-.02,.02)
            for _ in range(8):
                A=np.zeros(len(r)); np.add.at(A,E[:,0],r[E[:,1]]); np.add.at(A,E[:,1],r[E[:,0]]); r=.3*r+.7*A/g
            return r
        for j,ns in ((0,prin),(1,aux)):
            for n in ns:
                d=campo(n)
                if lado: d=np.where(P[:,0]*lado>.0,d,-1)
                M[:,j]=np.maximum(M[:,j],np.clip(d,-.02,.02))
                M[:,2]+=(ramp(d,0,.02)*.0016-np.exp(-(d/.004)**2)*.0016)
        return M
    faz.short=sh; faz.lado=lado; faz.chave=(tuple(prin),tuple(aux),lado,tuple(sh))
    return faz
def no_short(P,N,n,lado=None):
    """marca o gluteo por cima do short (o short cobre o musculo)"""
    x=np.abs(P[:,0])
    if n=='gluteo': r=np.sqrt(((x-.088)/.079)**2+((P[:,2]-.925)/.098)**2); d=np.minimum((1-r)*.079,(N[:,1]-.12)*.06)
    else: r=np.sqrt(((P[:,1]+.0)/.072)**2+((P[:,2]-.985)/.066)**2); d=np.minimum((1-r)*.066,(np.abs(N[:,0])-.45)*.06)
    return np.where(P[:,0]*lado>0,d,-.02) if lado else d
def quadri(s,P):
    r=np.full(len(P),-1.)
    for L,sg in (('L',1),('R',-1)):
        a=np.array(s.H['upperleg01.'+L]); b=np.array(s.H['lowerleg01.'+L]); u=b-a; l=np.linalg.norm(u); u/=l; q=P-a; t=q@u/l; e=q-np.outer(q@u,u)
        th=np.degrees(np.arctan2(e[:,0]*sg,-e[:,1])); lado=(P[:,0]*sg>.0)&(np.abs(P[:,0])<.31); g=lambda x:x*.075*math.pi/180
        fora=g(88-22*ramp(t,.55,.95)-th); dentro=g(th+26+44*ramp(t,.35,.72)-10*ramp(t,.8,.95))
        fim=.90+.065*np.exp(-((th+42)/22)**2)+.015*np.exp(-((th-38)/25)**2)-.03*np.exp(-(th/14)**2)
        d=np.minimum(np.minimum(fora,dentro),np.minimum((fim-t)*l,(t-.05)*l)); r=np.maximum(r,np.where(lado&(t<1.05),d,-1))
    return r
