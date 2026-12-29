"""Exercicios dos outros programas e das trocas (mesmo formato do ex3d.py)."""
import ex3d as _x, ex3d_b as _b
from ex3d_b import *
def mats():
    _b.mats()
    for k in ('ferro','preto','couro','cromo','borr','aco'): globals()[k]=getattr(_x,k)
R3=lambda g,e='X':Matrix.Rotation(math.radians(g),3,e)
palma=lambda d:V((0,-d[2],d[1]))      # pegada com a barra na horizontal, palma para o lado do empurrao
def ombro(c): return (c.cab_('upperarm01.L')+c.cab_('upperarm01.R'))/2
def solto(c,L,frente=.1,x=.16): s=1 if L=='L' else -1; braco(c,L,(s*x,.02,-1),(s*.02,-frente-.06,-1),(-s,-.1,0),None,(18,24,16))
def haste(r=.02,m=None): return corda(r,m or ferro)
def discos(p,eixo,r=.15,n=2,pai=None,esp=.036):
    p=V(p); a=V(eixo).normalized()
    for k in range(n): q=p+a*(.006+.042*k); cil(q,q+a*esp,r,preto,.009,pai=pai,n=72); cil(q+a*(esp-.002),q+a*(esp+.003),r*.77,borr,.003,pai=pai,n=72); cil(q+a*(esp-.004),q+a*(esp+.006),r*.27,ferro,.004,pai=pai)
def tapete(y0,y1,l=.62): caixa((0,(y0+y1)/2,.008),(l,y1-y0,.016),borr,.006)
def polia_alta(PY,x=0,ty=-.80):
    f=torre(x,ty,2.08,'x',16,8); barra([(x,ty,2.06),(x,ty,2.14),(x,PY-.06,2.14)],(.06,.06),.05); cil((x-.02,PY-.055,2.07),(x+.02,PY-.055,2.07),.055,preto,.006); caixa((x,PY-.055,2.105),(.06,.03,.08),ferro,.004); [barra([(x,ty,.035),(x+s*.34,ty+.18,.035)]) for s in (1,-1)]; return f
def polia_baixa(x,ty,PZ=.17):
    f=torre(x,ty,1.95,'x',15,8); [barra([(x,ty,.035),(x+s*.34,ty+.16,.035)]) for s in (1,-1)]; y=ty+.14; barra([(x,ty,PZ),(x,y-.02,PZ)],(.04,.05)); cil((x-.016,y,PZ),(x+.016,y,PZ),.045,preto,.006); return f,V((x,y,PZ+.03))
def puxador():
    """pegada de uma mao com duas fitas"""
    e=vazio(); cil((-.058,0,0),(.058,0,0),.0165,borr,.005,pai=e); cb=corda(); al=[corda(),corda()]
    def f(q,x,pol): prende(e,q,x); g=(V(pol)-q).normalized(); j=q+g*.085; cb(j,pol); al[0](q+x*.054,j); al[1](q-x*.054,j)
    return f

# ---------------- alavancas: o braco da maquina gira em torno de um eixo na largura ----------------
def alavanca(prin,aux,P,R,a0,a1,gx,cam,polo,neutra=False,X=.46,ang=5,tronco=-5,costas=False,ty=.66,alt=1.80,clav=(0,0),lar=.32,hz=.56,altoenc=.66,sup=None,mao=None):
    c=Corpo(mascara(prin,aux),short=(.36,)); mats(); P=V(P); m=vazio(P)
    if costas:   # sentado de frente para a torre, peito no apoio
        almofada((0,-.02,hz-.128),(.34,.36,.075),couro); caixa((0,-.02,hz-.172),(.24,.30,.02),preto,.005); barra([(0,0,hz-.18),(0,0,.05)]); barra([(0,0,hz-.2),(0,ty,hz-.2)],(.05,.05)); base(ty-.12,.34)
    else: cadeira(hz,ang,altoenc,lar=lar)
    f=torre(0,ty,alt,'x',15,8)
    if sup: sup(P)
    else: barra([(0,ty,P.z),(0,P.y,P.z)])
    barra([(-X,P.y,P.z),(X,P.y,P.z)],(.05,.05))
    for s in (1,-1):
        a=lambda x,k,z=0:P+V((x,k,z)); cil(a(s*(X-.03),0),a(s*(X+.035),0),.045,ferro,.005)
        if neutra: tubo([a(s*X,0),a(s*X,R-.13),a(s*gx,R-.10),a(s*gx,R+.06)],.019,ferro,raio=.05,pai=m); cil(a(s*gx,R-.07),a(s*gx,R+.075),.0225,borr,.006,pai=m)
        else: tubo([a(s*X,0),a(s*X,R),a(s*(gx-.09),R)],.019,ferro,raio=.06,pai=m); cil(a(s*(gx-.075),R),a(s*(gx+.075),R),.0225,borr,.006,pai=m)
    def pose(T):
        c.limpa()
        if costas: quadril(c,(0,0,hz),tronco); pernas(c,(.20,-.32,ZT),(.4,-1,.4),abre=10)
        else: sentado(c,hz,tronco)
        g=a0+(a1-a0)*T; m.rotation_euler=(math.radians(g),0,0); bpy.context.view_layer.update(); p=P+V((0,cos(g),sen(g)))*R
        for L,s in LS:
            c.gira('clavicle.'+L,(0,0,1),s*(clav[0]+(clav[1]-clav[0])*T)); d,n=mao(T,s,g); c.segura(L,p+V((s*gx,0,0)),d,n,(s*polo[0],polo[1],polo[2]))
        f(.32*T)
    return pose,cam
def supino_inc_maquina():
    def mao(T,s,g): d=V((-s*.05,-.62,.78)); return d,palma(d)
    return alavanca(('peito',),('deltfrente','triceps'),(0,.52,1.56),.76,234,197.5,.30,((-3.1,-3.3,2.0),(0,.12,.88),64),(1,.2,-.7),ang=25,tronco=-25,ty=.86,X=.50,mao=mao)
def supino_dec_maquina():
    def mao(T,s,g): d=V((-s*.05,-.95,-.30)); return d,palma(d)
    def sup(P): barra([(0,.60,.12),(0,P.y,P.z)])
    return alavanca(('peito',),('deltfrente','triceps'),(0,.06,.20),.645,107,134,.33,((-3.1,-3.3,1.9),(0,.05,.84),68),(1,.6,.1),X=.50,sup=sup,mao=mao)
def mergulho_maquina():
    def mao(T,s,g): return V((0,-.12+.1*T,-1)),V((-s,0,0))
    return alavanca(('triceps',),('peito',),(0,.75,.645),.79,168.5,194,.30,((-3.7,1.9,1.75),(0,.16,.80),66),(.25,1,.1),neutra=True,X=.42,ty=.95,alt=1.70,lar=.26,mao=mao)
def apoio_peito(ty,hz=.56):
    almofada((0,-.200,hz+.31),(.22,.075,.36),couro); barra([(0,-.24,hz+.29),(0,ty,hz+.29)],(.05,.05))
def remada_articulada():
    def sup(P): barra([(0,-.95,P.z),(0,P.y,P.z)]); apoio_peito(-.95)
    def mao(T,s,g): return V((0,-1,.12-.35*T)),V((-s,0,0))
    return alavanca(('dorsal',),('biceps',),(0,-.14,1.70),.835,239,274,.25,((2.6,3.9,2.0),(0,-.22,.92),62),(.35,.6,-1),neutra=True,costas=True,tronco=2,ty=-.95,alt=1.80,sup=sup,X=.44,clav=(-10,12),mao=mao)
