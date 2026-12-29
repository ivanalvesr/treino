import math, numpy as np, bpy, bmesh
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from mathutils.kdtree import KDTree
def ramp(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
FORCA=.72
class Esc:
    def __init__(s,c,P,N):
        s.c=c; s.Q=P.copy(); s.Q[:,0]=np.abs(P[:,0]); s.D=np.zeros(len(P)); s.N=N
        s.bv=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(f.vertices) for f in c.ob.data.polygons])
    def f(s,x,z,lado=-1): # ponto na superficie visto de frente (-1) ou de costas (1)
        h=s.bv.ray_cast(Vector((x,lado*1.0,z)),Vector((0,-lado,0)))[0]; return np.array(h)
    def e(s,a,b,t,d): # ponto na superficie em volta de um osso
        a,b=Vector(s.c.H[a]),Vector(s.c.H[b]); u=(b-a).normalized(); d=Vector(d); d=(d-u*d.dot(u)).normalized(); p=a+(b-a)*t
        h=s.bv.ray_cast(p+d*.14,-d)[0]; return np.array(h if h is not None else p+d*.05)
    def per(s,x,y,z): return np.array(s.bv.find_nearest(Vector((x,y,z)))[0])
    def ventre(s,pts,w,h,sulco=.25,pon=.55):
        """barriga de musculo ao longo de uma linha; w largura no meio, h altura"""
        pts=[np.array(p) for p in pts]; L=[0]
        for a,b in zip(pts,pts[1:]): L.append(L[-1]+np.linalg.norm(b-a))
        best=np.full(len(s.Q),9.); T=np.zeros(len(s.Q))
        for i,(a,b) in enumerate(zip(pts,pts[1:])):
            u=b-a; l=u@u; t=np.clip((s.Q-a)@u/l,0,1); d=np.linalg.norm(s.Q-a-t[:,None]*u,axis=1); m=d<best; best[m]=d[m]; T[m]=(L[i]+t[m]*math.sqrt(l))/L[-1]
        k=np.sin(np.pi*np.clip(T,0,1))**pon*.75+.25; ww=w*k; x=best/ww
        s.D+=h*k*np.clip(1-x**2,0,None)**1.5-h*sulco*np.exp(-((x-1.08)/.22)**2)*k
    def bloco(s,x,z,wx,wz,h,inc=0):
        q=s.Q; zz=q[:,2]-z-inc*(q[:,0]-x); r=(np.abs((q[:,0]-x)/wx)**3.2+np.abs(zz/wz)**3.2)**(1/3.2); f=ramp(-s.N[:,1],.35,.7)*(q[:,2]>.9)
        s.D+=f*(h*np.where(r<1,(1-r**2.6),0)-h*.30*np.exp(-((r-1.04)/.13)**2))
