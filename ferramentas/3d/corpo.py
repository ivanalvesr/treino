"""Corpo de manequim (malha CC0 do MakeHuman), esqueleto, short, pose, aparelhos e luz."""
import bpy, bmesh, json, math, os, hashlib
import numpy as np
from mathutils import Vector, Matrix, Quaternion
MH=os.path.join(os.path.dirname(os.path.abspath(__file__)),'modelo')   # baixado por baixar.sh
from escultura import esculpe, cabeca
K_REALCE=.35
def cv(a): return np.stack([a[:,0],-a[:,2],a[:,1]],1)*.1
def ler():
    V=[];F=[];g=''
    for l in open(MH+'/base.obj',encoding='utf8'):
        if l.startswith('v '): V.append([float(x) for x in l.split()[1:4]])
        elif l.startswith('g '): g=l[2:].strip()
        elif l.startswith('f ') and g=='body': F.append([int(x.split('/')[0])-1 for x in l.split()[1:]])
    V=np.array(V)
    for n,k in (('caucasian-male-young',1),('universal-male-young-maxmuscle-averageweight',1.0),('male-young-maxmuscle-averageweight-idealproportions',.7),('torso-vshape-incr',.25),('torso-muscle-pectoral-incr',.45),('torso-muscle-dorsi-incr',.6),('stomach-tone-incr',.6),('l-upperarm-shoulder-muscle-incr',.7),('r-upperarm-shoulder-muscle-incr',.7),('l-upperarm-muscle-incr',.5),('r-upperarm-muscle-incr',.5),('l-lowerarm-muscle-incr',.45),('r-lowerarm-muscle-incr',.45),('l-upperleg-muscle-incr',.4),('r-upperleg-muscle-incr',.4),('l-lowerleg-muscle-incr',.5),('r-lowerleg-muscle-incr',.5)):
        for l in open(MH+'/'+n+'.target',encoding='utf8'):
            if l[0]=='#' or not l.strip(): continue
            i,x,y,z=l.split(); V[int(i)]+=k*np.array([float(x),float(y),float(z)])
    return cv(V),F
def mat(n,c,r=.55,esp=.4,metal=0,sss=0):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r; b.inputs['Specular IOR Level'].default_value=esp; b.inputs['Metallic'].default_value=metal
    return m