def puxada_articulada():
    def sup(P): barra([(0,-1.0,P.z),(0,P.y,P.z)]); barra([(0,-.30,.36),(0,-.36,.74)],(.045,.045)); cil((-.26,-.32,.715),(.26,-.32,.715),.050,couro,.016)
    def mao(T,s,g): return V((0,-.08,1)),V((0,-1,0))
    return alavanca(('dorsal',),('biceps',),(0,-.76,1.50),.70,8,-30,.36,((2.5,4.1,2.1),(0,-.25,1.02),62),(1,.4,-1),costas=True,tronco=-6,ty=-1.0,alt=1.80,sup=sup,X=.52,mao=mao)
def pullover_maquina():
    c=Corpo(mascara(('dorsal',)),short=(.36,)); mats(); hz=.56; cadeira(hz,5,.60,lar=.17); f=torre(0,.70,1.80,'x',15,8); P=V((0,.035,hz+.458)); m=vazio(P); X=.42
    barra([(0,.70,P.z),(0,.42,P.z)]); barra([(-X,.42,P.z),(X,.42,P.z)],(.05,.05))
    for s in (1,-1): barra([(s*X,.42,P.z),(s*X,P.y,P.z)],(.05,.05)); a=lambda x,y,z:P+V((x,y,z)); cil(a(s*(X-.035),0,0),a(s*(X+.03),0,0),.045,ferro,.005); tubo([a(s*(X-.05),0,0),a(s*(X-.05),.075,-.20),a(s*(X-.05),.075,-.30),a(s*.12,.075,-.30)],.019,ferro,raio=.05,pai=m); almofada(a(s*.235,.078,-.235),(.12,.05,.14),couro,pai=m,r=.02); tubo([a(s*(X-.05),.075,-.29),a(s*(X-.05),-.345,-.27),a(0,-.345,-.27)],.016,ferro,raio=.05,pai=m)
    cil(P+V((-.24,-.345,-.27)),P+V((.24,-.345,-.27)),.0215,borr,.006,pai=m)
    def pose(T):
        c.limpa(); sentado(c,hz); a=150-128*T; m.rotation_euler=(-math.radians(a),0,0); bpy.context.view_layer.update(); R=R3(-a)
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),-s*(16-14*T)); S,l1,l2=medidas(c,L); c.segura(L,P+R@V((s*.16,-.345,-.27)),R@V((-s*.2,-1,0)),R@V((0,0,-1)),R@V((s*.25,.6,-1)))
        f(.32*T)
    return pose,((3.6,2.4,1.75),(0,.06,.98),62)

# ---------------- em pe ----------------
def stiff_barra(): return _b.stiff(True)
def agacho_livre(): return _b.smith(True)
def goblet():
    c=Corpo(mascara(('quadriceps',)),short=(.36,)); mats(); e=vazio(); r,h=.066,.03; cil((0,0,-.085),(0,0,.085),.0145,cromo,pai=e)
    for s in (1,-1):
        for rr,z in ((r*.93,.080),(r,.080+h),(r*.93,.080+2*h)): cil((0,0,s*(z-h/2+.0015)),(0,0,s*(z+h/2-.0015)),rr,preto,.006,pai=e)
    def pose(T):
        c.limpa(); a=2+24*T; quadril(c,(0,.03+.17*T,.915-.40*T),a); pernas(c,(.165,-.04,ZT),(.30,-1,0),abre=14); c.gira('neck01',(1,0,0),-a*.6); S=ombro(c); R=R3(a); p=S+R@V((0,-.235,-.06))
        for L,s in LS: c.segura(L,p+V((s*.045,-.0,-.012)),(-s*.45,-.55,.55),(0,-.1,1),(s*.35,.2,-1),(20,24,16))
        e.location=p+V((0,-.005,-.042))
    return pose,((-2.7,-3.8,1.6),(0,.05,.84),72)
def terra():
    c=Corpo(mascara(('posterior',),('lombar','gluteo')),short=(.20,)); mats(); e=vazio(); reta(e,comp=.90,disco=(.21,.18))
    def pose(T):
        c.limpa(); a=58-56*T; k=T; hz=.565+.355*k; quadril(c,(0,.235-.205*k,hz),a); pernas(c,(.115,0,ZT),(.12,-1,0),abre=8); c.gira('neck01',(1,0,0),-a*.35)
        for L,s in LS: S=c.cab_('upperarm01.'+L); y=-.165; dz=math.sqrt(.60**2-(S.y-y)**2-.05**2); p=V((s*.265,y,max(S.z-dz,.21))); d=p-S; d.x=0; c.segura(L,p,d,palma(d.normalized()),(s*1,.5,0))
        prende(e,meio(c),(1,0,0))
    return pose,((3.3,3.1,1.7),(0,.0,.82),70)
def remada_curvada():
    c=Corpo(mascara(('dorsal',),('biceps',)),short=(.36,)); mats(); e=vazio(); reta(e,comp=.82,disco=(.17,.14))
    def pose(T):
        c.limpa(); quadril(c,(0,.17,.885),60); pernas(c,(.13,.0,ZT),(.12,-1,0),abre=6); c.gira('neck01',(1,0,0),-16); S=ombro(c); p=lerp(S+V((0,.0,-.585)),(0,-.10,.79),T)
        for L,s in LS: c.gira('clavicle.'+L,(0,0,1),s*(-6+12*T)); d=V((0,-.25*T,-1)); c.segura(L,p+V((s*.29,0,0)),d,palma(d),(s*.6,1,.4))
        prende(e,meio(c),(1,0,0))
    return pose,((2.7,3.7,2.1),(0,-.02,.74),68)
def cavalinho():
    c=Corpo(mascara(('dorsal',),('biceps',)),short=(.36,)); mats(); Q=V((0,1.02,.09)); h=haste(.0165,cromo); e=vazio(); g=vazio(); cil(Q-V((.09,0,0)),Q+V((.09,0,0)),.035,ferro); caixa((0,1.02,.03),(.34,.26,.04),ferro,.008)
    discos((0,0,0),(1,0,0),.17,2,pai=e); cil((-.02,0,0),(.13,0,0),.025,cromo,pai=e)
    for s in (1,-1): tubo([(0,0,.0),(s*.075,0,.035),(s*.075,.09,.035)],.011,cromo,raio=.02,pai=g); cil((s*.075,-.055,.035),(s*.075,.075,.035),.0175,borr,.005,pai=g)
    [caixa((s*.24,-.02,.03),(.26,.36,.06),ferro,.008) for s in (1,-1)]; [caixa((s*.24,-.02,.062),(.24,.34,.008),borr,.003) for s in (1,-1)]
    def pose(T):
        c.limpa(); quadril(c,(0,.20,.93),56); pernas(c,(.23,.02,ZT+.064),(.25,-1,0),abre=10); c.gira('neck01',(1,0,0),-14); S=ombro(c); a=lerp((0,-.27,.60),(0,-.115,.82),T); u=(a-Q).normalized(); h(Q,a+u*.30); prende(e,a+u*.22,u,(1,0,0)); prende(g,a,(1,0,0),V((1,0,0)).cross(-u))
        for L,s in LS: c.gira('clavicle.'+L,(0,0,1),s*(-6+12*T)); p=g.matrix_world@V((s*.075,.01,.035)); c.segura(L,p,(0,-.10-.25*T,-1),(-s,0,0),(s*.3,1,.4))
    return pose,((2.7,3.7,2.1),(0,.12,.72),66)
