"""Exercicios de terca, quarta e quinta (mesmo formato do ex3d.py)."""
import ex3d as _x
from ex3d import *
def mats():
    _x.mats()
    for k in ('ferro','preto','couro','cromo','borr','aco'): globals()[k]=getattr(_x,k)
sen=lambda g:math.sin(math.radians(g)); cos=lambda g:math.cos(math.radians(g))
def quadril(c,p,ang=0):
    """gira o corpo (positivo = tronco para a frente) e leva o quadril ate p"""
    if ang: c.gira('root',(1,0,0),ang)
    c.move(V(p)-(c.cab_('upperleg01.L')+c.cab_('upperleg01.R'))/2)
def medidas(c,L):
    S=c.cab_('upperarm01.'+L); B=c.cab_('lowerarm01.'+L); return S,(B-S).length,(c.cab_('wrist.'+L)-B).length
def braco(c,L,E,d,n,x=None,fecha=(58,78,45)):
    """cotovelo na direcao E, antebraco na direcao d, palma para n; x fixa o lado da mao"""
    S,l1,l2=medidas(c,L); E=S+V(E).normalized()*l1; d=V(d).normalized(); w=E+d*l2
    if x is not None: w.x=x
    c.segura(L,w+d*.088+V(n).normalized()*.034,d,n,E-(S+w)/2,fecha)
def meio(c): return (c.punho('L')[0]+c.punho('R')[0])/2
def reta(e,lado=.26,disco=(.125,.10),comp=.60,pega=None):
    cil((-comp,0,0),(comp,0,0),.0125,cromo,.003,pai=e); k=comp-.20
    for s in (1,-1): cil((s*k,0,0),(s*(k+.018),0,0),.024,cromo,pai=e); anilha(e,k+.042,s,disco[0],.03); anilha(e,k+.075,s,disco[1],.026); cil((s*(k+.092),0,0),(s*(k+.115),0,0),.022,ferro,pai=e)
def base(y0,y1,l=.28):
    barra([(0,y0,.035),(0,y1,.035)])
    for y in (y0+.02,y1-.02): barra([(-l,y,.035),(l,y,.035)]); [ponta(s*l,y) for s in (1,-1)]
def cadeira(hz,ang=5,alto=.62,y0=-.42,y1=.50,lar=.32):
    """assento e encosto; quadril em (0,0,hz)"""
    almofada((0,-.10,hz-.128),(.36,.40,.075),couro); caixa((0,-.10,hz-.172),(.26,.34,.02),preto,.005)
    u=V((0,sen(ang),cos(ang))); nb=V((0,-cos(ang),sen(ang))); b=V((0,0,hz))-nb*.152
    almofada(b+u*(alto/2-.02),(lar,.075,alto),couro,rot=(-ang,0,0)); caixa(b+u*(alto/2-.02)-nb*.047,(lar*.7,.02,alto*.8),preto,.005,rot=(-ang,0,0))
    base(y0,y1); barra([(0,-.10,hz-.18),(0,-.10,.05)]); barra([(0,-.12,hz-.21),(0,.22,hz-.21),b+u*(alto*.62)-nb*.08],(.05,.05))
def sentado(c,hz,ang=-5,pes=(.18,-.43,ZT),abre=6):
    quadril(c,(0,0,hz),ang); pernas(c,pes,(.15,-1,.4),abre=abre)
def banco45(I,hz):
    """banco inclinado I graus para tras, a partir da vertical"""
    u=V((0,sen(I),cos(I))); nb=V((0,-cos(I),sen(I))); b=V((0,0,hz))-nb*.118
    almofada(b+u*.40,(.27,.075,.80),couro,rot=(-I,0,0)); almofada((0,-.20,hz-.128),(.30,.34,.075),couro,rot=(-8,0,0)); caixa(b+u*.40-nb*.047,(.20,.02,.66),preto,.005,rot=(-I,0,0))
    barra([(0,-.32,hz-.20),(0,.06,hz-.175)],(.05,.05)); barra([b+u*.62-nb*.075,b+u*.05-nb*.075],(.05,.05)); f=b+u*.52-nb*.08; yb=f.y+.16
    barra([(0,-.46,.035),(0,yb+.02,.035)]); barra([(0,-.20,hz-.19),(0,-.20,.05)]); barra([f,(0,yb-.02,.05)],(.045,.045)); barra([(-.27,yb,.035),(.27,yb,.035)]); barra([(-.19,-.44,.035),(.19,-.44,.035)])
    for s in (1,-1): ponta(s*.27,yb); ponta(s*.19,-.44)
def dois(): 
    es=[vazio(),vazio()]; [halter(x) for x in es]; return es

# ---------------- terca ----------------
def stiff(barra_=False):
    c=Corpo(mascara(('posterior',),('gluteo',)),short=(.20,)); mats(); es=[] if barra_ else dois(); e=vazio(); barra_ and reta(e,comp=.86,disco=(.19,.16))
    def pose(T):
        c.limpa(); a=2+74*T; quadril(c,(0,.03+.19*T,.925-.035*T),a); pernas(c,(.115,.02,ZT),(.06,-1,0),abre=4); c.gira('neck01',(1,0,0),-14*T); c.gira('head',(1,0,0),-10*T)
        for L,s in LS if barra_ else (): S=c.cab_('upperarm01.'+L); p=V((s*.25,-.155*(1-T)-.135*T,S.z-.58)); d=p-S; d.x=0; c.segura(L,p,d,(0,1,0),(s*1,.5,0))
        if barra_: prende(e,meio(c),(1,0,0))
        for (L,s),e_ in zip(LS,es):
            S=c.cab_('upperarm01.'+L); p=V((s*.215,(-.21)*(1-T)-.17*T,S.z-.585)); d=(p-S); d.x=0
            c.segura(L,p,d,(0,1,0),(s*1,.5,0)); q,x=c.punho(L); prende(e_,q,x)
    return pose,((3.7,2.7,1.5),(0,-.02,.84),72)