def rampa(x,a,b): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
class Corpo:
    def __init__(s, mascara=None, short=(.30,)):
        """monta o corpo, ou abre o ja montado (guardado em modelo/pronto; muda sozinho se estes arquivos mudarem)"""
        D=os.path.dirname(os.path.abspath(__file__)); h=hashlib.md5(repr((getattr(mascara,'chave',None),short)).encode())
        for f in ('corpo.py','escultura.py','musculos.py'): h.update(open(D+'/'+f,'rb').read())
        arq=MH+'/pronto/'+h.hexdigest()[:16]+'.blend'; N=('esq','pele','short','cabeca')
        if os.path.exists(arq):
            with bpy.data.libraries.load(arq) as (a,b): b.objects=list(N)
            for o in b.objects: bpy.context.collection.objects.link(o)
            s.arm,s.ob,s.sh,s.ovo=b.objects; s.pele=s.ob.data.materials[0]; e=json.loads(s.arm['estado']); s.H={k:Vector(v) for k,v in e['H'].items()}; s.zc,s.zb=e['z']; s.cab=s.H['head']
        else:
            s.monta(mascara,short); s.arm['estado']=json.dumps({'H':{k:list(v) for k,v in s.H.items()},'z':[float(s.zc),float(s.zb)]})
            os.makedirs(MH+'/pronto',exist_ok=True); t=arq+f'.{os.getpid()}.blend'; bpy.data.libraries.write(t,{s.arm,s.ob,s.sh,s.ovo}); os.replace(t,arq)
        # a malha so precisa ser deformada na hora da foto; nas poses basta o esqueleto
        for o in (s.ob,s.sh,s.ovo):
            for m in o.modifiers: m.show_viewport=False
        bpy.context.view_layer.update()
    def monta(s, mascara, short):
        V,F=ler(); sk=json.load(open(MH+'/default.mhskel')); W=json.load(open(MH+'/default_weights.mhw'))['weights']
        J={k:V[v].mean(0) for k,v in sk['joints'].items()}
        used=sorted({i for f in F for i in f}); mp={o:n for n,o in enumerate(used)}
        z0=V[used][:,2].min(); V[:,2]-=z0
        for k in J: J[k]=J[k]-np.array([0,0,z0])
        s.J=J; B=sk['bones']; s.H={k:Vector(J[b['head']]) for k,b in B.items()}
        # esqueleto
        ad=bpy.data.armatures.new('esq'); s.arm=bpy.data.objects.new('esq',ad); bpy.context.collection.objects.link(s.arm)
        bpy.context.view_layer.objects.active=s.arm; bpy.ops.object.mode_set(mode='EDIT')
        for k,b in B.items():
            e=ad.edit_bones.new(k); e.head=J[b['head']]; e.tail=J[b['tail']]
            if e.length<1e-4: e.tail=e.head+Vector((0,0,.01))
        for k,b in B.items():
            if b['parent']: ad.edit_bones[k].parent=ad.edit_bones[b['parent']]
        bpy.ops.object.mode_set(mode='OBJECT')
        # cabeca: tira o rosto, fica o pescoco
        hw=np.zeros(len(V))
        desc=set()
        def filhos(n):
            for k,b in B.items():
                if b['parent']==n: desc.add(k); filhos(k)
        desc.add('head'); filhos('head')
        for k in desc:
            for i,w in W.get(k,[]): hw[int(i)]+=w
        s.cab=s.H['head']
        pass
        me=bpy.data.meshes.new('pele'); me.from_pydata([V[i] for i in used],[],[[mp[i] for i in f] for f in F]); me.update()
        o=s.ob=bpy.data.objects.new('pele',me); bpy.context.collection.objects.link(o)
        for k,ws in W.items():
            vg=o.vertex_groups.new(name=k)
            for i,w in ws:
                if int(i) in mp: vg.add([mp[int(i)]],w,'REPLACE')
        bm=bmesh.new(); bm.from_mesh(me); 
        # so a ilha maior (some lingua, dentes, olhos)
        resto=set(bm.verts); ilhas=[]
        while resto:
            p=[resto.pop()]; il=set(p)
            while p:
                for e in p.pop().link_edges:
                    for w in e.verts:
                        if w in resto: resto.remove(w); il.add(w); p.append(w)
            ilhas.append(il)
        ilhas.sort(key=len); bmesh.ops.delete(bm,geom=[v for il in ilhas[:-1] for v in il],context='VERTS')
        bmesh.ops.recalc_face_normals(bm,faces=bm.faces); bm.to_mesh(me); bm.free()
        s.realca(me,K_REALCE,14)
        # short: copia da regiao, alisada e afastada
        sh=o.copy(); sh.data=me.copy(); sh.name='short'; bpy.context.collection.objects.link(sh); s.sh=sh
        for ob in (o,sh):
            m=ob.modifiers.new('sub','SUBSURF'); m.levels=m.render_levels=2; bpy.context.view_layer.objects.active=ob; bpy.ops.object.select_all(action='DESELECT'); ob.select_set(True); bpy.ops.object.modifier_apply(modifier='sub')
        zc=s.H['spine05'].z+.075; kn=s.H['lowerleg01.L']; hp=s.H['upperleg01.L']; zb=hp.z+(kn.z-hp.z)*short[0]
        bm=bmesh.new(); bm.from_mesh(sh.data)
        zc=hp.z+.115
        mao=lambda c:abs(c.x)>.31
        for v in bm.verts:
            pass
        def corta(z,cima):
            g=[f for f in bm.faces]+[e for e in bm.edges]+[v for v in bm.verts]
            bmesh.ops.bisect_plane(bm,geom=g,plane_co=(0,0,z),plane_no=(0,0,1),clear_outer=cima,clear_inner=not cima)
        corta(zc,True); corta(zb,False)
        bmesh.ops.delete(bm,geom=[v for v in bm.verts if mao(v.co)],context='VERTS')
        for _ in range(14):
            bmesh.ops.smooth_vert(bm,verts=[v for v in bm.verts if not v.is_boundary],factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
        bm.normal_update()
        for v in bm.verts: v.co+=v.normal*.0085
        bm.to_mesh(sh.data); bm.free()
        so=sh.modifiers.new('esp','SOLIDIFY'); so.thickness=.004; so.offset=0
        s.zc,s.zb=zc,zb
        for ob in (o,sh):
            ob.data.polygons.foreach_set('use_smooth',[True]*len(ob.data.polygons))
            a=ob.modifiers.new('arm','ARMATURE'); a.object=s.arm; a.use_deform_preserve_volume=True
            if ob is sh: # armature antes da espessura
                ob.modifiers.move(1,0)
        P=np.empty(len(o.data.vertices)*3); o.data.vertices.foreach_get('co',P); P=P.reshape(-1,3); s.P=P
        N=np.empty_like(P).ravel(); o.data.vertices.foreach_get('normal',N); s.N=N.reshape(-1,3)
        E=np.empty(len(o.data.edges)*2,int); o.data.edges.foreach_get('vertices',E); E=E.reshape(-1,2)
        lis=(np.abs(np.abs(P[:,0])-.092)<.05)&(np.abs(P[:,2]-1.278)<.055)&(s.N[:,1]<-.3); pr=np.exp(-((np.abs(P[:,0])-.085)/.036)**2-((P[:,2]-1.274)/.026)**2)*lis; g0=np.zeros(len(P)); np.add.at(g0,E[:,0],1); np.add.at(g0,E[:,1],1)
        E_=E[(pr[E[:,0]]>0)|(pr[E[:,1]]>0)]
        for _ in range(140):
            A=np.zeros_like(P); np.add.at(A,E_[:,0],P[E_[:,1]]); np.add.at(A,E_[:,1],P[E_[:,0]]); P+=(A/g0[:,None]-P)*pr[:,None]
        M=np.zeros((len(P),3)); M[:,0]=-1; M[:,1]=-1
        P+=s.N*esculpe(s,P,s.N)[:,None]
        if mascara: M=mascara(s,P)
        P+=s.N*M[:,2][:,None]; o.data.vertices.foreach_set('co',P.astype('f').ravel()); o.data.update()
        at=o.data.attributes.new('musc','FLOAT','POINT'); at.data.foreach_set('value',M[:,0].astype('f'))
        at=o.data.attributes.new('aux','FLOAT','POINT'); at.data.foreach_set('value',M[:,1].astype('f'))
        # materiais
        p=mat('pele',(.60,.60,.605),.5,.35); nt=p.node_tree; b=nt.nodes['Principled BSDF']
        c1=nt.nodes.new('ShaderNodeAttribute'); c1.attribute_name='musc'; c2=nt.nodes.new('ShaderNodeAttribute'); c2.attribute_name='aux'
        x1=nt.nodes.new('ShaderNodeMix'); x1.data_type='RGBA'; x1.inputs[6].default_value=(.60,.60,.605,1); x1.inputs[7].default_value=(.93,.38,.17,1)
        x2=nt.nodes.new('ShaderNodeMix'); x2.data_type='RGBA'; x2.inputs[7].default_value=(.95,.125,.008,1)
        L=nt.links; m2=nt.nodes.new('ShaderNodeMapRange'); m2.interpolation_type='SMOOTHSTEP'; m2.inputs[1].default_value=-.0007; m2.inputs[2].default_value=.0009; L.new(c2.outputs['Fac'],m2.inputs[0]); lq=nt.nodes.new('ShaderNodeLightPath'); mv=nt.nodes.new('ShaderNodeMath'); mv.operation='MULTIPLY'; L.new(m2.outputs[0],mv.inputs[0]); L.new(lq.outputs['Is Camera Ray'],mv.inputs[1]); L.new(mv.outputs[0],x1.inputs[0]); L.new(x1.outputs[2],x2.inputs[6]); mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHSTEP'; mr.inputs[1].default_value=-.0007; mr.inputs[2].default_value=.0009; L.new(c1.outputs['Fac'],mr.inputs[0]); lp=nt.nodes.new('ShaderNodeLightPath'); mu=nt.nodes.new('ShaderNodeMath'); mu.operation='MULTIPLY'; L.new(mr.outputs[0],mu.inputs[0]); L.new(lp.outputs['Is Camera Ray'],mu.inputs[1]); L.new(mu.outputs[0],x2.inputs[0]); L.new(x2.outputs[2],b.inputs['Base Color'])
        o.data.materials.clear(); o.data.materials.append(p); sh.data.materials.clear(); sh.data.materials.append(s.pano(sh,mascara)); s.pele=p
        jt=[np.array(s.H[k]) for k in ('lowerarm01.L','lowerarm01.R')]; vg=o.vertex_groups.new(name='dobras'); dd=np.minimum(np.linalg.norm(P-jt[0],axis=1),np.linalg.norm(P-jt[1],axis=1))
        for i in np.where(dd<.10)[0]: vg.add([int(i)],float(np.clip((.10-dd[i])/.05,0,1)),'REPLACE')
        m=o.modifiers.new('relaxa','SMOOTH'); m.factor=.5; m.iterations=22; m.vertex_group='dobras'
        cabeca(s,mat('ovo',(.60,.60,.605),.5,.35))
        s.arm.hide_render=True
    def pano(s,sh,mk):
        p=mat('pano',(.028,.028,.031),.8,.2); G=getattr(mk,'short',[])
        if not G: return p
        from musculos import no_short
        n=len(sh.data.vertices); P=np.empty(n*3); sh.data.vertices.foreach_get('co',P); N=np.empty(n*3); sh.data.vertices.foreach_get('normal',N); nt=p.node_tree; ant=(.028,.028,.031,1); L=nt.links; saida=None
        for k,(m,aux) in enumerate(sorted(G,key=lambda g:-g[1])):
            at=sh.data.attributes.new(f'g{k}','FLOAT','POINT'); at.data.foreach_set('value',np.clip(no_short(P.reshape(-1,3),N.reshape(-1,3),m,mk.lado),-.02,.02).astype('f'))
            a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_name=f'g{k}'; r=nt.nodes.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHSTEP'; r.inputs[1].default_value=-.0008; r.inputs[2].default_value=.0008; L.new(a.outputs['Fac'],r.inputs[0])
            c=nt.nodes.new('ShaderNodeLightPath'); u=nt.nodes.new('ShaderNodeMath'); u.operation='MULTIPLY'; L.new(r.outputs[0],u.inputs[0]); L.new(c.outputs['Is Camera Ray'],u.inputs[1])
            x=nt.nodes.new('ShaderNodeMix'); x.data_type='RGBA'; x.inputs[6].default_value=ant; x.inputs[7].default_value=(.93,.38,.17,1) if aux else (.95,.125,.008,1); L.new(u.outputs[0],x.inputs[0])
            if saida: L.new(saida,x.inputs[6])
            saida=x.outputs[2]
        L.new(saida,nt.nodes['Principled BSDF'].inputs['Base Color']); return p
    def realca(s,me,k,it):
        n=len(me.vertices); P=np.empty(n*3); me.vertices.foreach_get('co',P); P=P.reshape(-1,3); E=np.empty(len(me.edges)*2,int); me.edges.foreach_get('vertices',E); E=E.reshape(-1,2)
        g=np.zeros(n); np.add.at(g,E[:,0],1); np.add.at(g,E[:,1],1); Q=P.copy()
        for _ in range(it):
            A=np.zeros_like(Q); np.add.at(A,E[:,0],Q[E[:,1]]); np.add.at(A,E[:,1],Q[E[:,0]]); Q=Q*.4+.6*A/g[:,None]
        d=(P-Q); d*=np.minimum(1,.02/np.maximum(np.linalg.norm(d,axis=1),1e-9))[:,None]
        # maos e pes ficam como sao
        m=(np.clip((s.H['wrist.L'].x-.05-np.abs(P[:,0]))/.05,0,1)*np.clip((P[:,2]-.13)/.08,0,1)*np.clip((s.H['head'].z-.06-P[:,2])/.06,0,1))
        P+=d*(k*m)[:,None]; me.vertices.foreach_set('co',P.ravel()); me.update()
    # pose
    def limpa(s):
        for b in s.arm.pose.bones: b.matrix_basis=Matrix()
        bpy.context.view_layer.update()
    def pe(s,L,sobe=0,abre=None,dedos=0):
        """pe na posicao de repouso (no chao), com o calcanhar subindo 'sobe' graus"""
        pb=s.arm.pose.bones['foot.'+L]; h=pb.head.copy(); R=pb.bone.matrix_local.to_3x3().to_4x4(); a=0 if abre is None else abre*(1 if L=='L' else -1)
        pb.matrix=Matrix.Translation(h)@Matrix.Rotation(math.radians(a),4,'Z')@Matrix.Rotation(math.radians(sobe),4,'X')@R; bpy.context.view_layer.update()
        if dedos:
            for d in range(1,6): s.gira(f'toe{d}-1.{L}',Matrix.Rotation(math.radians(a),3,'Z')@Vector((1,0,0)),dedos)
    def punho(s,L):
        """centro e eixo do que a mao segura"""
        w=s.cab_('wrist.'+L); d,n=s._dn[L]; return w+d*.088+n*.034, d.cross(n)
    def segura(s,L,centro,dedos,palma,polo,fecha=(58,78,45)):
        """leva a mao ate um pegador com centro dado"""
        d=Vector(dedos).normalized(); n=Vector(palma); n=(n-d*n.dot(d)).normalized()
        s.ik('upperarm01.'+L,'lowerarm01.'+L,'wrist.'+L,Vector(centro)-d*.088-n*.034,polo); s._dn[L]=(d,n); s.mao(L,d,n); s.fecha(L,fecha)
    _dn={}
    def cab_(s,b): return s.arm.pose.bones[b].head.copy()
    def gira(s,b,eixo,g):
        pb=s.arm.pose.bones[b]; h=pb.head.copy(); pb.matrix=Matrix.Translation(h)@Matrix.Rotation(math.radians(g),4,Vector(eixo))@Matrix.Translation(-h)@pb.matrix; bpy.context.view_layer.update()
    def quat(s,b,q):
        pb=s.arm.pose.bones[b]; h=pb.head.copy(); pb.matrix=Matrix.Translation(h)@q.to_matrix().to_4x4()@Matrix.Translation(-h)@pb.matrix; bpy.context.view_layer.update()
    def move(s,d):
        pb=s.arm.pose.bones['root']; pb.matrix=Matrix.Translation(Vector(d))@pb.matrix; bpy.context.view_layer.update()
    def mira(s,b,fim,dirv): s.quat(b,(s.cab_(fim)-s.cab_(b)).rotation_difference(Vector(dirv)))
    def ik(s,a,b,c,alvo,polo):
        A,B,C=s.cab_(a),s.cab_(b),s.cab_(c); l1,l2=(B-A).length,(C-B).length; d=Vector(alvo)-A; D=min(d.length,(l1+l2)*.9995); u=d.normalized()
        x=(l1*l1-l2*l2+D*D)/(2*D); h=math.sqrt(max(0,l1*l1-x*x)); p=Vector(polo); p=(p-u*p.dot(u)).normalized(); M=A+u*x+p*h
        s.mira(a,b,M-A); e=(M-A).normalized(); at=s.cab_(c)-s.cab_(b); at-=e*at.dot(e); de=(A+u*D)-M; de-=e*de.dot(e)
        g=math.degrees(math.atan2(e.dot(at.cross(de)),at.dot(de))); s.torce=g
        a2=a.replace('01','02'); s.gira(a,e,g*.5); s.gira(a2,e,g*.5)
        s.mira(b,c,A+u*D-s.cab_(b))
    def mao(s,L,dedos,palma):
        """orienta a mao: direcao dos dedos e para onde olha a palma"""
        w='wrist.'+L; f=(s.cab_('finger3-1.'+L)-s.cab_(w)).normalized(); lado=(s.cab_('finger2-1.'+L)-s.cab_('finger5-1.'+L)).normalized()
        n=f.cross(lado)*(-1 if L=='R' else 1); n=(n-f*n.dot(f)).normalized()
        d=Vector(dedos).normalized(); p=Vector(palma); p=(p-d*p.dot(d)).normalized()
        A=Matrix((f,n,f.cross(n))).transposed(); B=Matrix((d,p,d.cross(p))).transposed()
        s.quat(w,(B@A.inverted()).to_quaternion())
    def fecha(s,L,g=(62,80,50),pol=(30,35,30)):
        w='wrist.'+L; f=(s.cab_('finger3-1.'+L)-s.cab_(w)).normalized(); lado=(s.cab_('finger2-1.'+L)-s.cab_('finger5-1.'+L)).normalized(); n=f.cross(lado)*(-1 if L=='R' else 1); e=f.cross(n)
        for d in range(2,6):
            for j in range(3): s.gira(f'finger{d}-{j+1}.{L}',e,g[j])
        return f,n,lado
def placa():
    """usa a placa de video se houver; sem ela, o processador"""
    p=bpy.context.preferences.addons['cycles'].preferences
    for t in ('OPTIX','CUDA','HIP','ONEAPI','METAL'):
        try: p.compute_device_type=t; p.get_devices()
        except Exception: continue
        g=[d for d in p.devices if d.type==t]
        if g:
            for d in p.devices: d.use=d.type==t
            bpy.context.scene.cycles.device='GPU'; return t
def cena(W,cam,alvo,lente,am=48,fundo=None):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=am; sc.cycles.use_denoising=True; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=W; sc.cycles.max_bounces=5; sc.cycles.diffuse_bounces=1; sc.render.use_persistent_data=True; placa()
    sc.view_settings.view_transform='Standard'; sc.render.image_settings.color_mode='RGBA'
    w=sc.world or bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1); w.node_tree.nodes['Background'].inputs[1].default_value=.29
    c=bpy.data.objects.new('cam',bpy.data.cameras.new('cam')); bpy.context.collection.objects.link(c); c.location=cam; c.rotation_euler=(Vector(alvo)-Vector(cam)).to_track_quat('-Z','Y').to_euler(); c.data.lens=lente; sc.camera=c
    f=(Vector(alvo)-Vector(cam)).normalized(); r=f.cross(Vector((0,0,1))).normalized(); T=Vector(alvo)
    for pos,e,t in ((T-f*2.2-r*1.8+Vector((0,0,2.6)),128,.9),(T-f*2.6+r*2.4+Vector((0,0,.8)),16,2.2),(T+f*2.2+r*1.0+Vector((0,0,2.2)),60,1.4)):
        l=bpy.data.objects.new('luz',bpy.data.lights.new('luz','AREA')); bpy.context.collection.objects.link(l); l.data.energy=e; l.data.size=t; l.location=pos; l.rotation_euler=(T-pos).to_track_quat('-Z','Y').to_euler()