def esculpe(c,P,N):
    s=Esc(c,P,N); f,e,per,v=s.f,s.e,s.per,s.ventre
    # abdome
    for z,wz,inc in ((1.236,.027,.2),(1.183,.027,.10),(1.124,.027,.0)): s.bloco(.0385,z,.034,wz,.0075,inc)
    s.bloco(.034,1.045,.034,.052,.0045)
    for z in (1.240,1.206,1.172): v([f(.118,z-.012),f(.150,z+.022)],.0145,.0055,.35)          # serratil
    v([f(.100,1.175),f(.112,1.10),f(.108,1.03)],.036,.0060,.35)                                      # obliquo
    # peito, clavicula, pescoco
    v([f(.040,1.345),f(.100,1.340),f(.165,1.385)],.066,.0095,.22,.3)
    v([f(.030,1.283),f(.085,1.268),f(.140,1.285),f(.178,1.335)],.017,-.0036,.0,.35)
    v([f(.022,1.436),f(.085,1.446),per(.150,-.05,1.470)],.0115,.0050,.55,.4)
    v([f(.013,1.436),per(.040,-.075,1.505),per(.066,-.030,1.590)],.0135,.0060,.45,.4)
    v([per(.03,.03,1.52),per(.10,.02,1.475),per(.17,.0,1.462)],.030,.0050,.1)                    # trapezio
    A,B,W='upperarm01.L','lowerarm01.L','wrist.L'
    # deltoide em tres partes
    pt=e(A,B,.56,(.35,.05,.9))
    v([per(.165,-.075,1.445),e(A,B,.20,(0,-1,.35)),pt],.030,.0065,.30); v([per(.205,-.02,1.475),e(A,B,.22,(.1,-.05,1)),pt],.028,.0065,.30); v([per(.185,.06,1.44),e(A,B,.20,(0,1,.4)),pt],.030,.0060,.30)
    v([e(A,B,.34,(0,-1,-.15)),e(A,B,.65,(0,-1,.0)),e(A,B,.95,(0,-1,.05))],.031,.0085,.35)        # biceps
    v([e(A,B,.58,(.2,-.45,1)),e(A,B,.93,(.2,-.3,1))],.016,.0035,.4)                               # braquial
    v([e(A,B,.25,(0,1,.35)),e(A,B,.50,(0,1,.45)),e(A,B,.74,(0,.9,.4))],.026,.0070,.35); v([e(A,B,.20,(0,1,-.5)),e(A,B,.50,(0,1,-.5)),e(A,B,.80,(0,1,-.2))],.028,.0065,.35)
    # antebraco
    v([e(A,B,.80,(.4,-.2,1)),e(B,W,.15,(.45,-.1,.9)),e(B,W,.52,(.2,-.3,1))],.021,.0060,.35)
    v([e(B,W,.06,(.9,.4,.3)),e(B,W,.30,(1,.4,.3)),e(B,W,.68,(1,.3,.4))],.020,.0050,.35)
    v([e(B,W,.05,(-.5,-.4,-.5)),e(B,W,.30,(-.6,-.3,-.7)),e(B,W,.65,(-.4,-.2,-.8))],.026,.0060,.3)
    # coxa e joelho
    H,K,F='upperleg01.L','lowerleg01.L','foot.L'
    v([e(H,K,.62,(-.75,-1,0)),e(H,K,.80,(-.75,-1,0)),e(H,K,.93,(-.8,-.9,0))],.034,.0105,.35)
    v([e(H,K,.25,(.9,-.7,0)),e(H,K,.55,(.8,-.8,0)),e(H,K,.84,(.75,-.8,0))],.040,.0070,.30)
    v([e(H,K,.12,(.1,-1,0)),e(H,K,.45,(.1,-1,0)),e(H,K,.80,(0,-1,0))],.034,.0060,.30)
    v([e(H,K,.985,(0,-1,0)),e(H,K,1.03,(0,-1,0))],.031,.0070,.55,.2)                              # patela
    v([e(K,F,.10,(0,-1,0)),e(K,F,.17,(0,-1,0))],.015,.0045,.3,.3)
    # perna
    v([e(K,F,.05,(-.8,.7,0)),e(K,F,.25,(-1,.6,0)),e(K,F,.47,(-.9,.6,0))],.038,.0085,.35); v([e(K,F,.05,(.7,.8,0)),e(K,F,.24,(.8,.7,0)),e(K,F,.42,(.8,.6,0))],.034,.0075,.35)
    v([e(K,F,.12,(.6,-1,0)),e(K,F,.32,(.6,-1,0)),e(K,F,.68,(.25,-1,0))],.022,.0050,.35)
    v([e(K,F,.15,(1,-.1,0)),e(K,F,.35,(1,0,0)),e(K,F,.65,(1,.2,0))],.018,.0040,.35)
    # costas
    v([per(.028,.09,1.05),per(.030,.09,1.20),per(.03,.09,1.32)],.028,.0060,.35); v([per(.16,.05,1.33),per(.13,.08,1.22),per(.06,.09,1.10)],.060,.0070,.3)
    v([per(.09,.09,1.40),per(.155,.07,1.37)],.030,.0055,.35); v([per(.03,.09,1.42),per(.07,.09,1.42),per(.03,.09,1.27)],.028,.0040,.25)
    E=np.empty(len(c.ob.data.edges)*2,int); c.ob.data.edges.foreach_get('vertices',E); E=E.reshape(-1,2); g=np.zeros(len(P)); np.add.at(g,E[:,0],1); np.add.at(g,E[:,1],1); d=s.D
    for _ in range(3):
        A=np.zeros(len(d)); np.add.at(A,E[:,0],d[E[:,1]]); np.add.at(A,E[:,1],d[E[:,0]]); d=.3*d+.7*A/g
    return d*FORCA