def remada():
    c=Corpo(mascara(('dorsal',),('biceps',)),short=(.36,)); mats(); hz=.47; HY=.32; PY=-1.02
    almofada((0,.16,hz-.128),(.34,.78,.075),couro); caixa((0,.16,hz-.172),(.24,.70,.02),preto,.005); barra([(0,.52,hz-.20),(0,-.86,hz-.20)]); barra([(0,.42,hz-.2),(0,.42,.05)]); barra([(0,.46,.035),(0,-1.30,.035)]); barra([(-.27,.44,.035),(.27,.44,.035)]); [ponta(s*.27,.44) for s in (1,-1)]
    f=torre(0,-1.32,1.52,'x',14,8); r=22
    for s in (1,-1): caixa((s*.15,-.585,.36),(.15,.024,.30),ferro,.006,rot=(-r,0,0)); caixa((s*.15,-.570,.366),(.135,.012,.28),borr,.003,rot=(-r,0,0)); barra([(s*.05,-.70,hz-.20),(s*.15,-.625,.30)],(.04,.04))
    barra([(0,-.84,hz-.2),(0,-1.0,hz-.2),(0,PY-.03,.60)],(.05,.05)); cil((-.016,PY,.62),(.016,PY,.62),.05,preto,.006); cb=corda(); e=vazio()
    for s in (1,-1): tubo([(s*.062,0,-.065),(s*.062,0,.065),(0,-.13,.0),(s*.062,0,-.065)],.009,cromo,raio=.02,pai=e); cil((s*.062,0,-.058),(s*.062,0,.058),.0165,borr,.004,pai=e)
    def pose(T):
        c.limpa(); a=16-21*T; quadril(c,(0,HY,hz),a); c.gira('spine03',(1,0,0),5-8*T); c.gira('neck01',(1,0,0),-9+9*T)
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,(s*.15,-.485,.335),(s*.25,-.1,1)); c.pe(L,-(90-r),4)
        S=c.cab_('upperarm01.L'); p=lerp((0,S.y-.565,.80),(0,HY-.245,.69),T)
        for L,s in LS: c.gira('clavicle.'+L,(0,0,1),s*(-10+22*T)); c.segura(L,p+V((s*.062,0,0)),(-s*.12*(1-T),-1,.05-.25*T),(-s,0,0),(s*.35,.5,-1))
        g=(V((0,PY,.67))-p).normalized(); prende(e,p,(1,0,0),g.cross(V((-1,0,0)))); cb(p+g*.13,(0,PY,.67)); f(.36*T)
    return pose,((2.9,3.5,2.0),(0,-.38,.70),66)
def empurra(cima):
    """supino e desenvolvimento na maquina: alavancas que giram em torno de um eixo na largura"""
    c=Corpo(mascara(('deltfrente','deltlado'),('triceps',)) if cima else mascara(('peito',),('deltfrente','triceps')),short=(.36,)); mats(); hz=.56; cadeira(hz,5,.74 if cima else .66)
    f=torre(0,.66,1.62 if cima else 1.80,'x',15,8); m=vazio((0,.52,1.24) if cima else (0,-.20,1.74)); X=.52
    if cima:
        R=.62; h=lambda g:V((0,-R*cos(g),R*sen(g))); g0,g1=-11,31; P=V((0,.52,1.24)); m.location=(0,0,0); bpy.context.view_layer.update()
        barra([(-X,P.y,P.z),(X,P.y,P.z)],(.05,.05)); barra([(0,.60,P.z),(0,P.y,P.z)],(.05,.05))
        for s in (1,-1): cil((s*(X-.03),P.y,P.z),(s*(X+.035),P.y,P.z),.045,ferro,.005); tubo([(s*X,0,0),(s*X,-R,0),(s*.24,-R,0)],.019,ferro,pai=m,raio=.06); cil((s*.25,-R,0),(s*.41,-R,0),.0225,borr,.006,pai=m)
    else:
        R=.80; P=V((0,-.22,1.72)); g0,g1=0,0; m.location=(0,0,0); bpy.context.view_layer.update()
        barra([(0,.66,1.78),(0,P.y,1.78)]); barra([(-X,P.y,P.z),(X,P.y,P.z)],(.05,.05))
        for s in (1,-1): cil((s*(X-.03),P.y,P.z),(s*(X+.035),P.y,P.z),.045,ferro,.005); tubo([(s*X,0,0),(s*X,0,-R),(s*.21,0,-R)],.019,ferro,pai=m,raio=.07); cil((s*.23,0,-R),(s*.39,0,-R),.0225,borr,.006,pai=m)
        g0,g1=-2,-27
    m.location=P
    def pose(T):
        c.limpa(); sentado(c,hz); g=g0+(g1-g0)*T
        if cima: m.rotation_euler=(-math.radians(g),0,0); p=P+h(g)
        else: m.rotation_euler=(math.radians(g),0,0); p=P+V((0,R*sen(g),-R*cos(g)))
        bpy.context.view_layer.update()
        for L,s in LS:
            if cima: c.gira('clavicle.'+L,(0,1,0),-s*(4+12*T)); c.segura(L,p+V((s*.325,0,0)),(0,-.05,1),(0,-1,0),(s*1,-.25,-.8))
            else: c.gira('clavicle.'+L,(0,0,1),s*(8-14*T)); c.segura(L,p+V((s*.30,0,0)),(-s*.05,-1,.22),(0,-.22,-1),(s*1,.25,-.45))
        f(.32*T)
    return pose,(((-2.3,-4.1,2.0),(0,.08,.93),68) if cima else ((-3.0,-3.4,1.95),(0,.02,.90),66))