def pulldown():
    c=Corpo(mascara(('dorsal',),('deltpost',)),short=(.40,)); mats(); PY=-.52; f=polia_alta(PY,ty=-1.0); e=vazio(); cil((-.30,0,0),(.30,0,0),.0135,cromo,pai=e); caixa((0,0,.03),(.022,.022,.055),cromo,.004,pai=e); cb=corda(); [cil((s*.12,0,0),(s*.29,0,0),.0165,borr,.004,pai=e) for s in (1,-1)]
    def pose(T):
        c.limpa(); a=24-8*T; quadril(c,(0,.27,.90),a); pernas(c,(.13,.18,ZT),(.12,-1,0),abre=6); c.gira('neck01',(1,0,0),-12); b=126-104*T; S=ombro(c)
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),-s*(14-12*T)); S2=c.cab_('upperarm01.'+L); d=V((0,-sen(b),-cos(b))); p=S2+d*.575; p.x=s*.20; c.segura(L,p,d,palma(d),(s*1,.4,.2-.5*T))
        q=meio(c); u=(V((0,PY,2.07))-q).normalized(); prende(e,q,(1,0,0),u); cb(q+u*.055,(0,PY,2.07)); f(.40*T)
    return pose,((3.4,3.1,1.8),(0,-.33,1.04),64)
def elev_frontal():
    c=Corpo(mascara(('deltfrente',)),short=(.40,)); mats(); es=dois()
    def pose(T):
        c.limpa(); c.move((0,0,-.010)); pernas(c,(.13,0,ZT),(.12,-1,0),abre=6); a=20+68*T
        for (L,s),e in zip(LS,es): c.gira('clavicle.'+L,(0,1,0),s*4); S=c.cab_('upperarm01.'+L); d=V((0,-sen(a),-cos(a))); p=S+d*.588; p.x=s*.235; c.segura(L,p,d,palma(d),(s*1,.5,-.2)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-2.9,-3.7,1.8),(0,-.14,.90),72)
def rosca_polia():
    c=Corpo(mascara(('biceps',),('antebraco',)),short=(.40,)); mats(); f,pol=polia_baixa(0,-.95); e=vazio(); cil((-.27,0,0),(.27,0,0),.0135,cromo,pai=e); caixa((0,0,.03),(.022,.022,.055),cromo,.004,pai=e); cb=corda(); [cil((s*.12,0,0),(s*.265,0,0),.0165,borr,.004,pai=e) for s in (1,-1)]
    def pose(T):
        c.limpa(); c.move((0,.10,-.012)); pernas(c,(.135,.10,ZT),(.12,-1,0),abre=5); a=20+108*T
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),s*5); braco(c,L,(s*.10,-.10,-1),(0,-sen(a),-cos(a)),(0,-cos(a),sen(a)),s*.19)
        q=meio(c); u=(pol-q).normalized(); prende(e,q,(1,0,0),u); cb(q+u*.055,pol); f(.36*T)
    return pose,((-3.8,-2.2,1.75),(0,-.36,.96),64)
def triceps_uni():
    c=Corpo(mascara(('triceps',),(),1),short=(.40,)); mats(); X=.19; PY=-.30; f=polia_alta(PY,X); h=puxador()
    def pose(T):
        c.limpa(); c.move((0,.06,-.022)); pernas(c,(.13,.05,ZT),(.12,-1,0),abre=5); c.gira('spine05',(1,0,0),9); c.gira('spine03',(1,0,0),4); c.gira('neck01',(1,0,0),-3); a=112-94*T
        c.gira('clavicle.L',(0,1,0),6); braco(c,'L',(.10,-.20,-1),(0,-sen(a),-cos(a)),(0,cos(a),-sen(a)),.20); solto(c,'R'); q,x=c.punho('L'); h(q,x,(X,PY,2.07)); f(.42*T)
    return pose,((3.7,2.0,1.75),(0.05,-.26,1.07),63)
def triceps_coice():
    c=Corpo(mascara(('triceps',),('deltpost',),1),short=(.36,)); mats(); X=.21; f,pol=polia_baixa(X,-1.08,.30); h=puxador()
    def pose(T):
        c.limpa(); quadril(c,(0,.27,.885),54); pernas(c,(.13,.10,ZT),(.12,-1,0),abre=6); c.gira('neck01',(1,0,0),-16); b=-8+86*T
        braco(c,'L',(.06,.93,-.42),(0,sen(b),-cos(b)),(-1,0,0),.225); c.segura('R',(-.15,-.03,.575),(.1,-.75,-.6),(0,.5,-1),(-1,.5,.2),(30,34,22)); q,x=c.punho('L'); h(q,x,pol); f(.34*T)
    return pose,((3.9,1.9,1.7),(0,-.20,.80),62)
def gluteo_coice():
    c=Corpo(mascara(('gluteo',),('posterior',),1),short=(.20,)); mats(); X=.10; f,pol=polia_baixa(X,-.86); cb=corda(); tor=vazio(); cil((0,0,-.03),(0,0,.03),.052,borr,.006,pai=tor)
    [(tubo([(X+s*.17,-.82,1.10),(X+s*.17,-.70,1.10),(X+s*.17,-.70,1.27),(X+s*.17,-.82,1.27)],.0125,ferro,raio=.03), cil((X+s*.17,-.70,1.125),(X+s*.17,-.70,1.245),.0175,borr,.005)) for s in (1,-1)]; barra([(X-.19,-.82,1.10),(X+.19,-.82,1.10)],(.03,.03)); barra([(X-.19,-.82,1.27),(X+.19,-.82,1.27)],(.03,.03))
    def pose(T):
        c.limpa(); a=16+10*T; quadril(c,(0,.10,.915),a); c.ik('upperleg01.R','lowerleg01.R','foot.R',(-.09,.06,ZT),(-.1,-1,0)); c.pe('R',0,4); g=-12+48*T; h=c.cab_('upperleg01.L'); A=h+V((.03,sen(g),-cos(g)))*(.80+.06*T); c.ik('upperleg01.L','lowerleg01.L','foot.L',A,(.1,-1,0)); c.pe('L',g*.9,4); c.gira('neck01',(1,0,0),-8)
        k=c.cab_('lowerleg01.L'); u=(k-A).normalized(); q=A+u*.045; prende(tor,q,V((1,0,0)),u); w=(pol-q).normalized(); cb(q+w*.05,pol)
        for L,s in LS: c.segura(L,(X+s*.17,-.70,1.185),(0,-1,.1),(-s,0,0),(s*.8,.3,-1))
        f(.30*T)
    return pose,((3.5,2.9,1.35),(0,-.14,.90),64)