def limpar():
    bpy.ops.wm.read_factory_settings(use_empty=True)
def zoom(alvo,lente):
    sc=bpy.context.scene; c=sc.camera; c.rotation_euler=(Vector(alvo)-c.location).to_track_quat('-Z','Y').to_euler(); c.data.lens=lente
def foto(p): bpy.context.scene.render.filepath=os.path.abspath(p); bpy.ops.render.render(write_still=True)

def bisel(o,r,n=4):
    m=o.modifiers.new('b','BEVEL'); m.width=r; m.segments=n; m.limit_method='ANGLE'; o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); m.harden_normals=True; return o
def por(o,m,pai=None):
    o.data.materials.clear(); o.data.materials.append(m)
    if pai: o.parent=pai; o.matrix_parent_inverse=pai.matrix_world.inverted()
    return o
def caixa(c,d,m,r=.006,rot=(0,0,0),pai=None):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c,rotation=[math.radians(a) for a in rot]); o=bpy.context.object; o.scale=d; bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); return por(bisel(o,r),m,pai)
def almofada(c,d,m,rot=(0,0,0),pai=None,r=.028):
    o=caixa(c,d,m,r,rot,pai); o.modifiers['b'].segments=8; return o
def cil(a,b,r,m,bis=.003,pai=None,n=48):
    a,b=Vector(a),Vector(b); bpy.ops.mesh.primitive_cylinder_add(vertices=n,radius=r,depth=(b-a).length,location=(a+b)/2); o=bpy.context.object; o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler(); bpy.context.view_layer.update(); return por(bisel(o,bis,3),m,pai)