def desenvolvimento(): return empurra(True)
def supino_maquina(): return empurra(False)
def leg(pant=False):
    c=Corpo(mascara(('panturrilha',)) if pant else mascara(('quadriceps',),('gluteo',)),short=(.36,)); mats(); H=V((0,.42,.44)); u=V((0,-.7071,.7071)); t=V((0,.7071,.7071)); I=52; w=V((0,sen(I),cos(I))); nb=V((0,-cos(I),sen(I)))
    b=H-nb*.150; almofada(b+w*.36,(.36,.08,.80),couro,rot=(-I,0,0)); caixa(b+w*.36-nb*.05,(.26,.02,.70),preto,.005,rot=(-I,0,0)); almofada(H+V((0,-.09,-.135)),(.38,.32,.08),couro,rot=(-20,0,0))
    X=.36; at=lambda k,q,x=0:H+u*k-t*q+V((x,0,0))
    for s in (1,-1): barra([at(.16,.36,s*X),at(1.36,.36,s*X)]); cil(at(.24,.315,s*X),at(1.30,.315,s*X),.019,cromo); e1=at(1.30,.38,s*X); barra([e1,(s*X,e1.y,.05)]); barra([(s*X,e1.y-.10,.035),(s*X,1.12,.035)])
    e1=at(1.30,.38); barra([(-X,e1.y,.035),(X,e1.y,.035)]); barra([(-X,1.10,.035),(X,1.10,.035)]); barra([at(1.33,.36,-X),at(1.33,.36,X)]); p0=at(.17,.37); barra([(-X,p0.y,.035),(X,p0.y,.035)]); [barra([(s*X,p0.y,.05),at(.17,.37,s*X)],(.05,.05)) for s in (1,-1)]
    q=b+w*.60-nb*.08; barra([q,(0,1.08,.05)],(.05,.05)); barra([H+V((0,-.02,-.19)),(0,H.y-.02,.05)],(.05,.05)); barra([b+w*.62-nb*.085,b+w*.0-nb*.085],(.05,.05)); barra([(0,p0.y,.035),(0,1.10,.035)])
    m=vazio(); qp=-.05
    caixa(at(.105,-.05),(.62,.50,.03),ferro,.006,rot=(45,0,0),pai=m); caixa(at(.088,-.05),(.58,.46,.010),borr,.003,rot=(45,0,0),pai=m)
    for s in (1,-1):
        barra([at(.135,-.12,s*.24),at(.135,.24,s*.24),at(.135,.315,s*X)],(.05,.05),pai=m); cil(at(.07,.315,s*X),at(.20,.315,s*X),.036,preto,.006,pai=m); cil(at(.135,.315,s*X),at(.135,.315,s*.58),.024,cromo,pai=m)
        for k in range(2): x=.425+.045*k; cil(at(.135,.315,s*x),at(.135,.315,s*(x+.038)),.18,preto,.009,pai=m,n=72); cil(at(.135,.315,s*(x+.036)),at(.135,.315,s*(x+.042)),.14,borr,.003,pai=m,n=72); cil(at(.135,.315,s*(x+.03)),at(.135,.315,s*(x+.046)),.046,ferro,.004,pai=m)
        tubo([(s*.14,H.y-.02,H.z-.19),(s*.30,H.y-.02,H.z-.19),(s*.30,H.y+.0,H.z-.03),(s*.30,H.y-.13,H.z-.0)],.0135,ferro,raio=.04); cil((s*.30,H.y-.02,H.z-.025),(s*.30,H.y-.135,H.z+.001),.0185,borr,.006)
    def pose(T):
        c.limpa(); quadril(c,H,-I); D=.52+.325*T; m.location=u*D; q=.03; g=0
        if pant:   # so a ponta dos pes na borda de baixo; a plataforma acompanha a bola do pe
            g=-16+44*T; D=.80; q=.24; r=math.radians(-135+g); m.location=u*(D+(V((0,.105*-math.cos(r)+(ZT-.018)*math.sin(r),.105*-math.sin(r)-(ZT-.018)*math.cos(r))).dot(u))-(ZT-.018)-.0)
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,at(D,q,s*.15),(s*.25,.7,.7)); c.pe(L,-135+g,8,-max(g,0)*.9)
        c.gira('neck01',(1,0,0),12); c.gira('head',(1,0,0),10)
        for L,s in LS: c.segura(L,(s*.30,H.y-.075,H.z-.012),(-s*.1,-.35,-1),(-s,0,-.05),(s*.5,1,.1))
    return pose,((4.1,1.0,2.0),(0,.12,.70),60)
def bracos_giro(tras):
    """peck deck e crucifixo inverso: dois bracos que giram em torno de eixos verticais acima dos ombros"""
    c=Corpo(mascara(('deltpost',),('trapezio',)) if tras else mascara(('peito',)),short=(.36,)); mats(); hz=.56; zt=1.60
    if tras:
        almofada((0,-.08,hz-.128),(.34,.36,.075),couro); caixa((0,-.08,hz-.172),(.24,.30,.02),preto,.005); barra([(0,-.06,hz-.18),(0,-.06,.05)]); almofada((0,-.235,hz+.30),(.24,.075,.38),couro); barra([(0,-.28,hz+.28),(0,-.80,hz+.28)],(.05,.05)); barra([(0,-.06,hz-.2),(0,-.80,hz-.2)],(.05,.05)); base(-.98,.34); ty=-.86
    else: cadeira(hz,4,.66); ty=.60
    f=torre(0,ty,1.86,'x',15,8); barra([(0,ty,1.80),(0,-.02,1.80)],(.08,.06)); barra([(-.26,-.02,1.72),(.26,-.02,1.72)],(.07,.06)); caixa((0,-.02,1.76),(.10,.10,.09),ferro,.006); PX=.185; ms=[]; R=.57
    for L,s in LS:
        cil((s*PX,-.02,1.73),(s*PX,-.02,zt-.03),.034,preto,.005); m=vazio((s*PX,-.02,0)); ms.append(m)
        tubo([V((s*PX,-.02,zt)),V((s*PX,-.02-R,zt)),V((s*PX,-.02-R,hz+.36))],.021,ferro,raio=.07,pai=m); cil((s*PX,-.02-R,hz+.375),(s*PX,-.02-R,hz+.52),.0215,borr,.006,pai=m)
    a0,a1=(6,96) if tras else (82,-12)
    def pose(T):
        c.limpa(); a=a0+(a1-a0)*T
        if tras: quadril(c,(0,.0,hz),2); pernas(c,(.24,-.34,ZT),(.5,-1,.4),abre=14)
        else: sentado(c,hz)
        for (L,s),m in zip(LS,ms):
            m.rotation_euler=(0,0,s*math.radians(a)); bpy.context.view_layer.update(); r=V((s*sen(a),-cos(a),0)); n=V((-s*cos(a),-sen(a),0))
            c.gira('clavicle.'+L,(0,0,1),s*((-10+24*T) if tras else (8-20*T))); p=V((s*PX,-.02,hz+.447))+r*R; c.segura(L,p,r+n*.12,n,(s*.9,.9,-.35) if tras else (s*1,.55,-.35))
        f(.30*T)
    return pose,(((1.9,4.2,2.15),(0,-.22,.96),62) if tras else ((-1.6,-4.4,2.05),(0,.05,.96),64))