def flexora_pe():
    c=Corpo(mascara(('posterior',),('panturrilha',),1),short=(.20,)); mats(); hy=.0; f=torre(0,-.86,1.80,'x',15,8); K=V((.105,-.045,.51)); X=.30; ei=vazio(K); RL=.36
    barra([(0,-.86,.035),(0,.40,.035)]); barra([(-.30,.38,.035),(.30,.38,.035)]); [ponta(s*.30,.38) for s in (1,-1)]; barra([(0,-.80,.60),(0,-.33,.60)]); barra([(0,-.33,.05),(0,-.33,1.12)]); almofada((0,-.20,.70),(.40,.08,.20),couro); barra([(0,-.33,.70),(0,-.25,.70)],(.05,.05))
    barra([(0,-.33,.51),(X,-.33,.51),(X,K.y,K.z)],(.045,.045),.04); cil((X-.03,K.y,K.z),(X+.03,K.y,K.z),.042,ferro,.005); tubo([(X-.045,K.y,K.z),(X-.045,K.y+.10,K.z-RL),(.03,K.y+.10,K.z-RL)],.019,ferro,raio=.06,pai=ei); cil((.02,K.y+.10,K.z-RL),(.20,K.y+.10,K.z-RL),.044,couro,.015,pai=ei)
    for s in (1,-1): tubo([(0,-.33,1.10),(s*.22,-.33,1.10),(s*.22,-.42,1.10),(s*.22,-.42,1.25)],.0135,ferro,raio=.03); cil((s*.22,-.42,1.13),(s*.22,-.42,1.255),.0185,borr,.006)
    def pose(T):
        c.limpa(); quadril(c,(0,-.005,.925),12); c.ik('upperleg01.R','lowerleg01.R','foot.R',(-.11,.0,ZT),(-.05,-1,0)); c.pe('R',0,4); g=4+98*T; c.mira('upperleg01.L','lowerleg01.L',(.0,-.09,-1)); h=c.cab_('lowerleg01.L'); c.mira('lowerleg01.L','foot.L',(0,sen(g),-cos(g))); c.gira('foot.L',(1,0,0),-10); ei.location=h; ei.rotation_euler=(math.radians(g-4),0,0); c.gira('neck01',(1,0,0),-6)
        for L,s in LS: c.segura(L,(s*.22,-.42,1.195),(0,-1,.1),(-s,0,0),(s*.9,.5,-1))
        f(.30*T)
    return pose,((3.3,3.1,1.35),(0,-.20,.88),66)
def gluteo_maquina():
    c=Corpo(mascara(('gluteo',),('posterior',),1),short=(.20,)); mats(); f=torre(0,-.98,1.55,'x',14,8); I=48; H=V((0,.06,.93)); u=V((0,-sen(I),cos(I))); fr=V((0,-cos(I),-sen(I))); b=H+fr*.165+u*.30; almofada(b,(.28,.08,.42),couro,rot=(I,0,0)); caixa(b+fr*.05,(.20,.02,.34),preto,.005,rot=(I,0,0)); k=b+fr*.07; barra([k,(0,k.y,.05)]); barra([(0,-.98,.035),(0,.98,.035)]); barra([(-.28,.96,.035),(.28,.96,.035)]); [ponta(s*.28,.96) for s in (1,-1)]; barra([(0,k.y,.70),(0,-.95,.70)],(.05,.05))
    for s in (1,-1): tubo([k+V((0,0,.05)),k+V((s*.24,0,.05)),k+V((s*.24,-.12,.05)),k+V((s*.24,-.12,.20))],.0135,ferro,raio=.03); cil(k+V((s*.24,-.12,.08)),k+V((s*.24,-.12,.205)),.0185,borr,.006)
    caixa((-.13,.02,.075),(.22,.36,.02),borr,.004); caixa((-.13,.02,.045),(.24,.38,.04),ferro,.006); barra([(.24,-.28,.24),(.24,.94,.24)],(.05,.05)); [barra([(.24,y,.24),(.24,y,.05)],(.05,.05)) for y in (-.26,.92)]; barra([(0,-.26,.035),(.24,-.26,.035)]); barra([(0,.92,.035),(.24,.92,.035)])
    m=vazio(); FI=70; so=V((0,sen(FI),-cos(FI))); to=V((0,-cos(FI),-sen(FI))); caixa(so*(ZT+.012)+to*.07,(.17,.29,.02),ferro,.005,rot=(FI,0,0),pai=m); caixa(so*(ZT-.0)+to*.07,(.16,.27,.008),borr,.002,rot=(FI,0,0),pai=m); barra([so*(ZT+.03)+to*.07,V((.13,.12,-.05)),V((.13,.12,-.20))],(.04,.04),pai=m,raio=.03); cil((.13,.06,-.20),(.13,.18,-.20),.045,preto,.006,pai=m)
    def pose(T):
        c.limpa(); quadril(c,H,I); c.ik('upperleg01.R','lowerleg01.R','foot.R',(-.11,.03,ZT+.088),(-.08,-1,0)); c.pe('R',0,4); A=lerp((.11,.12,.44),(.11,.76,.44),T); c.ik('upperleg01.L','lowerleg01.L','foot.L',A,(.05,-1,-.4)); c.pe('L',FI,0); m.location=A; c.gira('neck01',(1,0,0),-14)
        for L,s in LS: c.segura(L,k+V((s*.24,-.12,.145)),(0,-1,.1),(-s,0,0),(s*.8,.5,-1))
        f(.30*T)
    return pose,((3.7,2.5,1.45),(0,-.02,.74),62)
def belt():
    c=Corpo(mascara(('quadriceps',),('gluteo',)),short=(.36,)); mats(); BZ=.20
    for s in (1,-1): caixa((s*.27,.02,BZ/2),(.26,.52,BZ),ferro,.01); caixa((s*.27,.02,BZ+.003),(.24,.50,.010),borr,.004); barra([(s*.27,-.20,.05),(s*.27,-.72,.05)],(.05,.05))
    barra([(-.40,-.74,.035),(.40,-.74,.035)]); barra([(0,-.74,.05),(0,-.74,1.12)]); barra([(-.24,-.74,1.12),(.24,-.74,1.12)],(.045,.045)); [(tubo([(s*.20,-.74,1.12),(s*.20,-.48,1.12),(s*.20,-.48,1.28)],.0135,ferro,raio=.03), cil((s*.20,-.48,1.15),(s*.20,-.48,1.285),.0185,borr,.006)) for s in (1,-1)]
    Q=V((0,-.70,.30)); barra([(0,-.74,.30),(0,-.68,.30)],(.05,.05)); la=haste(.021); lc=corda(.007,preto); e=vazio(); cil((-.20,0,0),(.20,0,0),.02,cromo,pai=e); cz=vazio()
    tubo([(.168*cos(t),.122*sen(t)+.004,-.055*(1-sen(t))/2) for t in range(-90,271,12)],0,couro,quad=(.012,.075),raio=.001,pai=cz)
    def pose(T):
        c.limpa(); a=6+22*T; h=V((0,.02+.20*T,.915+BZ-.40*T)); quadril(c,h,a); pernas(c,(.21,.0,ZT+BZ+.006),(.35,-1,0),abre=14); c.gira('neck01',(1,0,0),-a*.5); R=R3(a); cz.matrix_world=Matrix.Translation(h+R@V((0,0,.075)))@R.to_4x4(); fr=h+R@V((0,-.135,.02)); E=V((0,fr.y+.02,fr.z-.36)) if fr.z-.36>.10 else V((0,fr.y+.02,.10)); la(Q,E); lc(fr,E)
        for L,s in LS: c.segura(L,(s*.20,-.48,1.215),(0,-1,-.1+.2*T),(-s,0,0),(s*.7,.3,-1))
    return pose,((3.3,-3.0,1.65),(0,-.18,.82),64)
def bulgaro():
    c=Corpo(mascara(('gluteo',),('quadriceps',)),short=(.36,)); mats(); es=dois(); almofada((0,.72,.40),(.62,.28,.08),couro); caixa((0,.72,.352),(.54,.20,.02),preto,.005); [barra([(s*.22,.72,.34),(s*.22,.72,.05)],(.05,.05)) for s in (1,-1)]; barra([(-.22,.72,.32),(.22,.72,.32)],(.045,.045)); [(barra([(s*.22,.56,.035),(s*.22,.88,.035)],(.05,.05)),ponta(s*.22,.57,.055,.035),ponta(s*.22,.87,.055,.035)) for s in (1,-1)]
    def pose(T):
        c.limpa(); quadril(c,(0,.03+.05*T,.85-.335*T),6+10*T); c.ik('upperleg01.L','lowerleg01.L','foot.L',(.10,-.30,ZT),(.10,-1,.2)); c.pe('L',0,4); c.ik('upperleg01.R','lowerleg01.R','foot.R',(-.10,.63,.505),(-.05,-1,-1)); c.pe('R',150-12*T,0)
        for (L,s),e in zip(LS,es): S=c.cab_('upperarm01.'+L); c.segura(L,S+V((s*.105,-.01,-.585)),(0,-.04,-1),(-s,0,0),(s*.3,1,0)); q,x=c.punho(L); prende(e,q,x)
    return pose,((3.9,1.5,1.35),(0,.10,.76),68)
