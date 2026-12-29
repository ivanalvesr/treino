"""Um exercicio por funcao: monta corpo e aparelho e devolve pose(T de 0 a 1) e a camera (de onde, para onde, lente).
Prova: blender -b --factory-startup -P ex3d.py -- rosca-direta 0,1 560 14          (saida em out/)
Quadros: blender -b --factory-startup -P ex3d.py -- rosca-direta quadros 520 32   (saida em quadros/)"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from corpo import *
from musculos import mascara
V=Vector; LS=(('L',1),('R',-1))
def mats():
    global ferro,preto,couro,cromo,borr,aco
    aco=mat('cabo',(.33,.33,.34),.45,.4)   # claro o bastante para o fundo escuro, escuro o bastante para o claro
    ferro=mat('ferro',(.105,.107,.112),.42,.5); preto=mat('preto',(.022,.022,.024),.45,.5); couro=mat('couro',(.027,.027,.030),.55,.45); cromo=mat('cromo',(.55,.55,.56),.22,.5,.85); borr=mat('borracha',(.018,.018,.019),.7,.3)
def vazio(p=(0,0,0),rot=None):
    e=bpy.data.objects.new('e',None); bpy.context.collection.objects.link(e); e.location=p
    if rot: e.rotation_euler=[math.radians(a) for a in rot]
    bpy.context.view_layer.update(); return e
def prende(e,p,x,z=(0,0,1)):
    """poe o vazio em p com o eixo X na direcao x"""
    x=V(x).normalized(); z=V(z); z=(z-x*z.dot(x)).normalized(); e.matrix_world=Matrix.Translation(p)@Matrix((x,z.cross(x),z)).transposed().to_4x4(); bpy.context.view_layer.update()
def corda(r=.0055,m=None):
    o=cil((0,0,0),(0,0,1),r,m or aco,.0004)
    def f(a,b):
        a,b=V(a),V(b); o.location=(a+b)/2; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); o.scale=(1,1,(b-a).length)
    return f
def barra(pts,q=(.06,.06),raio=.06,pai=None): return tubo(pts,0,ferro,quad=q,raio=raio,pai=pai)
def ponta(x,y,dx=.035,dy=.078): caixa((x,y,.034),(dx,dy,.068),borr,.008)
def torre(tx,ty,alt=1.52,ao='y',n=14,sel=8):
    """torre de pesos; devolve f(z) que levanta as placas"""
    r=0 if ao=='y' else 90; g=vazio((tx,ty,0),(0,0,r)); 
    def P(o): return por(o,o.data.materials[0],None)
    m=Matrix.Translation((tx,ty,0))@Matrix.Rotation(math.radians(r),4,'Z'); w=lambda x,y,z:m@V((x,y,z)); rr=(0,0,r)
    tubo([w(0,-.17,.03),w(0,-.17,alt),w(0,.17,alt),w(0,.17,.03)],0,ferro,quad=(.10,.045) if ao=='y' else (.10,.045),raio=.05)
    caixa(w(0,0,.035),(.20,.46,.06),ferro,.01,rot=rr)
    for y in (-.075,.075): cil(w(0,y,.05),w(0,y,alt-.03),.0105,cromo)
    pl=vazio()
    for i in range(n):
        q=pl if i>=n-sel+2 else None; caixa(w(0,0,.11+.036*i),(.115,.255,.0325),preto,.004,rot=rr,pai=q)
        for sx in (1,-1): caixa(w(sx*.0585,0,.11+.036*i),(.003,.05,.008),cromo,.001,rot=rr,pai=q)
    cil(w(0,0,.11+.036*(n-1)),w(0,0,.70),.013,cromo,pai=pl); cil(w(-.022,0,alt-.08),w(.022,0,alt-.08),.055,preto,.006)
    cb=corda(); 
    def f(z): pl.location=(0,0,z); cb(w(0,0,.70+z),w(0,0,alt-.08))
    f.w=w; return f
def halter(e,r=.062,h=.036):
    cil((-.075,0,0),(.075,0,0),.0145,cromo,pai=e)
    for s in (1,-1):
        for k,(rr,x) in enumerate(((r*.93,.082),(r,.082+h),(r*.93,.082+2*h))): cil((s*(x-h/2+.0015),0,0),(s*(x+h/2-.0015),0,0),rr,preto,.006,pai=e)
        cil((s*(.082+2.5*h),0,0),(s*(.082+2.5*h+.006),0,0),.018,cromo,.002,pai=e)
def anilha(e,x,s,r=.17,esp=.034):
    cil((s*(x-esp/2),0,0),(s*(x+esp/2),0,0),r,preto,.009,pai=e,n=72); cil((s*(x-esp/2-.0025),0,0),(s*(x+esp/2+.0025),0,0),r*.80,borr,.004,pai=e,n=72); cil((s*(x-esp/2-.005),0,0),(s*(x+esp/2+.005),0,0),r*.27,ferro,.004,pai=e)
def lerp(a,b,t): return V(a)+(V(b)-V(a))*t
def pernas(c,pes,polo=(0,-1,0),sobe=0,abre=None,dedos=0):
    for L,s in LS:
        c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,(s*pes[0],pes[1],pes[2]),(s*polo[0],polo[1],polo[2])); c.pe(L,sobe,abre,dedos)
ZT=.076 # altura do tornozelo com o pe no chao

def rosca():
    c=Corpo(mascara(('biceps',),('antebraco',)),short=(.40,)); mats(); e=vazio()
    cil((-.60,0,0),(.60,0,0),.0125,cromo,.003,pai=e)
    for s in (1,-1): cil((s*.40,0,0),(s*.418,0,0),.024,cromo,pai=e); anilha(e,.442,s,.125,.03); anilha(e,.475,s,.10,.026); cil((s*.492,0,0),(s*.515,0,0),.022,ferro,pai=e)
    def pose(T):
        c.limpa(); c.move((0,0,-.012)); pernas(c,(.135,.0,ZT),(.12,-1,0),abre=2); c.gira('spine03',(1,0,0),-1.5)
        a=math.radians(17+115*T)
        for L,s in LS:
            c.gira('clavicle.'+L,(0,1,0),s*5); S=c.cab_('upperarm01.'+L); l1=(c.cab_('lowerarm01.'+L)-S).length; l2=(c.cab_('wrist.'+L)-c.cab_('lowerarm01.'+L)).length
            E=S+V((s*.10,-.10-.02*T,-1)).normalized()*l1; d=V((s*(-.02),-math.sin(a),-math.cos(a))).normalized(); n=V((0,-math.cos(a),math.sin(a)))
            w=E+d*l2; w.x=s*.255; c.segura(L,w+d*.088+n*.034,d,n,E-(S+w)/2)
        p=(c.punho('L')[0]+c.punho('R')[0])/2; prende(e,p,(1,0,0))
    return pose,((-2.1,-4.2,1.75),(0,-.05,.90),78)

def supino():
    c=Corpo(mascara(('peito',),('deltfrente','triceps')),short=(.36,)); mats(); I=52; ca,sa=math.cos(math.radians(I)),math.sin(math.radians(I)); hz=.54; u=V((0,sa,ca)); nb=V((0,-ca,sa))
    b=V((0,.0,hz))-nb*.118
    almofada(b+u*.40,(.27,.075,.80),couro,rot=(-I,0,0)); almofada((0,-.20,hz-.128),(.30,.34,.075),couro,rot=(-8,0,0))
    caixa(b+u*.40-nb*.047,(.20,.02,.66),preto,.005,rot=(-I,0,0))
    barra([(0,-.32,hz-.20),(0,.06,hz-.175)],(.05,.05)); barra([b+u*.62-nb*.075,b+u*.05-nb*.075],(.05,.05))
    barra([(0,-.46,.035),(0,.92,.035)]); barra([(0,-.20,hz-.19),(0,-.20,.05)]); barra([b+u*.52-nb*.08,(0,.72,.05)],(.045,.045)); barra([(-.27,.90,.035),(.27,.90,.035)]); barra([(-.19,-.44,.035),(.19,-.44,.035)])
    for s in (1,-1): ponta(s*.27,.90); ponta(s*.19,-.44)
    es=[vazio(),vazio()]; [halter(x) for x in es]
    def pose(T):
        c.limpa(); c.gira('root',(1,0,0),-I); h=(c.cab_('upperleg01.L')+c.cab_('upperleg01.R'))/2; c.move(V((0,-.03,hz))-h)
        pernas(c,(.27,-.47,ZT),(.35,-1,.6),abre=14); c.gira('neck01',(1,0,0),8); c.gira('head',(1,0,0),10)
        for (L,s),e in zip(LS,es):
            c.gira('clavicle.'+L,(0,1,0),s*3); S=c.cab_('upperarm01.'+L)
            a=S+V((s*.20,-.13,.135)); z=S+V((s*.035,-.10,.545)); k=T; p=lerp(a,z,k); p.x+=s*.05*math.sin(math.pi*k)
            d=V((s*.05*(1-T),-.16,1)); n=V((0,-1,-.1)); c.segura(L,p,d,n,(s*1,-.10,-1.0)); q,x=c.punho(L); prende(e,q,x)
    return pose,((-2.6,-3.7,2.15),(0,.13,.66),76)

def puxada(neutra=False):
    c=Corpo(mascara(('dorsal',),('biceps',)),short=(.36,)); mats(); hz=.60; BY=-.20
    almofada((0,.02,hz-.125),(.34,.34,.075),couro); barra([(0,.02,hz-.17),(0,.02,.05)]); barra([(0,-.80,.035),(0,.34,.035)]); barra([(-.27,.32,.035),(.27,.32,.035)]); [ponta(s*.27,.32) for s in (1,-1)]
    f=torre(0,-.80,2.12,'x',16,8); barra([(0,-.80,2.10),(0,-.80,2.20),(0,BY-.05,2.20)],(.06,.06),.05); barra([(0,.02,hz-.25),(0,-.60,hz-.25)],(.05,.05))
    cil((-.02,BY-.055,2.13),(.02,BY-.055,2.13),.055,preto,.006); caixa((0,BY-.055,2.165),(.06,.03,.08),ferro,.004)
    barra([(0,-.62,.05),(0,-.42,hz+.02),(0,-.30,hz+.135)],(.045,.045)); cil((-.26,-.30,hz+.135),(.26,-.30,hz+.135),.012,cromo)
    for s in (1,-1): cil((s*.05,-.30,hz+.135),(s*.25,-.30,hz+.135),.052,couro,.016)
    e=vazio(); caixa((0,0,.03),(.022,.022,.06),cromo,.004,pai=e); cb=corda()
    if neutra:   # duas pegas paralelas
        for s in (1,-1): tubo([(0,0,.01),(s*.10,0,-.03),(s*.10,-.075,-.05),(s*.10,.075,-.05),(s*.10,0,-.03)],.009,cromo,raio=.015,pai=e); cil((s*.10,-.07,-.05),(s*.10,.07,-.05),.0165,borr,.004,pai=e)
    else:
        tubo([(-.60,0,-.085),(-.42,0,0),(.42,0,0),(.60,0,-.085)],.0135,cromo,raio=.07,pai=e)
        for s in (1,-1): cil((s*.45,0,-.0142),(s*.60,0,-.085),.0165,borr,.004,pai=e)
    def pose(T):
        c.limpa(); c.gira('root',(1,0,0),-4-9*T); h=(c.cab_('upperleg01.L')+c.cab_('upperleg01.R'))/2; c.move(V((0,.03,hz))-h); pernas(c,(.17,-.30,ZT),(.1,-1,.4),abre=4); c.gira('neck01',(1,0,0),-6+8*T); c.gira('spine01',(1,0,0),-7*T)
        bz=lerp((0,BY,1.655),(0,BY+.0,1.215),T); e.location=bz; cb(bz+V((0,0,.055)),(0,BY,2.13)); f(.44*T)
        for L,s in LS:
            c.gira('clavicle.'+L,(0,1,0),-s*(24-22*T))
            if neutra: c.segura(L,bz+V((s*.10,0,-.05)),(-s*.10*(1-T),-.15,1),(-s,0,0),(s*.75,-.35+.5*T,-1.0)); continue
            c.segura(L,bz+V((s*.505,0,-.040)),V((s*.12*(1-T)+s*.05,-.12+.10*T,1)),(0,-1,0),(s*1,.35+.25*T,-1.0))
    return pose,((2.35,4.3,2.05),(0,-.22,1.09),66)

def lateral():
    c=Corpo(mascara(('deltlado',),(),1),short=(.40,)); mats(); tx=-.66; f=torre(tx-.10,.0,1.95,'y',15,8)
    cx=tx+.055; caixa((cx-.02,-.14,1.0),(.05,.05,1.90),ferro,.008); PZ=.16; PY=-.34; cil((cx+.045,PY-.014,PZ),(cx+.045,PY+.014,PZ),.045,preto,.006); caixa((cx+.02,PY,PZ),(.05,.045,.08),ferro,.005); barra([(cx-.02,-.15,PZ),(cx-.02,PY-.01,PZ)],(.045,.045))
    barra([(tx-.10,-.17,.035),(tx-.10,-.42,.035)]); barra([(tx-.10,.17,.035),(tx-.10,.42,.035)])
    e=vazio(); cil((-.055,0,0),(.055,0,0),.0165,borr,.005,pai=e); cb=corda(); al=[corda(),corda()]
    def pose(T):
        c.limpa(); c.move((.02,0,-.010)); pernas(c,(.13,0,ZT),(.12,-1,0),abre=6)
        c.gira('clavicle.L',(0,1,0),5-13*T); S=c.cab_('upperarm01.L'); a=math.radians(6+80*T); l=.50
        d=V((math.sin(a),-.38-.02*T,-math.cos(a))).normalized(); w=S+d*l; 
        w.y-=.02
        c.ik('upperarm01.L','lowerarm01.L','wrist.L',w,(.5,1,.35)); dd=(c.cab_('wrist.L')-c.cab_('lowerarm01.L')).normalized(); n=V((-math.cos(a),0,-math.sin(a))); n=(n-dd*n.dot(dd)).normalized()
        c._dn['L']=(dd,n); c.mao('L',dd,n); c.fecha('L',(58,78,45)); q,x=c.punho('L'); prende(e,q,x); pol=V((cx+.09,PY,PZ+.02)); g=(pol-q).normalized(); j=q+g*.085; cb(j,pol); al[0](q+x*.052,j); al[1](q-x*.052,j)
        c.gira('clavicle.R',(0,1,0),-3); c.segura('R',(cx-.012,-.14,1.08),(-.35,-1,.25),(-1,.35,0),(-.6,.6,-1),(40,62,40)); f(.30*T)
    return pose,((1.9,-4.1,2.35),(-.05,0,.98),70)

def triceps():
    c=Corpo(mascara(('triceps',)),short=(.40,)); mats(); PY=-.30; f=torre(0,-.80,2.08,'x',16,8)
    barra([(0,-.80,2.06),(0,-.80,2.14),(0,PY-.06,2.14)],(.06,.06),.05); cil((-.02,PY-.055,2.07),(.02,PY-.055,2.07),.055,preto,.006); caixa((0,PY-.055,2.105),(.06,.03,.08),ferro,.004); [barra([(s*.0,-.80,.035),(s*.34,-.62,.035)]) for s in (1,-1)]
    e=vazio(); cil((-.24,0,0),(.24,0,0),.0135,cromo,pai=e); caixa((0,0,.03),(.022,.022,.055),cromo,.004,pai=e); cb=corda()
    for s in (1,-1): cil((s*.10,0,0),(s*.235,0,0),.0165,borr,.004,pai=e)
    def pose(T):
        c.limpa(); c.move((0,.06,-.022)); pernas(c,(.13,.05,ZT),(.12,-1,0),abre=5); c.gira('spine05',(1,0,0),9); c.gira('spine03',(1,0,0),4); c.gira('neck01',(1,0,0),-3)
        a=math.radians(110-92*T)
        for L,s in LS:
            c.gira('clavicle.'+L,(0,1,0),s*6); S=c.cab_('upperarm01.'+L); l1=(c.cab_('lowerarm01.'+L)-S).length; l2=(c.cab_('wrist.'+L)-c.cab_('lowerarm01.'+L)).length
            E=S+V((s*.12,-.20,-1)).normalized()*l1; d=V((0,-math.sin(a),-math.cos(a))); n=V((0,math.cos(a),-math.sin(a))); w=E+d*l2; w.x=s*.19
            d2=(d-n*(-.10+.45*T)*0).normalized(); c.segura(L,w+d2*.088+n*.034,d2,n,E-(S+w)/2)
        q=(c.punho('L')[0]+c.punho('R')[0])/2; prende(e,q,(1,0,0)); cb(q+V((0,0,.055)),(0,PY,2.07)); f(.42*T)
    return pose,((3.7,2.0,1.75),(0,-.26,1.05),66)

def flexora():
    c=Corpo(mascara(('posterior',),('panturrilha',)),short=(.22,)); mats(); hz=.70; KY=.44
    almofada((0,-.36,hz-.150),(.40,.88,.08),couro); almofada((0,.195,hz-.146),(.40,.34,.08),couro,rot=(-5,0,0)); caixa((0,-.20,hz-.205),(.28,1.00,.025),preto,.005)
    barra([(0,-.72,hz-.24),(0,.34,hz-.24)]); barra([(0,-.60,hz-.24),(0,-.60,.05)]); barra([(0,.16,hz-.24),(0,.16,.05)]); barra([(0,-.70,.035),(0,.52,.035)]); barra([(-.30,-.68,.035),(.30,-.68,.035)]); barra([(-.62,.50,.035),(.30,.50,.035)]); [ponta(s*.30,-.68) for s in (1,-1)]; ponta(.30,.50)
    kz=hz-.045; tubo([(0,.22,hz-.24),(.265,.22,hz-.24),(.265,KY,kz)],.024,ferro,raio=.06); cil((.242,KY,kz),(.295,KY,kz),.042,ferro,.005); cil((.295,KY,kz),(.302,KY,kz),.026,cromo)
    ei=vazio((0,KY,kz)); RL=.385; tubo([(.325,KY,kz),(.325,KY+RL,kz+.105),(.17,KY+RL,kz+.105)],.021,ferro,pai=ei,raio=.08); cil((.298,KY,kz),(.352,KY,kz),.05,ferro,.006,pai=ei); cil((.352,KY,kz),(.36,KY,kz),.03,cromo,pai=ei)
    cil((-.205,KY+RL,kz+.105),(.28,KY+RL,kz+.105),.012,cromo,pai=ei); cil((-.20,KY+RL,kz+.105),(.20,KY+RL,kz+.105),.046,couro,.016,pai=ei)
    for s in (1,-1): tubo([(s*.12,-.62,hz-.24),(s*.27,-.62,hz-.24),(s*.27,-.80,hz-.24)],.0135,ferro,raio=.04); cil((s*.27,-.68,hz-.24),(s*.27,-.80,hz-.24),.0185,borr,.006)
    f=torre(-.64,.28,1.45)
    def pose(T):
        a=math.radians(3+107*T); c.limpa(); c.gira('root',(1,0,0),90)
        for L,s in LS: c.mira('upperleg01.'+L,'lowerleg01.'+L,(s*.03,1,-.03)); c.mira('lowerleg01.'+L,'foot.'+L,(0,math.cos(a),math.sin(a))); c.gira('foot.'+L,(1,0,0),-28+18*T)
        h=(c.cab_('lowerleg01.L')+c.cab_('lowerleg01.R'))/2; c.move(V((0,KY,hz-.028))-h); c.gira('neck01',(1,0,0),-6); c.gira('head',(1,0,0),-4)
        for L,s in LS: c.segura(L,(s*.27,-.74,hz-.24),(-s*.15,-.1,-1),(-s,0,.1),(s*1,.3,.35))
        ei.rotation_euler=(a-math.radians(3),0,0); f(.30*T)
    return pose,((2.9,3.5,2.35),(0,.02,.60),66)

def panturrilha():
    c=Corpo(mascara(('panturrilha',)),short=(.40,)); mats(); BZ=.14; BY=-.10
    caixa((0,BY-.085,BZ/2),(.56,.23,BZ),ferro,.01); caixa((0,BY-.085,BZ+.004),(.54,.21,.010),borr,.004)
    f=torre(0,-.78,1.98,'x',16,8); [barra([(s*.20,-.78,.035),(s*.20,BY-.16,.035)]) for s in (1,-1)]
    m=vazio(); SZ=1.497+BZ
    for s in (1,-1):
        almofada((s*.155,.02,SZ),(.115,.27,.075),couro,rot=(0,s*-9,0),pai=m,r=.03); barra([(s*.155,-.05,SZ+.055),(s*.155,-.40,SZ+.055),(s*.155,-.60,SZ-.06)],(.045,.045),.05,pai=m); tubo([(s*.155,-.18,SZ+.045),(s*.155,-.18,SZ-.16)],.0135,ferro,pai=m); cil((s*.155,-.18,SZ-.05),(s*.155,-.18,SZ-.17),.0185,borr,.006,pai=m)
    barra([(-.20,-.60,SZ-.06),(.20,-.60,SZ-.06)],(.05,.05),pai=m); [barra([(s*.30,-.66,.05),(s*.30,-.66,1.96)],(.05,.05)) for s in (1,-1)]; barra([(-.30,-.66,1.96),(.30,-.66,1.96)],(.05,.05)); [cil((s*.20,-.60,SZ-.06),(s*.27,-.645,SZ-.06),.03,preto,pai=m) for s in (1,-1)]
    def pose(T):
        g=-17+50*T; c.limpa(); r=math.radians(g); ty,tz=.105,ZT-.018   # tornozelo em relacao a bola do pe
        ay=ty*math.cos(r)-tz*math.sin(r); az=ty*math.sin(r)+tz*math.cos(r); A=V((0,BY-.04+ay,BZ+.018+az))
        c.move((0,A.y+.045,A.z-ZT-.006)); pernas(c,(.115,A.y,A.z),(.05,-1,0),sobe=-g*-1 if False else g,abre=4,dedos=-max(g,0)*.9)
        dz=A.z-ZT-BZ; m.location=(0,A.y+.0,dz)
        for L,s in LS: c.segura(L,(s*.155,A.y-.18,SZ+dz-.11),(-s*.3,-1,.1),(-s,.1,0),(s*.8,.3,-1))
        f(.02+dz*1.6+.04)
    return pose,((2.5,4.0,1.55),(0,-.22,.98),66)

def hack():
    c=Corpo(mascara(('quadriceps',)),short=(.36,)); mats(); I=38; r=math.radians(I); u=V((0,math.sin(r),math.cos(r))); nb=V((0,-math.cos(r),math.sin(r))); at=lambda a,b,x=0:u*a+nb*b+V((x,0,0))+V((0,-.02,.0))
    # trilhos
    for s in (1,-1):
        barra([at(.10,-.20,s*.33),at(1.98,-.20,s*.33)],(.06,.06)); cil(at(.22,-.155,s*.33),at(1.90,-.155,s*.33),.019,cromo); barra([at(1.90,-.21,s*.33),(s*.33,at(1.90,-.2).y+.02,.05)],(.06,.06)); barra([(s*.33,-.62,.035),(s*.33,at(1.90,-.2).y+.12,.035)])
    barra([at(1.94,-.20,-.33),at(1.94,-.20,.33)]); yb=at(1.90,-.2).y+.02; barra([(-.33,yb,.035),(.33,yb,.035)]); barra([(-.33,-.60,.035),(.33,-.60,.035)])
    # plataforma dos pes
    PI=24; pc=V((0,-.35,.235)); caixa(pc,(.66,.52,.03),ferro,.006,rot=(-PI,0,0)); caixa(pc+V((0,-math.sin(math.radians(PI)),math.cos(math.radians(PI))))*.018*0+V((0,.0070,.0165)),(.62,.48,.010),borr,.003,rot=(-PI,0,0)); [barra([(s*.25,-.52,.05),(s*.25,-.52,.28)],(.05,.05)) for s in (1,-1)]
    m=vazio(); base=.0
    def M(a,b,x=0): return at(a,b,x)
    almofada(M(.32,-.155),(.36,.085,.78),couro,rot=(-I,0,0),pai=m); caixa(M(.32,-.205),(.30,.02,.86),preto,.005,rot=(-I,0,0),pai=m); almofada(M(.86,-.150),(.22,.075,.20),couro,rot=(-I,0,0),pai=m)
    for z in (.02,.62): barra([M(z,-.215,-.33),M(z,-.215,.33)],(.05,.05),pai=m); [cil(M(z-.05,-.155,s*.33),M(z+.05,-.155,s*.33),.036,preto,.006,pai=m) for s in (1,-1)]
    for s in (1,-1):
        almofada(M(.615,-.02,s*.150),(.105,.24,.075),couro,rot=(-I,0,0),pai=m,r=.03); barra([M(.665,-.20,s*.150),M(.665,.10,s*.150)],(.04,.04),pai=m); tubo([M(.665,.06,s*.15),M(.665,.06,s*.30),M(.50,.10,s*.30)],.0135,ferro,raio=.035,pai=m); cil(M(.61,.073,s*.30),M(.49,.102,s*.30),.0185,borr,.006,pai=m)
        cil(M(.16,-.215,s*.33),M(.16,-.215,s*.52),.024,cromo,pai=m)
        for k in range(2): 
            x=.40+.042*k; cil(M(.16,-.215,s*x),M(.16,-.215,s*(x+.036)),.19,preto,.009,pai=m,n=72); cil(M(.16,-.215,s*(x+.034)),M(.16,-.215,s*(x+.039)),.15,borr,.003,pai=m,n=72); cil(M(.16,-.215,s*(x+.03)),M(.16,-.215,s*(x+.042)),.048,ferro,.004,pai=m)
    pr=math.radians(PI); tn=V((0,math.sin(pr),math.cos(pr))); tf=V((0,-math.cos(pr),math.sin(pr))); tor=pc+tn*(.020+ZT)-tf*.075
    def pose(T):
        c.limpa(); c.gira('root',(1,0,0),-I); h=(c.cab_('upperleg01.L')+c.cab_('upperleg01.R'))/2; hq=.850-.37*T; alvo=at(hq,-.02); c.move(alvo-h)
        for L,s in LS: c.ik('upperleg01.'+L,'lowerleg01.'+L,'foot.'+L,V((s*.145,tor.y,tor.z)),(s*.22,-1,.8)); c.pe(L,-PI,8)
        m.location=u*hq; 
        for L,s in LS: c.gira('clavicle.'+L,(0,1,0),s*-2); c.segura(L,at(hq+.55,.0875,s*.30),(-s*.25,-.6,.75),(-s,-.1,0),(s*.9,.1,-1))
    return pose,((2.9,-3.8,1.95),(0,.42,.88),62)
def extensora():
    c=Corpo(mascara(('quadriceps',)),short=(.34,)); mats(); ph=.66
    # --- aparelho ---
    JY=-.462; top=ph-.092
    almofada((0,-.165,top-.035),(.46,.47,.075),couro)
    almofada((0,.225,top+.335),(.40,.085,.62),couro,rot=(-14,0,0))
    caixa((0,-.165,top-.083),(.30,.40,.022),preto,.005)
    caixa((0,.285,top+.33),(.26,.02,.50),preto,.005,rot=(-14,0,0))
    q=(.06,.06)
    tubo([(0,-.36,top-.105),(0,.20,top-.105),(0,.335,top+.32)],0,ferro,quad=q)
    tubo([(0,-.10,top-.12),(0,-.02,.05)],0,ferro,quad=q)
    tubo([(0,-.52,.035),(0,.62,.035)],0,ferro,quad=q)
    tubo([(-.36,-.40,.035),(.36,-.40,.035)],0,ferro,quad=q); tubo([(-.62,.50,.035),(.36,.50,.035)],0,ferro,quad=q)
    for x,y in ((-.36,-.40),(.36,-.40),(.36,.50)): caixa((x,y,.034),(.035,.078,.068),borr,.008)
    caixa((0,-.53,.034),(.078,.035,.068),borr,.008)
    tubo([(0,.30,top+.16),(0,.44,.05)],0,ferro,quad=(.05,.05))
    # apoio do eixo, dos dois lados do banco
    for sx in (1,-1):
        if sx>0: tubo([(0,-.33,top-.105),(sx*.285,-.33,top-.105),(sx*.285,JY,ph)],.024,ferro,raio=.06); cil((sx*.262,JY,ph),(sx*.315,JY,ph),.042,ferro,.005); cil((sx*.315,JY,ph),(sx*.322,JY,ph),.026,cromo,.003)
        # pegadores
        tubo([(sx*.16,.02,top-.09),(sx*.29,.02,top-.09),(sx*.29,.0,top+.075),(sx*.29,-.13,top+.105)],.0135,ferro,raio=.045)
        cil((sx*.29,-.012,top+.078),(sx*.29,-.135,top+.106),.0185,borr,.006)
    # braco movel
    ei=bpy.data.objects.new('eixo',None); bpy.context.collection.objects.link(ei); ei.location=(0,JY,ph); bpy.context.view_layer.update()
    RL=.375; RY=-.083
    for sx in (1,):
        tubo([(.345,JY,ph),(.345,JY+RY,ph-RL),(.19,JY+RY,ph-RL)],.021,ferro,pai=ei,raio=.09)
        cil((.318,JY,ph),(.372,JY,ph),.05,ferro,.006,pai=ei); cil((.372,JY,ph),(.380,JY,ph),.03,cromo,.003,pai=ei)
    cil((-.215,JY+RY,ph-RL),(.30,JY+RY,ph-RL),.012,cromo,.002,pai=ei)
    cil((-.205,JY+RY,ph-RL),(.205,JY+RY,ph-RL),.048,couro,.016,pai=ei)
    for x in (-.212,.212): cil((x-.006,JY+RY,ph-RL),(x+.006,JY+RY,ph-RL),.036,ferro,.003,pai=ei)
    # torre de pesos
    tx,ty=-.63,.20; tubo([(tx,ty-.17,.03),(tx,ty-.17,1.52),(tx,ty+.17,1.52),(tx,ty+.17,.03)],0,ferro,quad=(.10,.045),raio=.05)
    caixa((tx,ty,.035),(.20,.46,.06),ferro,.01)
    for y in (-.075,.075): cil((tx,ty+y,.05),(tx,ty+y,1.49),.0105,cromo)
    pl=bpy.data.objects.new('pesos',None); bpy.context.collection.objects.link(pl); bpy.context.view_layer.update()
    for i in range(14): 
        m=caixa((tx,ty,.11+.036*i),(.115,.255,.0325),preto,.004,pai=pl if i>7 else None)
        caixa((tx+.0585,ty,.11+.036*i),(.003,.05,.008),cromo,.001,pai=pl if i>7 else None)
    cil((tx+.05,ty,.11+.036*8),(tx+.095,ty,.11+.036*8),.007,cromo,pai=pl); cil((tx,ty,.11+.036*13),(tx,ty,.70),.013,cromo,pai=pl)
    cil((tx-.022,ty,1.44),(tx+.022,ty,1.44),.055,preto,.006)
    cabo=[cil((tx,ty+.055,.10),(tx,ty+.055,1.44),.0055,aco)]
    cb=cil((tx,ty,0),(tx,ty,1),.0055,aco,.0005)
    tubo([(tx,ty-.17,.24),(tx+.42,ty-.17,.24),(0,-.05,.24)],0,ferro,quad=(.045,.045),raio=.05)
    # chapa lateral fina, transparente nao: so a moldura
    def pose(T):
        a=math.radians(-14+95*T); c.limpa(); c.gira('root',(1,0,0),-13)
        for L,sg in (('L',1),('R',-1)):
            c.mira('upperleg01.'+L,'lowerleg01.'+L,(sg*.035,-1,.0)); c.mira('lowerleg01.'+L,'foot.'+L,(sg*.0,-math.sin(a),-math.cos(a)))
            c.gira('foot.'+L,(1,0,0),-8+22*(1-T)*0)
        h=(c.cab_('lowerleg01.L')+c.cab_('lowerleg01.R'))/2; c.move((0,JY-h.y,ph-h.z)); c.gira('neck01',(1,0,0),7); c.gira('head',(1,0,0),6)
        for L,sg in (('L',1),('R',-1)):
            c.gira('clavicle.'+L,(0,1,0),sg*4)
            c.ik('upperarm01.'+L,'lowerarm01.'+L,'wrist.'+L,(sg*.325,-.055,top+.178),(sg*.45,1,.05)); c.mao(L,(-sg*.10,-.22,-1),(-sg,0,-.05)); c.fecha(L,(58,78,45))
            w=c.arm.pose.bones['finger1-1.'+L]; c.gira('finger1-1.'+L,(0,0,1),0)
        ei.rotation_euler=(-a,0,0); z=.30*T; pl.location=(0,0,z); bpy.context.view_layer.update(); z0=.70+z; cb.scale=(1,1,1.44-z0); cb.location=(tx,ty,(1.44+z0)/2)
    return pose,((2.35,-3.75,1.75),(-.10,-.13,.76),80)
EX={'extensora':extensora,'rosca-direta':rosca,'supino-inc-halteres':supino,'puxada-frontal':puxada,'elev-lateral-polia':lateral,'triceps-polia':triceps,'mesa-flexora':flexora,'panturrilha-pe':panturrilha,'hack-squat':hack}
if __name__=='__main__':
    sys.modules['ex3d']=sys.modules['__main__']
    from ex3d_b import EXB; EX.update(EXB)
    from ex3d_c import EXC; EX.update(EXC)
    a=sys.argv[sys.argv.index('--')+1:]; n=a[0]; limpar(); pose,cam=EX[n](); cena(int(a[2]),*cam,int(a[3])); O=os.path.dirname(os.path.abspath(__file__))+'/out/'
    if len(a)>4 and a[1]!='quadros': 
        t=[float(x) for x in a[4].split(',')]; zoom(t[:3],t[3])
    os.makedirs(O,exist_ok=True)
    if a[1]=='quadros':
        os.makedirs(O+'../quadros',exist_ok=True)
        k,m=[int(v) for v in (a[4] if len(a)>4 else '0,1').split(',')]   # parte k de m, para dividir em processos
        for i in range(k,20,m): pose(i/19); foto(O+f'../quadros/{n}_{i:02d}.png')
        sys.exit()
    for t in a[1].split(','): 
        pose(float(t)); foto(O+f'{n}_{round(float(t)*100):03d}.png')