def crucifixo_inverso(): return bracos_giro(True)
def peck(): return bracos_giro(False)
def martelo():
    c=Corpo(mascara(('biceps',),('antebraco',)),short=(.40,)); mats(); es=dois()
    def pose(T):
        c.limpa(); c.move((0,0,-.012)); pernas(c,(.135,0,ZT),(.12,-1,0),abre=5); a=12+113*T
        for (L,s),e in zip(LS,es):
            c.gira('clavicle.'+L,(0,1,0),s*4); braco(c,L,(s*.20,-.05-.05*T,-1),(s*.06,-sen(a),-cos(a)),(-s,0,0),s*(.30+.0*T)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-2.3,-4.1,1.75),(0,-.05,.90),78)
def triceps_alto():
    c=Corpo(mascara(('triceps',)),short=(.36,)); mats(); hz=.56; cadeira(hz,4,.40); e=vazio(); r,h=.066,.03
    cil((0,0,-.085),(0,0,.085),.0145,cromo,pai=e)
    for s in (1,-1):
        for rr,z in ((r*.93,.080),(r,.080+h),(r*.93,.080+2*h)): cil((0,0,s*(z-h/2+.0015)),(0,0,s*(z+h/2-.0015)),rr,preto,.006,pai=e)
    def pose(T):
        c.limpa(); sentado(c,hz,-3)
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),-s*20)
        S=c.cab_('upperarm01.L'); p=lerp((0,S.y+.255,S.z+.13),(0,S.y+.165,S.z+.52),T); p.z+=.03*math.sin(math.pi*T); p.y+=.05*math.sin(math.pi*T)
        for L,s in LS: c.segura(L,p+V((s*.045,-.01,-.012)),(-s*.55,.85,.10),(0,-.05,1),(s*.55,-1,.55),(18,20,14))
        e.location=p+V((0,.01,-.040))
    return pose,((-3.0,-3.3,1.85),(0,.03,.88),68)
def abdominal():
    c=Corpo(mascara(('abdomen',)),short=(.40,)); mats(); hz=.56; cadeira(hz,2,.42,-.58,.50); f=torre(0,.62,1.55,'x',14,8); m=vazio(); P=V((0,.0,hz+.13)); m.location=P; bpy.context.view_layer.update(); zt=hz+.40; X=.36
    barra([(-X,.56,P.z),(X,.56,P.z)],(.05,.05))
    for s in (1,-1): barra([(s*X,.56,P.z),(s*X,0,P.z)],(.05,.05)); cil((s*(X-.035),0,P.z),(s*(X+.03),0,P.z),.045,ferro,.005); tubo([(s*(X-.05),0,P.z),(s*(X-.05),-.19,zt),(s*.10,-.19,zt)],.019,ferro,raio=.06,pai=m); tubo([(s*.24,-.19,zt),(s*.24,-.27,zt+.02),(s*.24,-.27,zt+.13)],.0135,ferro,raio=.03,pai=m); cil((s*.24,-.27,zt+.03),(s*.24,-.27,zt+.135),.0185,borr,.006,pai=m)
    cil((-.22,-.19,zt),(.22,-.19,zt),.050,couro,.016,pai=m); barra([(0,-.5,.05),(0,-.52,.20)],(.04,.04)); cil((-.26,-.50,.215),(.26,-.50,.215),.040,couro,.014)
    def pose(T):
        c.limpa(); sentado(c,hz,-3,(.14,-.40,ZT),3); a=44*T
        for b,k in (('spine05',.22),('spine04',.28),('spine03',.26),('spine02',.16),('spine01',.08)): c.gira(b,(1,0,0),a*k)
        c.gira('neck01',(1,0,0),10*T); m.rotation_euler=(math.radians(a*.92),0,0); bpy.context.view_layer.update(); M=m.matrix_world
        ax=(M.to_3x3()@V((0,0,1))).normalized(); fr=(M.to_3x3()@V((0,-1,0))).normalized()
        for L,s in LS: c.segura(L,M@V((s*.24,-.27,zt+.08-P.z)),fr*.8+ax*.15,(-s,0,0),(s*.7,.4,-1))
        f(.28*T)
    return pose,((-3.1,-3.3,1.75),(0,.03,.82),66)

# ---------------- quarta ----------------
def smith(livre=False):
    c=Corpo(mascara(('quadriceps',)),short=(.36,)); mats(); BY=.10; X=.60; e=vazio()
    for s in (() if livre else (1,-1)): barra([(s*X,BY+.06,.05),(s*X,BY+.06,2.02)]); cil((s*X,BY,.10),(s*X,BY,1.98),.017,cromo); barra([(s*X,-.42,.035),(s*X,.62,.035)]); ponta(s*X,-.42); ponta(s*X,.62); barra([(s*X,BY+.09,1.45),(s*X,.60,.05)],(.045,.045)); caixa((s*X,BY+.01,.09),(.08,.10,.05),ferro,.005); caixa((s*X,BY+.01,1.985),(.08,.10,.04),ferro,.005)
    if not livre: barra([(-X,BY+.06,2.02),(X,BY+.06,2.02)]); barra([(-X,.60,.035),(X,.60,.035)])
    cil((-.92,0,0),(.92,0,0),.0145,cromo,.003,pai=e)
    for s in (1,-1):
        if not livre: cil((s*(X-.045),0,0),(s*(X+.045),0,0),.034,preto,.006,pai=e)
        cil((s*.655,0,0),(s*.69,0,0),.024,ferro,pai=e); anilha(e,.71,s,.19,.034); anilha(e,.748,s,.16,.03)
    def pose(T):
        c.limpa(); a=5+27*T; hy=BY-(.088*cos(a)-.492*sen(a)); quadril(c,(0,hy,.915-.405*T),a); pernas(c,(.165,-.10+.0*T,ZT),(.28,-1,0),abre=12); c.gira('neck01',(1,0,0),-a*.45); c.gira('head',(1,0,0),-a*.3)
        S=(c.cab_('upperarm01.L')+c.cab_('upperarm01.R'))/2; R=Matrix.Rotation(math.radians(a),3,'X'); b=S+R@V((0,.118,.030)); b.y=BY; e.location=b
        for L,s in LS: c.gira('clavicle.'+L,(0,0,1),s*8); c.segura(L,b+V((s*.40,0,0)),(s*.05,.12,1),(0,-1,0),(s*.35,.55,-1))
    return pose,((2.1,-4.3,1.75),(0,.06,.98),58)