def crossover():
    c=Corpo(mascara(('peito',),('deltfrente',)),short=(.40,)); mats(); X=1.0; fs=[torre(s*X,.20,2.06,'y',15,8) for s in (1,-1)]; barra([(-X,.20,2.10),(X,.20,2.10)],(.07,.07)); hs=[puxador(),puxador()]; pol=[V((s*(X-.10),.20,1.93)) for s in (1,-1)]; [cil((s*(X-.10),.186,1.95),(s*(X-.10),.214,1.95),.045,preto,.006) for s in (1,-1)]; [barra([(s*X,.03,.035),(s*X,-.24,.035)]) for s in (1,-1)]; [barra([(s*X,.37,.035),(s*X,.56,.035)]) for s in (1,-1)]
    def pose(T):
        c.limpa(); quadril(c,(0,-.08,.895),12); c.ik('upperleg01.L','lowerleg01.L','foot.L',(.11,-.28,ZT),(.08,-1,0)); c.pe('L',0,5); c.ik('upperleg01.R','lowerleg01.R','foot.R',(-.12,.20,.105),(-.08,-1,0)); c.pe('R',22,5,-20); c.gira('neck01',(1,0,0),-6)
        for k,(L,s) in enumerate(LS):
            c.gira('clavicle.'+L,(0,0,1),s*(8-18*T)); S=c.cab_('upperarm01.'+L); az=88-104*T; el=8-52*T; d=V((s*sen(az)*cos(el),-cos(az)*cos(el),sen(el))); n=V((-s*cos(az),-sen(az),-.45*(1-T)-.1)); c.segura(L,S+d*.565,d+n*.12,n,(s*.6,1,.35)); q,x=c.punho(L); hs[k](q,x,pol[k]); fs[k](.34*T)
    return pose,((-.9,-5.4,1.95),(0,.05,1.06),62)

# ---------------- barras, chao e bancos ----------------
def barra_fixa():
    c=Corpo(mascara(('dorsal',),('biceps',)),short=(.40,)); mats(); BZ=2.18; X=.66
    for s in (1,-1): barra([(s*X,.10,.05),(s*X,.10,BZ+.03),(s*X,-.0,BZ+.03)],raio=.05); barra([(s*X,-.45,.035),(s*X,.60,.035)]); ponta(s*X,-.45); ponta(s*X,.60)
    barra([(-X,.58,.035),(X,.58,.035)],(.05,.05)); cil((-X-.02,0,BZ),(X+.02,0,BZ),.0165,cromo)
    def pose(T):
        c.limpa(); Sz=(BZ-.575)+(.575-.185)*T; a=-3-9*T; quadril(c,(0,.055+.03*T,Sz-.458*cos(a)-.035*(1-T)),a)
        for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,(s*.03,.05-.12*T,-1)); c.mira('lowerleg01.'+L,'foot.'+L,(-s*.04,1,-.55)); c.gira('foot.'+L,(1,0,0),50); c.gira('clavicle.'+L,(0,1,0),-s*(24-22*T)); c.segura(L,(s*.39,0,BZ),(s*.10,-.08,1),(0,-1,0),(s*1,.3+.2*T,-1))
        c.gira('neck01',(1,0,0),-6*T)
    return pose,((2.3,4.5,1.9),(0,0,1.18),56)
def mergulho():
    c=Corpo(mascara(('peito',),('triceps',)),short=(.40,)); mats(); BZ=1.14; X=.29
    for s in (1,-1): cil((s*X,-.34,BZ),(s*X,.50,BZ),.0195,ferro); cil((s*X,-.33,BZ),(s*X,-.02,BZ),.0215,borr,.006); barra([(s*X,.46,BZ-.01),(s*X,.46,.05)]); barra([(s*X,.10,BZ-.02),(s*X,.44,BZ-.36)],(.035,.035)); barra([(s*X,-.38,.035),(s*X,.66,.035)]); ponta(s*X,-.38); ponta(s*X,.66)
    barra([(-X,.46,.62),(X,.46,.62)],(.05,.05)); barra([(-X,.64,.035),(X,.64,.035)])
    def pose(T):
        c.limpa(); a=10+20*T; Sz=BZ+.555-.27*T; Sy=-.17-.07*T; quadril(c,(0,Sy+.458*sen(a),Sz-.458*cos(a)),a); c.gira('neck01',(1,0,0),-6)
        for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,(s*.02,-.04,-1)); c.mira('lowerleg01.'+L,'foot.'+L,(0,1,-.35)); c.gira('foot.'+L,(1,0,0),55); c.segura(L,(s*X,-.17,BZ),(0,-.15,-1),(-s,0,0),(s*.30,1,.15))
    return pose,((-3.0,-3.6,1.7),(0,.05,.98),64)
def supino_barra():
    c=Corpo(mascara(('peito',),('deltfrente','triceps')),short=(.36,)); mats(); hz=.54; banco_reto(hz); e=vazio(); reta(e,comp=.92,disco=(.19,.16)); RY=.60
    for s in (1,-1): barra([(s*.48,RY+.08,.05),(s*.48,RY+.08,1.08)],(.055,.055)); barra([(s*.48,.42,.035),(s*.48,.98,.035)]); barra([(s*.48,RY+.05,.98),(s*.48,RY-.02,.98),(s*.48,RY-.02,1.03)],(.03,.03),.01)
    barra([(-.48,.96,.035),(.48,.96,.035)])
    def pose(T):
        deitado(c,hz); S=ombro(c); p=lerp(S+V((0,-.115,.165)),S+V((0,-.02,.545)),T)
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),s*3); c.segura(L,p+V((s*.345,0,0)),(0,-.05,1),(0,-1,0),(s*1,-.45,-1))
        prende(e,meio(c),(1,0,0))
    return pose,((-2.3,-3.2,2.9),(0,.22,.62),64)
def corpo_reto(c,Sz,A=V((0,.80,.168)),cai=0,larg=.10,dedos=-62):
    """corpo esticado de bruços, dos pes ate os ombros; devolve a altura e o y dos ombros"""
    al=math.degrees(math.asin((Sz-A.z)/1.325)); H=A+V((0,-cos(al),sen(al)))*.867; H.z-=cai; S=V((0,A.y-1.325*cos(al),Sz)); t=S-H; quadril(c,H,math.degrees(math.atan2(-t.y,t.z)))
    for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,A+V((s*larg,0,0)),(0,-.1,-1)); c.pe(L,68,0,dedos)
    c.gira('neck01',(1,0,0),-8); return S
def flexao():
    c=Corpo(mascara(('peito',),('triceps','deltfrente')),short=(.36,)); mats(); tapete(-.86,1.02)
    def pose(T):
        c.limpa(); corpo_reto(c,.555-.33*T)
        for L,s in LS: c.segura(L,(s*.30,-.555,.012),(-s*.12,-1,0),(0,0,-1),(s*.75,1,.35),(2,3,2))
    return pose,((-3.0,-3.1,.95),(0,.10,.28),70)
