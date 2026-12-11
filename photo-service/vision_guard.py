"""Source-coordinate mask assessment; no model imports or catalog writes."""
import numpy as np
from PIL import Image, ImageFilter

def validated_mask(alpha, shape):
    a=np.asarray(alpha,dtype=np.float32)
    if a.shape!=shape or not np.isfinite(a).all() or a.min()<0 or a.max()>1.001:
        raise ValueError("invalid-mask")
    return a.clip(0,1)

def mask_agreement(a,b):
    a=validated_mask(a,np.shape(b));b=validated_mask(b,a.shape)
    core=a>=.85;ref=b>=.85
    fg=a>=.5;other=b>=.5
    if min(int(core.sum()),int(ref.sum()))<40:return 0.
    union=int((fg|other).sum())
    iou=int((fg&other).sum())/max(1,union)
    keep=float(np.mean(b[core]>=.55));reverse=float(np.mean(a[ref]>=.55))
    return min(iou,keep,reverse)

def source_guard(src,alpha):
    a=validated_mask(alpha,src.shape[:2])
    if src.ndim!=3 or src.shape[2]!=4:return False,"invalid-source"
    if np.any(src[:,:,3]<240):return False,"existing-alpha-protected"
    visible=a>=.035;hard=a>=.85
    if visible.mean()<.025 or visible.mean()>.92 or hard.sum()<40:return False,"invalid-coverage"
    edge=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])
    if np.any(edge>.10):return False,"source-frame-contact"
    rgb=src[:,:,:3].astype(np.float32)
    border=np.concatenate([rgb[0],rgb[-1],rgb[:,0],rgb[:,-1]])
    bg=np.median(border,axis=0)
    noise=np.quantile(np.max(np.abs(border-bg),axis=1),.90)
    if noise<=15:
        delta=np.max(np.abs(rgb-bg),axis=2)
        # Independent source evidence: keep low-contrast, locally enclosed package
        # pixels as well as high-contrast print. Never globally key out white.
        strong=delta>35
        closed=np.asarray(Image.fromarray(strong.astype(np.uint8)*255).filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.MinFilter(5)))>0
        protected=np.asarray(Image.fromarray(closed.astype(np.uint8)*255).filter(ImageFilter.MinFilter(3)))>0
        if protected.sum()>=40 and np.mean(a[protected]<.65)>.025:return False,"source-foreground-lost"
        # Pixels strongly supported on both axes: preserve interior white print.
        across=np.maximum.accumulate(strong,axis=1)&np.maximum.accumulate(strong[:,::-1],axis=1)[:,::-1]
        down=np.maximum.accumulate(strong,axis=0)&np.maximum.accumulate(strong[::-1,:],axis=0)[::-1,:]
        pale=(rgb.min(axis=2)>=220)&(rgb.max(axis=2)-rgb.min(axis=2)<=24)&across&down
        # Pale enclosed print is relevant for solid packaging; reject if substantial
        # removal, route ambiguous handles and transparent materials to review.
        if pale.sum()>=40 and np.mean(a[pale]<.5)>.035:return False,"pale-interior-lost"
    return True,"source-geometry-passed"

def alpha_crop_bounds(alpha,pad=.075):
    a=validated_mask(alpha,np.shape(alpha))
    yy,xx=np.where(np.rint(a*255)>0)
    if not len(xx):raise ValueError("empty-mask")
    l,r,t,b=int(xx.min()),int(xx.max())+1,int(yy.min()),int(yy.max())+1
    m=max(3,int(np.ceil(max(r-l,b-t)*pad)))
    return l,t,r,b,m

def ranked_candidates(src,masks):
    valid=[]
    for name,alpha in masks.items():
        try:
            a=validated_mask(alpha,src.shape[:2])
            ok,reason=source_guard(src,a)
            if ok:valid.append((name,a))
        except (TypeError,ValueError):continue
    scored=[]
    for name,a in valid:
        refs=[(mask_agreement(a,b),other,b) for other,b in valid if other!=name]
        refs.sort(key=lambda item:item[0],reverse=True)
        score=refs[0][0] if refs else 0.
        reference=refs[0][2] if refs and score>=.86 else None
        # If several independent models ran and none agrees, do not claim consensus.
        if refs and reference is None:continue
        scored.append((score,name,a,reference))
    return sorted(scored,key=lambda item:item[0],reverse=True)