def puxada_neutra():
    return _x.puxada(True)
def flexora_sentada():
    c=Corpo(mascara(('posterior',),('panturrilha',)),short=(.20,)); mats(); hz=.68; JY=-.43; JZ=hz-.005; top=hz-.09
    almofada((0,-.02,top-.035),(.40,.34,.075),couro); caixa((0,-.02,top-.083),(.28,.28,.022),preto,.005); almofada((0,.185,top+.31),(.36,.085,.62),couro,rot=(-14,0,0)); caixa((0,.245,top+.31),(.24,.02,.50),preto,.005,rot=(-14,0,0))
    barra([(0,-.14,top-.105),(0,.16,top-.105),(0,.295,top+.30)]); barra([(0,.02,top-.12),(0,.06,.05)]); barra([(0,-.50,.035),(0,.60,.035)]); barra([(-.62,.48,.035),(.32,.48,.035)]); barra([(-.30,-.42,.035),(.30,-.42,.035)]); [ponta(s*.30,-.42) for s in (1,-1)]; ponta(.32,.48)
    tubo([(0,-.10,top-.105),(-.27,-.10,top-.105),(-.27,JY,JZ)],.024,ferro,raio=.06); cil((-.245,JY,JZ),(-.30,JY,JZ),.042,ferro,.005)
    tubo([(-.27,-.18,top-.06),(-.27,-.27,JZ+.125),(-.18,-.27,JZ+.125)],.018,ferro,raio=.04); cil((-.20,-.27,JZ+.125),(.20,-.27,JZ+.125),.045,couro,.015)
    ei=vazio((0,JY,JZ)); RL=.385; tubo([(-.33,JY,JZ),(-.33,JY+.085,JZ-RL),(-.18,JY+.085,JZ-RL)],.021,ferro,raio=.08,pai=ei); cil((-.302,JY,JZ),(-.355,JY,JZ),.05,ferro,.006,pai=ei); cil((-.28,JY+.085,JZ-RL),(.20,JY+.085,JZ-RL),.012,cromo,pai=ei); cil((-.20,JY+.085,JZ-RL),(.20,JY+.085,JZ-RL),.047,couro,.016,pai=ei)
    for s in (1,-1): tubo([(s*.14,.04,top-.09),(s*.27,.04,top-.09),(s*.27,.02,top+.075),(s*.27,-.11,top+.105)],.0135,ferro,raio=.045); cil((s*.27,.01,top+.078),(s*.27,-.115,top+.106),.0185,borr,.006)
    f=torre(-.64,.26,1.50)
    def pose(T):
        a=78-96*T; c.limpa(); c.gira('root',(1,0,0),-13)
        for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,(s*.03,-1,0)); c.mira('lowerleg01.'+L,'foot.'+L,(0,-sen(a),-cos(a))); c.gira('foot.'+L,(1,0,0),-14)
        h=(c.cab_('lowerleg01.L')+c.cab_('lowerleg01.R'))/2; c.move(V((0,JY,JZ))-h); c.gira('neck01',(1,0,0),7); c.gira('head',(1,0,0),6)
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),s*4); c.segura(L,(s*.27,-.055,top+.093),(-s*.1,-.22,-1),(-s,0,-.05),(s*.45,1,.05))
        ei.rotation_euler=(-math.radians(a),0,0); f(.30*T)
    return pose,((4.0,-1.5,1.05),(-.05,-.17,.72),70)
def lateral_maquina():
    c=Corpo(mascara(('deltlado',)),short=(.36,)); mats(); hz=.56; cadeira(hz,4,.58); f=torre(0,.66,1.62,'x',15,8); ms=[]; PZ=hz+.465; PX=.205; r=.265
    barra([(-PX-.04,.40,PZ),(PX+.04,.40,PZ)],(.06,.06)); barra([(0,.60,PZ),(0,.40,PZ)],(.06,.06))
    for L,s in LS:
        cil((s*PX,.30,PZ),(s*PX,.44,PZ),.042,preto,.005); m=vazio((s*PX,0,PZ)); ms.append(m); x=s*PX
        tubo([(x,.29,PZ),(x+s*.115,.29,PZ-.06),(x+s*.115,.29,PZ-r),(x+s*.115,-.30,PZ-r)],.018,ferro,raio=.05,pai=m); cil((x+s*.085,-.02,PZ-r),(x+s*.085,-.22,PZ-r),.042,couro,.014,pai=m); tubo([(x+s*.115,-.29,PZ-r),(x+s*.115,-.371,PZ-r-.085),(x-s*.034,-.371,PZ-r-.085),(x-s*.034,-.371,PZ-r+.05)],.0135,ferro,raio=.03,pai=m); cil((x-s*.034,-.371,PZ-r-.05),(x-s*.034,-.371,PZ-r+.062),.0185,borr,.006,pai=m)
    def pose(T):
        c.limpa(); sentado(c,hz); a=8+74*T
        for (L,s),m in zip(LS,ms):
            m.rotation_euler=(0,-s*math.radians(a),0); bpy.context.view_layer.update(); c.gira('clavicle.'+L,(0,1,0),s*(4-12*T)); S,l1,l2=medidas(c,L); rd=V((s*sen(a),0,-cos(a))); fo=V((s*cos(a),0,sen(a)))
            E=V((s*PX,-.02,PZ))+rd*(r-.012); w=E+V((0,-1,0))*l2; c.segura(L,w+V((0,-.088,0))-fo*.034,(0,-1,0),-fo,E-(S+w)/2)
        f(.30*T)
    return pose,((-1.5,-4.5,2.0),(0,.05,.90),66)