def prancha():
    c=Corpo(mascara(('abdomen','obliquo'),('gluteo',)),short=(.36,)); mats(); tapete(-.98,1.02)
    def pose(T):
        c.limpa(); S=corpo_reto(c,.315,cai=.045*(1-T))
        for L,s in LS: c.segura(L,(s*.12,S.y-.34,.062),(-s*.25,-1,0),(-s,0,-.15),(s*.15,.25,-1))
    return pose,((-3.7,-1.5,.95),(0,.0,.24),66)
def ab_wheel():
    c=Corpo(mascara(('abdomen','obliquo'),('dorsal',)),short=(.36,)); mats(); caixa((0,.34,.014),(.56,.66,.028),borr,.01); e=vazio(); cil((-.17,0,0),(.17,0,0),.011,cromo,pai=e); [cil((s*.065,0,0),(s*.17,0,0),.0175,borr,.005,pai=e) for s in (1,-1)]; [cil((s*.012,0,0),(s*.038,0,0),.095,preto,.010,pai=e,n=72) for s in (1,-1)]; cil((-.014,0,0),(.014,0,0),.07,ferro,.004,pai=e)
    def pose(T):
        c.limpa(); K=V((0,.14,.088)); t=8+53*T; H=K+V((0,-sen(t),cos(t)))*.43; a=74+8*T; quadril(c,H,a)
        for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,V((s*.02,K.y-H.y,K.z-H.z))); c.mira('lowerleg01.'+L,'foot.'+L,(0,1,-.02)); c.pe(L,150,0)
        S=ombro(c); z=.095; dy=math.sqrt(max(.01,.575**2-(S.z-z)**2)); y=S.y-min(dy,.60) if T>.02 else S.y-dy
        for L,s in LS: p=V((s*.115,y,z)); d=p-c.cab_('upperarm01.'+L); d.x=0; d.normalize(); c.segura(L,p,d,palma(d),(s*1,.3,.4))
        prende(e,meio(c),(1,0,0)); c.gira('neck01',(1,0,0),-4)
    return pose,((-3.8,-1.2,1.05),(0,-.28,.32),62)
def ajoelhado(c,H,ang):
    quadril(c,H,ang)
    for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,V((s*.03,.0,-1))); c.mira('lowerleg01.'+L,'foot.'+L,(0,1,-.02)); c.pe(L,150,0)
def abdominal_polia():
    c=Corpo(mascara(('abdomen','obliquo')),short=(.36,)); mats(); PY=-.42; f=polia_alta(PY,ty=-.98); caixa((0,.28,.014),(.56,.74,.028),borr,.01); cb=corda(); k=ponta_corda()
    def pose(T):
        c.limpa(); ajoelhado(c,V((0,.06,.52)),8+16*T); a=64*T
        for b,q in (('spine05',.20),('spine04',.28),('spine03',.26),('spine02',.16),('spine01',.10)): c.gira(b,(1,0,0),a*q)
        tot=math.radians(8+80*T); c.gira('neck01',(1,0,0),10*T); H=c.cab_('head'); R=Matrix.Rotation(tot,3,'X'); P=[]
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),-s*12); c.segura(L,H+R@V((s*.115,-.13,.07)),R@V((-s*.1,-.25,1)),R@V((-s,.0,0)),R@V((s*.7,-.5,-1))); P.append(c.punho(L)[0])
        M=(P[0]+P[1])/2; u=(V((0,PY,2.07))-M).normalized(); J=M+u*.27; k(J,P,[J-q for q in P],(0,PY,2.07)); cb(J,(0,PY,2.07)); f(.02+.36*T)
    return pose,((-3.7,-2.5,1.55),(0,-.28,1.05),54)
def supra():
    c=Corpo(mascara(('abdomen','obliquo')),short=(.36,)); mats(); tapete(-.62,.98)
    def pose(T):
        c.limpa(); quadril(c,(0,0,.128),-90); pernas(c,(.13,-.46,ZT+.012),(.05,-.3,1),abre=4); a=42*T
        for b,q in (('spine04',.22),('spine03',.32),('spine02',.26),('spine01',.20)): c.gira(b,(1,0,0),a*q)
        c.gira('neck01',(1,0,0),8+8*T); H=c.cab_('head'); R=R3(-90+a+14)
        for L,s in LS: c.segura(L,H+R@V((s*.125,-.02,.085)),R@V((-s*.12,.35,1)),R@V((-s,0,0)),R@V((s*1,-.15,.45)),(20,22,16))
    return pose,((-3.0,-2.5,1.75),(0,.12,.26),70)
def elev_pernas():
    c=Corpo(mascara(('abdomen','obliquo'),('quadriceps',)),short=(.36,)); mats(); tapete(-.95,.98)
    def pose(T):
        c.limpa(); quadril(c,(0,0,.128),-90); g=7+77*T
        for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,(s*.0,-cos(g),sen(g))); c.mira('lowerleg01.'+L,'foot.'+L,(-s*.05,-cos(g+3),sen(g+3))); c.gira('foot.'+L,(1,0,0),25)
        for L,s in LS: S=c.cab_('upperarm01.'+L); c.segura(L,(s*.30,S.y-.57,.030),(0,-1,0),(0,0,-1),(s*1,0,.25),(3,4,3))
        c.gira('neck01',(1,0,0),8)
    return pose,((-3.4,-2.0,1.75),(0,-.02,.42),58)
def triceps_banco():
    c=Corpo(mascara(('triceps',),('deltfrente',)),short=(.36,)); mats(); Z=.46; almofada((0,.30,Z-.04),(1.02,.32,.08),couro); caixa((0,.30,Z-.088),(.92,.24,.02),preto,.005); [barra([(s*.36,.30,Z-.10),(s*.36,.30,.05)],(.05,.05)) for s in (1,-1)]; [(barra([(s*.36,.12,.035),(s*.36,.48,.035)],(.05,.05)),ponta(s*.36,.13,.055,.035),ponta(s*.36,.47,.055,.035)) for s in (1,-1)]; barra([(-.36,.30,.20),(.36,.30,.20)],(.045,.045))
    def pose(T):
        c.limpa(); a=-8+10*T; Sz=.95-.23*T; H=V((0,.012-.012*T,Sz-.458*cos(a))); quadril(c,H,a)
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,(s*.11,-.71,.085),(s*.05,-.2,1)); c.pe(L,-24,4)
        for L,s in LS: c.segura(L,(s*.27,.178,Z-.006),(0,-1,-.04),(0,.10,-1),(s*.25,1,.1),(14,40,24))
    return pose,((-3.7,1.3,1.45),(0,-.16,.66),70)
def desenv_halteres():
    c=Corpo(mascara(('deltfrente','deltlado'),('triceps',)),short=(.36,)); mats(); hz=.56; cadeira(hz,8,.74); es=dois()
    def pose(T):
        c.limpa(); sentado(c,hz,-8)
        for (L,s),e in zip(LS,es): c.gira('clavicle.'+L,(0,1,0),-s*(4+12*T)); S=c.cab_('upperarm01.'+L); p=lerp(S+V((s*.185,-.06,.13)),S+V((s*.0,-.03,.565)),T); p.x+=s*.05*math.sin(math.pi*T); c.segura(L,p,(-s*.04,0,1),(0,-1,0),(s*1,-.25,-.7)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-2.3,-4.1,2.0),(0,.05,.96),68)