def tubo(pts,r,m,pai=None,quad=None,raio=.06):
    """tubo com cantos arredondados; quad=(larg,alt) da tubo retangular"""
    P=[Vector(p) for p in pts]; Q=[P[0]]
    for i in range(1,len(P)-1):
        u=(P[i-1]-P[i]); v=(P[i+1]-P[i]); k=min(raio,u.length*.45,v.length*.45); a=P[i]+u.normalized()*k; b=P[i]+v.normalized()*k
        Q+=[(1-t)**2*a+2*t*(1-t)*P[i]+t*t*b for t in [j/10 for j in range(11)]]
    Q.append(P[-1]); cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; sp=cu.splines.new('POLY'); sp.points.add(len(Q)-1)
    for p,q in zip(sp.points,Q): p.co=(*q,1)
    cu.use_fill_caps=True
    if quad:
        w,h=quad; pc=bpy.data.curves.new('perf','CURVE'); pc.dimensions='2D'; s2=pc.splines.new('POLY'); pp=[]; k=.007
        for sx,sy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)):
            for j in range(5): a=math.radians(a0+j*22.5); pp.append((sx*(w/2-k)+k*math.cos(a),sy*(h/2-k)+k*math.sin(a)))
        s2.points.add(len(pp)-1); s2.use_cyclic_u=True
        for p,q in zip(s2.points,pp): p.co=(q[0],q[1],0,1)
        po=bpy.data.objects.new('perf',pc); bpy.context.collection.objects.link(po); po.hide_render=True; cu.bevel_mode='OBJECT'; cu.bevel_object=po
    else: cu.bevel_depth=r; cu.bevel_resolution=8
    o=bpy.data.objects.new('tubo',cu); bpy.context.collection.objects.link(o); return por(o,m,pai)