def panturrilha_sentada():
    c=Corpo(mascara(('panturrilha',)),short=(.36,)); mats(); hz=.62; BZ=.13; BY=-.44
    almofada((0,.02,hz-.128),(.32,.36,.075),couro); caixa((0,.02,hz-.172),(.22,.30,.02),preto,.005); barra([(0,.06,hz-.18),(0,.06,.05)]); barra([(0,-1.0,.035),(0,.22,.035)]); barra([(-.24,.20,.035),(.24,.20,.035)]); [ponta(s*.24,.20) for s in (1,-1)]; barra([(-.24,-.98,.035),(.24,-.98,.035)]); [ponta(s*.24,-.98) for s in (1,-1)]
    caixa((0,BY-.075,BZ/2+.02),(.46,.17,BZ-.04),ferro,.01); caixa((0,BY-.075,BZ+.002),(.44,.15,.010),borr,.004)
    PV=V((0,-.94,.50)); [barra([(s*.05,-.94,.05),(s*.05,-.94,.52)],(.035,.05)) for s in (1,-1)]; m=vazio(PV); cil((-.09,PV.y,PV.z),(.09,PV.y,PV.z),.026,cromo)
    KZ=.677; barra([PV,(0,-.60,.80),(0,-.32,KZ+.075)],(.05,.05),pai=m); barra([(-.17,-.32,KZ+.068),(.17,-.32,KZ+.068)],(.04,.04),pai=m); tubo([(0,-.60,.80),(0,-.54,.98)],.016,ferro,pai=m); cil((-.15,-.54,.98),(.15,-.54,.98),.016,borr,.005,pai=m)
    for s in (1,-1): almofada((s*.115,-.335,KZ+.018),(.15,.17,.07),couro,pai=m,r=.03)
    cil((-.20,-.78,.70),(.20,-.78,.70),.022,cromo,pai=m); barra([(0,-.78,.68),(0,-.78,.62)],(.05,.05),pai=m)
    for s in (1,-1): [cil((s*(.085+.04*k),-.78,.70),(s*(.119+.04*k),-.78,.70),.13,preto,.009,pai=m,n=72) for k in range(2)]; cil((s*.158,-.78,.70),(s*.166,-.78,.70),.036,ferro,.004,pai=m)
    def pose(T):
        g=-15+45*T; r=math.radians(g); ty,tz=.105,ZT-.018; A=V((0,BY-.045+ty*math.cos(r)-tz*math.sin(r),BZ+.018+ty*math.sin(r)+tz*math.cos(r)))
        c.limpa(); quadril(c,(0,.06,hz),4); pernas(c,(.115,A.y,A.z),(.05,-1,.5),sobe=g,abre=3,dedos=-max(g,0)*.9); k=c.cab_('lowerleg01.L').z
        m.rotation_euler=(math.atan2(k-.619,.60),0,0); bpy.context.view_layer.update(); M=m.matrix_world
        for L,s in LS: c.segura(L,M@(V((s*.105,-.54,.98))-PV),(0,-1,.05),(0,-.05,-1),(s*.6,.3,-1))
    return pose,((3.5,2.5,1.45),(0,-.38,.66),70)
def scott():
    c=Corpo(mascara(('biceps',),('antebraco',)),short=(.36,)); mats(); hz=.58; HY=.10; U=V((0,-.77,-.64)); N=V((0,-.64,.77)); ang=math.degrees(math.atan2(.64,.77))
    almofada((0,HY+.0,hz-.128),(.32,.32,.075),couro); caixa((0,HY,hz-.172),(.22,.26,.02),preto,.005); barra([(0,HY,hz-.18),(0,HY,.05)]); base(-.62,.38,.26); e=vazio(); reta(e,.2,(.115,.09),.52)
    c.limpa(); quadril(c,(0,HY,hz),13); S0=(c.cab_('upperarm01.L')+c.cab_('upperarm01.R'))/2+V((0,-.035,.01)); pc=S0+U*.255-N*.095; almofada(pc,(.56,.36,.08),couro,rot=(ang,0,0)); caixa(pc-N*.05,(.44,.30,.02),preto,.005,rot=(ang,0,0)); q=pc-N*.06; barra([q,(0,q.y+.0,.30),(0,-.36,.05)],(.055,.055),.05); caixa(q-N*.01,(.20,.16,.02),ferro,.004,rot=(ang,0,0))
    def pose(T):
        c.limpa(); quadril(c,(0,HY,hz),13); pernas(c,(.25,-.24,ZT),(.6,-1,.4),abre=16); c.gira('neck01',(1,0,0),6); b=14+108*T
        for L,s in LS: c.gira('clavicle.'+L,(0,0,1),-s*12); braco(c,L,U+V((-s*.05,0,0)),U*cos(b)+N*sen(b),N*cos(b)-U*sen(b),s*.185)
        prende(e,meio(c),(1,0,0))
    return pose,((-2.9,-3.5,1.95),(0,-.10,.80),68)
def testa():
    c=Corpo(mascara(('triceps',)),short=(.36,)); mats(); hz=.56; banco_reto(hz); e=vazio(); reta(e,.2,(.115,.09),.52)
    def pose(T):
        deitado(c,hz); a=112-104*T
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),s*2); braco(c,L,(s*.06,.17,1),(0,sen(a),cos(a)),(0,-cos(a),sen(a)),s*.19)
        prende(e,meio(c),(1,0,0))
    return pose,((3.3,-3.2,1.9),(0,.22,.62),66)

# ---------------- quinta ----------------
def banco_reto(hz):
    almofada((0,.36,hz-.156),(.28,1.14,.08),couro); caixa((0,.36,hz-.203),(.20,1.0,.02),preto,.005); barra([(0,-.14,hz-.235),(0,.86,hz-.235)],(.05,.05))
    for y in (-.08,.80): barra([(0,y,hz-.24),(0,y,.05)]); barra([(-.24,y,.035),(.24,y,.035)]); [ponta(s*.24,y) for s in (1,-1)]
    barra([(0,-.08,.035),(0,.80,.035)])
def deitado(c,hz):
    c.limpa(); quadril(c,(0,0,hz),-90); pernas(c,(.25,-.36,ZT),(.3,-1,1),abre=12); c.gira('neck01',(1,0,0),6)
def supino_reto():
    c=Corpo(mascara(('peito',),('deltfrente','triceps')),short=(.36,)); mats(); hz=.54; banco_reto(hz); es=dois()
    def pose(T):
        deitado(c,hz)
        for (L,s),e in zip(LS,es):
            c.gira('clavicle.'+L,(0,1,0),s*3); S=c.cab_('upperarm01.'+L); p=lerp(S+V((s*.215,-.115,.185)),S+V((s*.03,-.06,.575)),T); p.x+=s*.05*math.sin(math.pi*T); c.segura(L,p,(s*.05*(1-T),-.04,1),(0,-1,0),(s*1,-.35,-1)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-2.5,-3.0,3.2),(0,.20,.60),70)
