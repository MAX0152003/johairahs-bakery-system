"""Pinned U2-Netp checkpoint and optional benchmarked weight-only INT8 conversion."""
import os,json,hashlib,time,urllib.request
from pathlib import Path
import numpy as np
import onnx,onnxruntime as ort
from onnx import numpy_helper,helper,TensorProto
root=Path(os.environ.get("JHB_MODEL_DIR","models"));root.mkdir(parents=True,exist_ok=True)
src=root/"u2netp.onnx"
url="https://huggingface.co/tomjackson2023/rembg/resolve/cd3a3d6767a7859efea31ef0f2f373582cf06d82/u2netp.onnx"
expected="309c8469258dda742793dce0ebea8e6dd393174f89934733ecc8b14c76f4ddd8"
def digest(p):return hashlib.sha256(p.read_bytes()).hexdigest()
if not src.exists() or digest(src)!=expected:
    with urllib.request.urlopen(url,timeout=90) as f:data=f.read(6000001)
    if hashlib.sha256(data).hexdigest()!=expected:raise RuntimeError("checkpoint checksum mismatch")
    src.write_bytes(data)
def quantize():
    m=onnx.load(str(src))
    if next(op.version for op in m.opset_import if op.domain=="")<13:m=onnx.version_converter.convert_version(m,13)
    g=m.graph;conv={n.input[1] for n in g.node if n.op_type=="Conv" and len(n.input)>1};front=[]
    for t in list(g.initializer):
        if t.name not in conv or t.data_type!=TensorProto.FLOAT:continue
        x=numpy_helper.to_array(t)
        if x.ndim!=4:continue
        scale=np.maximum(np.max(np.abs(x),axis=(1,2,3))/127,1e-8).astype(np.float32)
        q=np.clip(np.rint(x/scale[:,None,None,None]),-127,127).astype(np.int8)
        name=t.name;names=[name+"__int8",name+"__scale",name+"__zero"]
        g.initializer.remove(t);g.initializer.extend([numpy_helper.from_array(q,names[0]),numpy_helper.from_array(scale,names[1]),numpy_helper.from_array(np.zeros(len(scale),np.int8),names[2])])
        front.append(helper.make_node("DequantizeLinear",names,[name],axis=0))
    if not front:raise RuntimeError("No quantizable convolution weights")
    nodes=list(g.node);del g.node[:];g.node.extend(front+nodes)
    dst=root/"u2netp-int8.onnx";onnx.checker.check_model(m);onnx.save(m,str(dst));return dst,len(front)
def bench(p,inputs):
    opts=ort.SessionOptions();opts.intra_op_num_threads=1;opts.inter_op_num_threads=1
    s=ort.InferenceSession(str(p),opts,providers=["CPUExecutionProvider"]);name=s.get_inputs()[0].name
    out=[];ms=[]
    for x in inputs:
        t=time.perf_counter();v=np.asarray(s.run(None,{name:x})[0]);ms.append((time.perf_counter()-t)*1000)
        out.append((v-v.min())/max(1e-7,float(np.ptp(v))))
    return out,float(np.median(ms))
report={"scope":"synthetic smoke fixtures only","fp32_bytes":src.stat().st_size};selected=src
try:
    q,count=quantize();inputs=[]
    for i in range(4):
        rgb=np.full((320,320,3),[255,250,240] if i%2==0 else [40,60,80],np.float32)
        rgb[70:250,100:220]=[70,100,150] if i<2 else [225,225,220]
        rgb[95:220,125:195]+=np.linspace(-12,12,70)[None,:,None]
        x=(rgb/max(1.,float(rgb.max()))-np.array([.485,.456,.406],np.float32))/np.array([.229,.224,.225],np.float32)
        inputs.append(x.transpose(2,0,1)[None].astype(np.float32))
    a,t=bench(src,inputs);c,u=bench(q,inputs)
    delta=max(float(np.mean(np.abs(x-y))) for x,y in zip(a,c))
    iou=min(float(np.count_nonzero((x>.5)&(y>.5))/max(1,np.count_nonzero((x>.5)|(y>.5)))) for x,y in zip(a,c))
    report.update(int8_bytes=q.stat().st_size,quantized_convs=count,fp32_median_ms=round(t,2),int8_median_ms=round(u,2),max_mean_alpha_difference=round(delta,5),min_mask_iou=round(iou,5))
    if delta<=.025 and iou>=.96 and u<=t*1.25:selected=q
except Exception as e:report["quantization_error"]=str(e)[:240]
report["selected"]=selected.name
(root/"manifest.json").write_text(json.dumps({"u2netp":{"file":selected.name,"sha256":digest(selected),"license":"Apache-2.0","size":320,"output":"minmax"}},indent=2))
(root/"benchmark.json").write_text(json.dumps(report,indent=2));print(json.dumps(report),flush=True)

# Install the 62 MB weight-only INT8 LaMa export by exact revision and LFS hash.
# Keep deployment available even if the optional model or smoke benchmark fails.
import subprocess,sys
lama={"enabled":False,"installed":False,"scope":"detached external labels only"}
try:
    rev="0985db06d44780af925c1d81857a3ef5f025bedd";repo="g-ronimo/lama";name="lama_512_int8.onnx"
    with urllib.request.urlopen("https://huggingface.co/api/models/"+repo+"/revision/"+rev+"?blobs=true",timeout=25) as response:meta=json.load(response)
    if meta.get("cardData",{}).get("license")!="apache-2.0" and "license:apache-2.0" not in meta.get("tags",[]):raise ValueError("LaMa checkpoint license unverified")
    item=next(x for x in meta["siblings"] if x["rfilename"]==name)
    checksum=item["lfs"]["sha256"];size=int(item["size"])
    if not 10000000<size<90000000 or len(checksum)!=64:raise ValueError("Unexpected LaMa checkpoint metadata")
    model=root/name
    if not model.exists() or digest(model)!=checksum:
        with urllib.request.urlopen("https://huggingface.co/"+repo+"/resolve/"+rev+"/"+name,timeout=60) as response:blob=response.read(90000001)
        if len(blob)!=size or hashlib.sha256(blob).hexdigest()!=checksum:raise ValueError("LaMa checkpoint checksum mismatch")
        model.write_bytes(blob)
    lama.update(installed=True,file=name,sha256=checksum,license="Apache-2.0",bytes=size)
    result=subprocess.run([sys.executable,str(Path(__file__).with_name("lama_runner.py")),"--benchmark",str(model)],capture_output=True,text=True,timeout=90,check=True)
    lama.update(json.loads(result.stdout.strip().splitlines()[-1]))
    # Model is available for local CPU hosts, but runtime checks real memory headroom.
    lama["enabled"]=True
except Exception as e:lama["error"]=str(e)[:240]
(root/"lama.json").write_text(json.dumps(lama,indent=2));print("LaMa: "+json.dumps(lama),flush=True)

subprocess.run([sys.executable,str(Path(__file__).with_name("test_photo_extras.py"))],check=True,timeout=20)