def serrote():
    c=Corpo(mascara(('dorsal',),('biceps',),1),short=(.36,)); mats(); e=vazio(); halter(e); X=-.13; Z=.46; almofada((X,.10,Z-.04),(.27,1.14,.08),couro); caixa((X,.10,Z-.088),(.19,1.0,.02),preto,.005); barra([(X,-.40,Z-.12),(X,.60,Z-.12)],(.05,.05)); [(barra([(X,y,Z-.12),(X,y,.05)]),barra([(X-.22,y,.035),(X+.22,y,.035)]),ponta(X-.22,y),ponta(X+.22,y)) for y in (-.34,.54)]
    def pose(T):
        c.limpa(); quadril(c,(-.02,.24,.925),78); c.ik('upperleg01.L','lowerleg01.L','foot.L',(.17,.30,ZT),(.2,-1,0)); c.pe('L',0,8); c.mira('upperleg01.R','lowerleg01.R',(-.02,-.03,-1)); c.mira('lowerleg01.R','foot.R',(0,1,.02)); c.pe('R',150,0); c.gira('neck01',(1,0,0),-12)
        S=c.cab_('upperarm01.R'); c.segura('R',(-.17,S.y-.045,Z-.022),(0,-1,0),(0,0,-1),(-.8,1,0),(3,4,3)); c.gira('clavicle.L',(0,0,1),-8+18*T); S=c.cab_('upperarm01.L'); p=lerp(S+V((.03,0,-.585)),S+V((.045,.27,-.225)),T); p.z-=.02*math.sin(math.pi*T); c.segura('L',p,(0,-.05-.2*T,-1),(-1,0,0),(.2,1,.4)); q,x=c.punho('L'); prende(e,q,x)
    return pose,((3.5,2.7,1.9),(0,.06,.66),68)
def ponte(maq):
    c=Corpo(mascara(('gluteo',),('posterior',)),short=(.20,)); mats(); S=V((0,.56,.50)); I0=60
    if maq:
        almofada((0,.70,.42),(.52,.13,.34),couro,rot=(-12,0,0)); caixa((0,.775,.41),(.42,.03,.28),preto,.005,rot=(-12,0,0)); barra([(0,.79,.40),(0,.86,.05)]); barra([(0,-.80,.035),(0,1.10,.035)]); [(barra([(-.44,y,.035),(.44,y,.035)]),ponta(-.44,y),ponta(.44,y)) for y in (1.08,-.78)]; caixa((0,-.44,.05),(.60,.46,.03),ferro,.006,rot=(0,0,0)); caixa((0,-.44,.066),(.56,.42,.008),borr,.003); FZ=.07
        Q=V((0,.88,.36)); [barra([(s*.44,1.0,.05),(s*.44,Q.y,Q.z)],(.05,.05)) for s in (1,-1)]; [cil((s*.40,Q.y,Q.z),(s*.47,Q.y,Q.z),.04,preto,.006) for s in (1,-1)]; hs=[haste(.021),haste(.021)]; e=vazio(); cil((-.42,0,0),(.42,0,0),.0165,ferro,pai=e); cil((-.24,0,0),(.24,0,0),.056,couro,.018,pai=e); ds=[vazio(),vazio()]; [discos((0,0,0),(1,0,0),.14,2,pai=d) for d in ds]
    else:
        almofada((0,.665,S.z-.155),(.98,.30,.08),couro); caixa((0,.665,S.z-.205),(.88,.22,.02),preto,.005); [barra([(s*.36,.665,S.z-.21),(s*.36,.665,.05)],(.05,.05)) for s in (1,-1)]; [(barra([(s*.36,.50,.035),(s*.36,.84,.035)],(.05,.05)),ponta(s*.36,.51,.055,.035),ponta(s*.36,.83,.055,.035)) for s in (1,-1)]; e=vazio(); reta(e,comp=.86,disco=(.19,.16)); cil((-.17,0,0),(.17,0,0),.042,couro,.012,pai=e); FZ=0
    def pose(T):
        c.limpa(); I=I0+(91-I0)*T; H=S-V((0,sen(I),cos(I)))*.458; quadril(c,H,-I); pernas(c,(.14,-.40,ZT+FZ),(.12,-.3,1),abre=8); c.gira('neck01',(1,0,0),30-16*T); b=H+V((0,-cos(I),sen(I)))*(.155 if maq else .145)+V((0,sen(I),cos(I)))*.035; e.location=b
        if maq:
            for k,(L,s) in enumerate(LS): E=b+V((s*.42,0,0)); q=Q+V((s*.42,0,0)); w=(E-q).normalized(); hs[k](q,E+w*.12); prende(ds[k],E+w*.06+V((s*.02,0,0)),(s,0,0))
        for L,s in LS:
            d=V((0,-1,-.25)) if not maq else V((s*.05,-1,-.1)); c.segura(L,b+V((s*(.36 if not maq else .30),0,0)),d,palma(d),(s*1,.3,-.3))
    return pose,((-2.6,-3.6,.95),(0,.14,.42),64) if not maq else ((-2.8,-3.5,1.15),(0,.18,.42),62)
def hip_thrust(): return ponte(False)
def hip_maquina(): return ponte(True)

# ---------------- maquinas de perna ----------------
def abre_fecha(fora):
    c=Corpo(mascara(('medio','gluteo')) if fora else mascara(('adutor',)),short=(.36,) if fora else (.13,)); mats(); hz=.60; cadeira(hz,10,.66); f=torre(0,.70,1.70,'x',15,8); PX=.10; PY=.0; ms=[]; barra([(0,-.12,hz-.21),(0,-.46,hz-.21)],(.06,.06))
    for L,s in LS:
        m=vazio((s*PX,PY,0)); ms.append(m); o=s*(.088 if fora else -.088); a=lambda x,y,z:V((s*PX+x,PY+y,z)); cil(a(0,0,hz-.26),a(0,0,hz-.19),.038,preto,.005,pai=m); barra([a(0,0,hz-.235),a(0,-.42,hz-.235)],(.045,.045),pai=m); barra([a(0,-.40,hz-.235),a(o*1.35,-.40,hz-.235),a(o*1.35,-.40,hz+.01)],(.035,.035),.03,pai=m); almofada(a(o*1.0,-.37,hz+.005),(.05,.20,.15),couro,pai=m,r=.02)
        barra([a(0,-.42,hz-.24),a(0,-.47,.16)],(.04,.04),pai=m); caixa(a(0,-.53,.135),(.12,.25,.02),ferro,.005,pai=m); caixa(a(0,-.53,.147),(.11,.23,.008),borr,.003,pai=m)
        tubo([(s*.17,.02,hz-.17),(s*.27,.02,hz-.17),(s*.27,.0,hz-.0),(s*.27,-.12,hz+.02)],.0135,ferro,raio=.04); cil((s*.27,-.01,hz),(s*.27,-.125,hz+.021),.0185,borr,.006)
    a0,a1=(6,40) if fora else (40,6)
    def pose(T):
        c.limpa(); quadril(c,(0,0,hz),-10); a=a0+(a1-a0)*T
        for (L,s),m in zip(LS,ms):
            m.rotation_euler=(0,0,s*math.radians(a)); bpy.context.view_layer.update(); A=m.matrix_world@V((0,-.455,.151+ZT)); r=V((s*sen(a),-cos(a),0)); c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,A,r*1+V((0,0,.55))); c.pe(L,0,a); c.segura(L,(s*.27,-.065,hz+.012),(-s*.05,-.3,-1),(-s,0,0),(s*.6,1,0))
        f(.30*T)
    return pose,(((-3.7,-2.3,2.2),(0,.05,.80),64) if fora else ((-.9,-4.3,2.5),(0,.0,.80),64))