def hiper():
    c=Corpo(mascara(('posterior',),('lombar','gluteo')),short=(.20,)); mats(); H=V((0,-.10,.90)); d=V((0,.7071,-.7071)); fr=V((0,-.7071,-.7071)); A=H+d*.868
    for s in (1,-1): almofada(H+d*.15+fr*.155+V((s*.095,0,0)),(.16,.08,.26),couro,rot=(45,0,0))
    p=H+d*.18+fr*.215; barra([H+d*.05+fr*.215,A+d*.02+fr*.17]); caixa(H+d*.15+fr*.205,(.32,.02,.20),preto,.005,rot=(45,0,0))
    pl=A+d*(ZT+.016)+fr*.06; caixa(pl,(.44,.30,.025),ferro,.006,rot=(45,0,0)); caixa(pl-d*.014,(.42,.28,.008),borr,.003,rot=(45,0,0)); 
    r=A-d*.075-fr*.085; cil((-.19,r.y,r.z),(.19,r.y,r.z),.042,couro,.014); [barra([(s*.20,r.y,r.z),A+fr*.165+V((s*.20,0,0))],(.035,.035)) for s in (1,-1)]; barra([A+fr*.165+V((-.20,0,0)),A+fr*.165+V((.20,0,0))],(.04,.04))
    barra([p,(0,p.y,.05)]); barra([(0,-.62,.035),(0,.84,.035)]); barra([(-.28,-.60,.035),(.28,-.60,.035)]); barra([(-.28,.82,.035),(.28,.82,.035)]); [(ponta(s*.28,-.60),ponta(s*.28,.82)) for s in (1,-1)]; q=A+fr*.17; barra([q,(0,.70,.05)],(.05,.05))
    def pose(T):
        th=122-77*T; c.limpa(); quadril(c,H,th); R=Matrix.Rotation(math.radians(th),3,'X'); q0=(V(c.H['upperleg01.L'])+V(c.H['upperleg01.R']))/2
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,A+V((s*.10,0,0)),fr); c.pe(L,45,4)
        for L,s in LS: k=0 if s>0 else .045; c.segura(L,R@(V((-s*.085,-.165-k,1.30))-q0)+H,R@V((-s,-.05,.42)),R@V((0,1,0)),R@V((s*.75,-.45,-1)),(10,12,10))
    return pose,((3.8,2.2,1.75),(0,.0,.72),66)
def remada_apoiada():
    c=Corpo(mascara(('dorsal',),('biceps',)),short=(.36,)); mats(); H=V((0,.24,.80)); I=54; u=V((0,-sen(I),cos(I))); fr=V((0,-cos(I),-sen(I)))
    b=H+fr*.165; almofada(b+u*.27,(.27,.08,.60),couro,rot=(I,0,0)); caixa(b+u*.27+fr*.05,(.20,.02,.50),preto,.005,rot=(I,0,0)); k=b+u*.25+fr*.085; barra([b+u*.48+fr*.08,b+u*.02+fr*.08],(.05,.05)); barra([k,(0,k.y+.0,.05)]); barra([b+u*.06+fr*.08,(0,.12,.05)],(.05,.05)); base(-1.0,.26,.30)
    P=V((0,-.80,1.13)); R=.935; X=.38; m=vazio(); barra([(0,P.y-.06,.05),(0,P.y-.06,P.z+.03)],(.07,.07)); barra([(-X,P.y,P.z),(X,P.y,P.z)],(.05,.05))
    for s in (1,-1):
        cil((s*(X-.035),P.y,P.z),(s*(X+.035),P.y,P.z),.044,ferro,.005); tubo([(s*X,0,0),(s*X,R,0),(s*.17,R,0)],.019,ferro,raio=.05,pai=m); cil((s*.19,R,0),(s*.345,R,0),.0215,borr,.006,pai=m); cil((s*X,.42,0),(s*(X+.15),.42,0),.022,cromo,pai=m)
        for q in range(2): x=X+.045+.042*q; cil((s*x,.42,0),(s*(x+.036),.42,0),.15,preto,.009,pai=m,n=72); cil((s*(x+.034),.42,0),(s*(x+.039),.42,0),.115,borr,.003,pai=m,n=72); cil((s*(x+.03),.42,0),(s*(x+.042),.42,0),.04,ferro,.004,pai=m)
    m.location=P
    def pose(T):
        c.limpa(); quadril(c,H,I); pernas(c,(.15,.80,.145),(.1,-1,-.2),sobe=32,abre=4,dedos=-29); c.gira('neck01',(1,0,0),-14); c.gira('head',(1,0,0),-8)
        g=math.radians(-46+27*T); m.rotation_euler=(g,0,0); bpy.context.view_layer.update(); p=P+V((0,math.cos(g),math.sin(g)))*R
        for L,s in LS: c.gira('clavicle.'+L,(0,0,1),s*(-6+14*T)); c.segura(L,p+V((s*.268,0,0)),(0,-.08-.25*T,-1),(0,1,0),(s*.7,1,.35))
    return pose,((2.7,3.7,2.2),(0,.12,.68),66)
def afundo():
    c=Corpo(mascara(('quadriceps',),('gluteo',)),short=(.36,)); mats(); es=dois()
    def pose(T):
        c.limpa(); quadril(c,(0,.02,.845-.345*T),3+3*T)
        c.ik('upperleg01.R','lowerleg01.R','foot.R',(-.10,-.36,ZT),(-.08,-1,.2)); c.pe('R',0,4); g=32+22*T; r=math.radians(g); by=.34; A=(.10,by+.105*math.cos(r)-(ZT-.018)*math.sin(r),.018+.105*math.sin(r)+(ZT-.018)*math.cos(r))
        c.ik('upperleg01.L','lowerleg01.L','foot.L',A,(.05,-1,-.5)); c.pe('L',g,2,-g*.92)
        for (L,s),e in zip(LS,es): S=c.cab_('upperarm01.'+L); c.segura(L,S+V((s*.105,-.01,-.59)),(0,-.04,-1),(-s,0,0),(s*.3,1,0)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-3.5,-2.9,1.55),(0,0,.80),74)
