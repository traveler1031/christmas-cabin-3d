"""Bake local irradiance (soft direct shadows, diffuse bounce and accessibility).
Run node scripts/geometry.mjs first. Requires numpy and embreex.
"""
import os,json
import numpy as np
from pathlib import Path
from embreex import rtcore_scene
from embreex.mesh_construction import TriangleMesh
def read(name,dtype=np.float32):
    return np.fromfile("out/"+name,dtype=dtype).reshape(-1,3)
pos,normal,colors=map(read,["ps","ns","colors"])
em=np.fromfile("out/emission",np.float32)
index=read("faces",np.int32)
lights=json.loads(Path("out/lights.json").read_text())
scene=rtcore_scene.EmbreeScene()
model=TriangleMesh(scene,pos,index)
p=pos+normal*.0038
size=len(p)
count=int(os.getenv('SAMPLES','48'))
ids_live=np.nonzero((em<1.) & (pos[:,2]>-4.05))[0]
idx=np.arange(len(ids_live))
direct=np.zeros_like(pos)
controlled=np.zeros_like(pos)
def dot(a,b):
    return np.einsum("ij,ij->i",a,b)
print(size, "vertices,",len(index), "occluders",flush=True)
def light_sources():
    for x,y,z,power,r,g,b,spread,bank in lights:
        if z<-4:continue
        yield [x,y,z],power,np.array([r,g,b],np.float32),spread,bank
for center,power,color,spread,bank in light_sources():
    v=np.array(center,np.float32)-p
    d2=dot(v,v)
    ids=np.nonzero((d2<power*27.)&(p[:,2]>-4)&(em<1))[0]
    proj=dot(v[ids],normal[ids])/np.sqrt(.0003+d2[ids])
    # A finite spherical emitter subtends part of the tangent hemisphere.
    radius=.215*spread**.5
    if center[2]<-3.49 and abs(center[0])<1.3:radius=.61
    if center[1]<.8 and center[0]<-2.6:radius=.29
    width=np.clip(radius/np.sqrt(.01+d2[ids]),.035,1.)
    cos=np.maximum(0.,proj)+.26*np.maximum(0,width-np.abs(proj))**2/width
    power_at_surface=power*(.005+.425*cos)/(.72*spread+d2[ids])
    sel=power_at_surface>.00135
    ids=ids[sel]
    if not len(ids):continue
    weight=power_at_surface[sel]
    vis=np.ones(len(ids),np.float32)
    passes=max(4,count//4) if power>.3 else (3 if power>.1 else 1)
    sel=np.nonzero((weight>.009)&(d2[ids]>.0019))[0]
    if len(sel)>0:
        origins=p[ids[sel]]
        vec=v[ids[sel]]
        for j in range(passes):
            t=(j+.5)/passes
            shift=radius*np.array([np.sin(j*2.4)*np.sin(t*np.pi),np.cos(t*np.pi),np.cos(j*2.4)*np.sin(t*np.pi)],np.float32)
            hit=scene.run(origins,vec+shift,dists=np.full(len(origins),.96,np.float32),output=1)['tfar']
            vis[sel]-=(hit<.96)*(.948/passes)
    direct[ids]+=color*(vis*weight)[:,None]
    if bank>=0:controlled[ids,bank]+=color[0]*vis*weight
print("Soft shadows ready",flush=True)
albedo=colors*np.array([.61,.53,.45],np.float32)
radiance=albedo*(direct+np.minimum(em[:,None],1.25))
exitant=radiance[index].mean(axis=1)
n=normal[ids_live]
o=p[ids_live]
occ=np.zeros(len(o),np.float32)
bounce=np.zeros_like(o)
for i in range(count):
    z=(i+.5)*2/count-1
    angle=i*2.399963
    r=(1-z*z)**.5
    d=n+np.array([r*np.cos(angle),r*np.sin(angle),z],np.float32)
    d/=np.linalg.norm(d,axis=1,keepdims=True)+1e-8
    ray=scene.run(o,d,dists=np.full(len(o),6,np.float32),output=1)
    t=ray['tfar']
    occ+=np.exp(-t*5.2)
    h=ray['primID']
    bounce+=np.minimum(exitant[h],.76)*(np.minimum(1.,t*28.)/(1+.31*t))[:,None]*(h>=0)[:,None]
ao=np.ones(size,np.float32)
ao[ids_live]=np.clip(1.055-occ/count*1.21,.06,1)
ambient=np.array([.049,.036,.035],np.float32)+normal[:,1,None]*np.array([.016,.02,.029],np.float32)
direct[ids_live]+=bounce/count*.82
rgb=(direct+ambient*1.15)*(.28+.72*ao[:,None])
outside=p[:,2]<-4
sky=np.clip(.38+.56*normal[outside,1]+.13*normal[outside,2]-.18*normal[outside,0],.075,1.)
rgb[outside]=np.array([.355,.485,.735],np.float32)*sky[:,None]
data=np.column_stack([ao,np.sqrt(np.clip(rgb,0.,6.25))*.4])
weight=np.clip(np.max(controlled,axis=1)/(direct[:,0]+ambient[:,0]*1.15),0,1)
switch=np.argmax(controlled,axis=1)*64+np.round(weight*63)
np.uint8(np.column_stack([np.round(data*255),switch])).tofile("assets/ambient.bin")
print("Baked",len(data),"samples",flush=True)