def abdutora(): return abre_fecha(True)
def adutora(): return abre_fecha(False)
def leg_horizontal():
    c=Corpo(mascara(('quadriceps',),('gluteo',)),short=(.36,)); mats(); H=V((0,.40,.56)); I=30; w=V((0,sen(I),cos(I))); nb=V((0,-cos(I),sen(I))); b=H-nb*.150; almofada(b+w*.36,(.36,.08,.74),couro,rot=(-I,0,0)); caixa(b+w*.36-nb*.05,(.26,.02,.64),preto,.005,rot=(-I,0,0)); almofada(H+V((0,-.08,-.130)),(.38,.34,.08),couro,rot=(-6,0,0)); AZ=.66
    barra([(0,-.98,.035),(0,1.02,.035)]); [(barra([(-.32,y,.035),(.32,y,.035)]),ponta(-.32,y),ponta(.32,y)) for y in (-.96,1.0)]; barra([H+V((0,-.04,-.18)),(0,H.y-.04,.05)]); q=b+w*.5-nb*.08; barra([q,(0,.96,.05)],(.05,.05)); f=torre(-.62,.62,1.55); barra([(-.62,.62,.035),(0,.62,.035)])
    barra([(0,.30,.30),(0,-.92,.30)],(.07,.07)); [barra([(0,y,.30),(0,y,.05)]) for y in (-.90,)]; m=vazio(); caixa((0,0,AZ+.05),(.50,.03,.44),ferro,.006,pai=m); caixa((0,.017,AZ+.05),(.47,.010,.41),borr,.003,pai=m); barra([(0,-.03,AZ+.05),(0,-.05,.34)],(.06,.05),pai=m); caixa((0,-.02,.30),(.13,.22,.11),preto,.008,pai=m)
    for s in (1,-1): tubo([(s*.14,H.y-.02,H.z-.18),(s*.29,H.y-.02,H.z-.18),(s*.29,H.y,H.z-.02),(s*.29,H.y-.13,H.z+.0)],.0135,ferro,raio=.04); cil((s*.29,H.y-.02,H.z-.017),(s*.29,H.y-.135,H.z+.001),.0185,borr,.006)
    def pose(T):
        c.limpa(); quadril(c,H,-I); D=.53+.315*T; y=H.y-D
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,(s*.14,y,AZ-.03),(s*.2,.1,1)); c.pe(L,-90,6); c.segura(L,(s*.29,H.y-.075,H.z-.008),(-s*.1,-.35,-1),(-s,0,-.05),(s*.5,1,.1))
        m.location=(0,y-ZT-.022,0); c.gira('neck01',(1,0,0),8); f(.30*T)
    return pose,((4.0,.7,1.75),(-.05,.05,.66),60)
def panturrilha_leg(): return _b.leg(True)
def pendulo():
    c=Corpo(mascara(('quadriceps',)),short=(.36,)); mats(); P=V((0,.98,1.36)); H0=V((0,.10,.955)); a0,a1=-25,3; X=.36; m=vazio(P); u=V((0,-sen(a0),cos(a0))); nb=V((0,-cos(a0),-sen(a0))); M=lambda k,n,x=0:H0+u*k+nb*n+V((x,0,0))
    for s in (1,-1): barra([(s*X,P.y,P.z),(s*X,.62,.05)]); barra([(s*X,P.y,P.z),(s*X,1.34,.05)]); barra([(s*X,-.52,.035),(s*X,1.38,.035)]); ponta(s*X,-.52); ponta(s*X,1.38); cil((s*(X-.05),P.y,P.z),(s*(X+.05),P.y,P.z),.05,preto,.006)
    barra([(-X,-.50,.035),(X,-.50,.035)]); barra([(-X,1.36,.035),(X,1.36,.035)]); PI=14; pc=V((0,-.10,.105)); caixa(pc,(.64,.52,.03),ferro,.006,rot=(-PI,0,0)); caixa(pc+V((0,.004,.0165)),(.60,.48,.010),borr,.003,rot=(-PI,0,0)); [barra([(s*.25,-.30,.05),(s*.25,-.30,.13)],(.05,.05)) for s in (1,-1)]
    almofada(M(.30,-.150),(.34,.085,.74),couro,rot=(a0,0,0),pai=m); caixa(M(.30,-.20),(.28,.02,.70),preto,.005,rot=(a0,0,0),pai=m)
    q=M(.42,-.23); [barra([q+V((s*.10,0,0)),V((s*.26,P.y-.02,P.z)),V((s*.26,P.y+.42,P.z+.10))],(.05,.05),pai=m) for s in (1,-1)]; cil((-.30,P.y,P.z),(.30,P.y,P.z),.025,cromo); cil((-.44,P.y+.38,P.z+.09),(.44,P.y+.38,P.z+.09),.022,cromo,pai=m); [discos((s*.29,P.y+.38,P.z+.09),(s,0,0),.16,2,pai=m) for s in (1,-1)]
    for s in (1,-1): almofada(M(.525,-.02,s*.150),(.105,.24,.075),couro,rot=(a0,0,0),pai=m,r=.03); barra([M(.575,-.20,s*.150),M(.575,.10,s*.150)],(.04,.04),pai=m); tubo([M(.575,.06,s*.15),M(.575,.06,s*.29),M(.41,.10,s*.29)],.0135,ferro,raio=.035,pai=m); cil(M(.52,.073,s*.29),M(.40,.102,s*.29),.0185,borr,.006,pai=m)
    tn=V((0,sen(PI),cos(PI))); tf=V((0,-cos(PI),sen(PI))); A=pc+tn*(.020+ZT)-tf*.075
    def pose(T):
        d=(a1-a0)*T; R=R3(d); m.rotation_euler=(math.radians(d),0,0); bpy.context.view_layer.update(); H=P+R@(H0-P); c.limpa(); quadril(c,H,a0+d); c.gira('neck01',(1,0,0),8)
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,A+V((s*.145,0,0)),(s*.22,-1,.4)); c.pe(L,-PI,8); c.gira('clavicle.'+L,(0,1,0),-s*2); p=P+R@(M(.46,.0875,s*.29)-P); c.segura(L,p,R@V((-s*.25,-.75,.6)),(-s,-.1,0),(s*.9,.1,-1))
    return pose,((3.2,-3.4,1.9),(0,.40,.84),58)
EXC={'stiff-barra':stiff_barra,'supino-inc-maquina':supino_inc_maquina,'triceps-unilateral':triceps_uni,'ab-wheel':ab_wheel,'abdominal-polia':abdominal_polia,'mergulho':mergulho,'hip-thrust':hip_thrust,'agacho-bulgaro':bulgaro,'triceps-coice':triceps_coice,'abdutora':abdutora,'gluteo-coice':gluteo_coice,
 'agacho-livre':agacho_livre,'agacho-goblet':goblet,'terra':terra,'supino-reto-barra':supino_barra,'flexao':flexao,'barra-fixa':barra_fixa,'remada-curvada':remada_curvada,'remada-unilateral':serrote,'pulldown':pulldown,'desenvolvimento-halteres':desenv_halteres,'elev-frontal':elev_frontal,
 'rosca-polia':rosca_polia,'triceps-banco':triceps_banco,'prancha':prancha,'abdominal-supra':supra,'elev-pernas':elev_pernas,'pendulo':pendulo,'belt-squat':belt,'leg-press-horizontal':leg_horizontal,'adutora':adutora,'flexora-pe':flexora_pe,'panturrilha-leg':panturrilha_leg,
 'gluteo-maquina':gluteo_maquina,'hip-thrust-maquina':hip_maquina,'remada-articulada':remada_articulada,'puxada-articulada':puxada_articulada,'remada-cavalinho':cavalinho,'pullover-maquina':pullover_maquina,'crossover':crossover,'supino-declinado-maquina':supino_dec_maquina,'mergulho-maquina':mergulho_maquina}