def lateral_livre():
    c=Corpo(mascara(('deltlado',)),short=(.40,)); mats(); es=dois()
    def pose(T):
        c.limpa(); c.move((0,0,-.010)); pernas(c,(.13,0,ZT),(.12,-1,0),abre=6); a=9+76*T
        for (L,s),e in zip(LS,es):
            c.gira('clavicle.'+L,(0,1,0),s*(5-13*T)); S=c.cab_('upperarm01.'+L); d=V((s*sen(a),-.20,-cos(a))).normalized(); n=V((-s*cos(a),0,-sen(a))); c.segura(L,S+d*.585+n*.034,d,n,(s*.4,1,.35)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-1.5,-4.5,1.8),(0,-.03,.90),68)
def rosca_inclinada():
    c=Corpo(mascara(('biceps',),('antebraco',)),short=(.36,)); mats(); I=38; hz=.54; banco45(I,hz); es=dois()
    def pose(T):
        c.limpa(); quadril(c,(0,-.03,hz),-I); pernas(c,(.24,-.45,ZT),(.35,-1,.6),abre=14); c.gira('neck01',(1,0,0),6); a=8+122*T
        for (L,s),e in zip(LS,es): c.gira('clavicle.'+L,(0,1,0),s*4); braco(c,L,(s*.24,.02-.04*T,-1),(0,-sen(a),-cos(a)),(0,-cos(a),sen(a)),s*(.355+.075*math.sin(math.pi*T))); q,x=c.punho(L); prende(e,q,x)
    return pose,((-3.1,-3.3,1.8),(0,.10,.66),74)
def ponta_corda(e=None):
    """corda de duas pontas: devolve f(J, maoE, maoD, eixoE, eixoD)"""
    cs=[corda(.0135,borr) for _ in range(2)]; fs=[vazio(),vazio()]; j=vazio(); cil((0,0,-.012),(0,0,.03),.017,cromo,.004,pai=j)
    for v in fs: cil((-.075,0,0),(.075,0,0),.0145,borr,.004,pai=v); cil((-.090,0,0),(-.066,0,0),.025,preto,.008,pai=v)
    def f(J,P,A,alvo):
        for k in range(2): x=V(A[k]).normalized(); x=x if x.dot(J-P[k])>0 else -x; prende(fs[k],P[k],x); cs[k](P[k]+x*.07,J)
        j.location=J; j.rotation_euler=(V(alvo)-J).to_track_quat('Z','Y').to_euler()
    return f
def face():
    c=Corpo(mascara(('deltpost',),('trapezio',)),short=(.40,)); mats(); TY=-1.12; PY=TY+.10; PZ=1.52; f=torre(-.07,TY-.02,2.0,'y',15,8); caixa((.055,TY,1.0),(.05,.05,1.94),ferro,.008); caixa((.055,TY+.045,PZ),(.06,.07,.12),preto,.006); cil((.040,PY,PZ),(.070,PY,PZ),.042,preto,.006); [barra([(-.07,TY-.02+s*.17,.035),(s*.30-.02,TY-.02+s*.22,.035)]) for s in (1,-1)]; cb=corda(); k=ponta_corda(); X=.055
    def pose(T):
        c.limpa(); quadril(c,(0,.22,.915),-4-2*T); pernas(c,(.14,.10,ZT),(.12,-1,0),abre=8); y=lerp((0,-.375,0),(0,.075,0),T).y; P=[];A=[]
        for L,s in LS:
            c.gira('clavicle.'+L,(0,0,1),s*(-10+24*T)); p=V((s*(.06+.17*T),y,1.44+.10*T)); d=V((-s*.10-s*.10*T,-1+.35*T,.05+.75*T)); n=V((-s,-.25*T,-.1)); c.segura(L,p,d,n,(s*1,.25,-.55+.75*T)); q,x=c.punho(L); P.append(q);A.append(x)
        h=math.sqrt(.30**2-P[0].x**2); J=V((0,(P[0].y+P[1].y)/2-h,(P[0].z+P[1].z)/2+.02)); A=[J-q for q in P]; k(J,P,A,(X,PY,PZ)); cb(J,(X,PY,PZ)); f(.34*T)
    return pose,((2.9,3.7,2.0),(0,-.40,1.0),64)
def triceps_corda():
    c=Corpo(mascara(('triceps',)),short=(.40,)); mats(); PY=-.30; f=torre(0,-.80,2.08,'x',16,8)
    barra([(0,-.80,2.06),(0,-.80,2.14),(0,PY-.06,2.14)],(.06,.06),.05); cil((-.02,PY-.055,2.07),(.02,PY-.055,2.07),.055,preto,.006); caixa((0,PY-.055,2.105),(.06,.03,.08),ferro,.004); [barra([(0,-.80,.035),(s*.34,-.62,.035)]) for s in (1,-1)]; cb=corda(); k=ponta_corda()
    def pose(T):
        c.limpa(); c.move((0,.06,-.022)); pernas(c,(.13,.05,ZT),(.12,-1,0),abre=5); c.gira('spine05',(1,0,0),9); c.gira('spine03',(1,0,0),4); c.gira('neck01',(1,0,0),-3); a=112-94*T; P=[]
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),s*6); braco(c,L,(s*.12,-.20,-1),(0,-sen(a),-cos(a)),(-s,0,0),s*(.075+.14*T*T)); P.append(c.punho(L)[0])
        J=V((0,(P[0].y+P[1].y)/2,P[0].z+math.sqrt(.30**2-P[0].x**2))); k(J,P,[J-q for q in P],(0,PY,2.07)); cb(J,(0,PY,2.07)); f(.42*T)
    return pose,((3.7,2.0,1.75),(0,-.26,1.05),66)
EXB={'stiff-halteres':stiff,'remada-baixa':remada,'supino-maquina':supino_maquina,'leg-press':leg,'desenvolvimento-maquina':desenvolvimento,'crucifixo-inverso':crucifixo_inverso,'rosca-martelo':martelo,'triceps-testa-alta':triceps_alto,'abdominal-maquina':abdominal,
 'agacho-smith':smith,'peck-deck':peck,'puxada-neutra':puxada_neutra,'flexora-sentada':flexora_sentada,'elev-lateral-maquina':lateral_maquina,'panturrilha-sentada':panturrilha_sentada,'rosca-scott':scott,'triceps-testa':testa,
 'hiperextensao':hiper,'remada-apoiada':remada_apoiada,'supino-reto-halteres':supino_reto,'afundo':afundo,'elev-lateral':lateral_livre,'rosca-inclinada':rosca_inclinada,'face-pull':face,'triceps-corda':triceps_corda}
