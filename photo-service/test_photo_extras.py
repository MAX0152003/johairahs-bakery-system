"""Safety tests; these do not claim real catalog visual acceptance."""
import numpy as np
from photo_extras import material,halo_score,studio_reference,inpaint_detached
from pathlib import Path
rgb=np.full((100,100,3),255,np.uint8);rgb[20:80,30:70]=[140,100,80]
a=np.zeros((100,100),np.float32);a[20:80,30:70]=1
assert material(rgb,a)=="opaque-or-unknown"
assert halo_score(rgb,a,[255,255,255])==0
assert inpaint_detached(rgb,np.zeros((100,100),bool),Path(".")) is None
ref=studio_reference(rgb,a,{"clutter":False,"background":[255,255,255],"noise":0})
assert ref is not None and ref[50,50]>.9 and ref[0,0]==0
print("Photo safety smoke tests passed")