def cabeca(c,mat):
    """cabeca de manequim: raio visto do centro, com o rosto alisado"""
    me=c.ob.data; P=np.empty(len(me.vertices)*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); h=c.H['head']
    C=Vector((0,h.y-.018,h.z+.055)); bv=BVHTree.FromPolygons([tuple(p) for p in P],[tuple(f.vertices) for f in me.polygons]); R0=.19
    bpy.ops.mesh.primitive_uv_sphere_add(segments=224,ring_count=160,radius=1); o=bpy.context.object; o.name='cabeca'; m=o.data; D=np.empty(len(m.vertices)*3); m.vertices.foreach_get('co',D); D=D.reshape(-1,3); D/=np.linalg.norm(D,axis=1)[:,None]
    el=np.degrees(np.arcsin(np.clip(D[:,2],-1,1))); az=np.degrees(np.arctan2(D[:,0],-D[:,1])); r=np.full(len(D),np.nan)
    for i,d in enumerate(D):
        if el[i]>-66:
            q=bv.ray_cast(C+Vector(d)*R0,-Vector(d),R0)
            if q[0] is not None: r[i]=q[3] and R0-q[3]
    ok=~np.isnan(r)&(r>.03)&(r<np.where((el>-5)|(np.abs(az)<75),.168,np.where(el>-45,.142,.125))); r[~ok]=.05
    E=np.empty(len(m.edges)*2,int); m.edges.foreach_get('vertices',E); E=E.reshape(-1,2); E=E[ok[E[:,0]]&ok[E[:,1]]]; g=np.zeros(len(D)); np.add.at(g,E[:,0],1); np.add.at(g,E[:,1],1); g[g==0]=1
    def alisa(r,w,n):
        for _ in range(n):
            A=np.zeros(len(r)); np.add.at(A,E[:,0],r[E[:,1]]); np.add.at(A,E[:,1],r[E[:,0]]); A[g==1]=r[g==1]; r=r+(A/g-r)*w
        return r
    aa=np.abs(az); rosto=ramp(-aa,-78,-56)*ramp(el,-56,-47)*ramp(-el,-44,-30)
    # ajuste suave do rosto pelas partes sem nariz, olhos e boca
    sel=ok&(aa<85)&(el>-50)&(el<55)&~((aa<40)&(el>-44)&(el<26)); 
    def base(a,e): a=a/60.; e=e/45.; return np.stack([np.ones_like(a),a*a,e,e*e,a*a*e,a**4,e**3,a*a*e*e],1)
    X=base(az,el); co=np.linalg.lstsq(X[sel],r[sel],rcond=None)[0]; fit=X@co
    meio=alisa(r,np.where(rosto>0,.9,0)*(rosto>0),500)
    alvo=.65*fit+.35*meio; r=r+(alvo-r)*rosto; r=alisa(r,.8*rosto,120)
    ore=np.exp(-((aa-97)/20)**4-((el+8)/27)**4); r=alisa(r,.85*ore,26); r=alisa(r,np.where(ok,.35*ramp(el,-50,-40),0),6)
    V=np.array(C)+D*r[:,None]; m.vertices.foreach_set('co',V.astype('f').ravel()); m.update()
    kd=KDTree(len(P)); [kd.insert(Vector(p),i) for i,p in enumerate(P)]; kd.balance()
    nome=[g_.name for g_ in c.ob.vertex_groups]; vg=[o.vertex_groups.new(name=n) for n in nome]; tg=me.vertices
    for i in np.where(ok)[0]:
        for w in tg[kd.find(Vector(V[i]))[1]].groups:
            if w.weight>.001: vg[w.group].add([int(i)],w.weight,'REPLACE')
    bm=bmesh.new(); bm.from_mesh(m); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.verts[int(i)] for i in np.where(~ok)[0]],context='VERTS'); bm.to_mesh(m); bm.free()
    q=P-np.array(C); n=np.linalg.norm(q,axis=1); e2=np.degrees(np.arcsin(q[:,2]/n)); a2=np.abs(np.degrees(np.arctan2(q[:,0],-q[:,1]))); fora=np.where(((a2<70)&(e2>-60)&(n<.18))|((a2>=70)&(e2>-5)&(n<.18))|((a2>=70)&(e2>-36)&(n<.15)))[0]
    bm=bmesh.new(); bm.from_mesh(me); bm.verts.ensure_lookup_table(); bmesh.ops.delete(bm,geom=[bm.verts[int(i)] for i in fora],context='VERTS'); bm.to_mesh(me); bm.free()
    m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); m.materials.clear(); m.materials.append(mat); a=o.modifiers.new('arm','ARMATURE'); a.object=c.arm; a.use_deform_preserve_volume=True; c.ovo=o
